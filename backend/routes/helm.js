import { Router } from 'express'
import { col, fn, literal, Op } from 'sequelize'
import { requireAuth } from '../lib/auth.js'
import { fail, failFromError } from '../lib/errors.js'
import { findHelmById, HELM_INCLUDE } from '../lib/helmService.js'
import { bumpRevision, clearPendingEpc } from '../lib/rfidStore.js'
import { Helm, HELM_STATUS, Varian, Warna } from '../models/index.js'

const router = Router()

router.use(requireAuth)

function parseId(value) {
  const id = Number(value)

  return Number.isSafeInteger(id) && id > 0 ? id : null
}

// Batas awal "hari ini" dikirim klien (tengah malam waktu lokal browser);
// tanpa itu dipakai tengah malam UTC.
function startOfToday(raw) {
  const value = typeof raw === 'string' ? new Date(raw) : null

  if (value && !Number.isNaN(value.getTime())) {
    return value
  }

  const now = new Date()

  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
}

async function readMasterIds(body) {
  const warnaId = parseId(body?.warna_id)
  const varianId = parseId(body?.varian_id)

  if (!warnaId || !varianId) {
    return { error: 'warna_id dan varian_id wajib diisi' }
  }

  const [warna, varian] = await Promise.all([Warna.findByPk(warnaId), Varian.findByPk(varianId)])

  if (!warna) {
    return { error: 'Warna tidak ditemukan' }
  }

  if (!varian) {
    return { error: 'Varian tidak ditemukan' }
  }

  return { warnaId, varianId }
}

router.get('/', async (request, response) => {
  const limit = Math.min(Math.max(Number(request.query.limit) || 200, 1), 1000)
  const where = {}

  if (HELM_STATUS.includes(request.query.status)) {
    where.status = request.query.status
  }

  const q = typeof request.query.q === 'string' ? request.query.q.trim().toUpperCase() : ''

  if (q) {
    where.epc = { [Op.like]: `%${q}%` }
  }

  try {
    const rows = await Helm.findAll({ where, include: HELM_INCLUDE, order: [['id', 'DESC']], limit })

    response.json({ status: 'ok', data: rows })
  } catch (error) {
    failFromError(response, error)
  }
})

router.get('/summary', async (request, response) => {
  const since = startOfToday(request.query.sejak)

  try {
    const [grouped, finishGoodHariIni, keluarHariIni] = await Promise.all([
      Helm.count({ group: ['status'] }),
      Helm.count({ where: { finishGoodAt: { [Op.gte]: since } } }),
      Helm.count({ where: { keluarAt: { [Op.gte]: since } } }),
    ])

    const perStatus = Object.fromEntries(HELM_STATUS.map((status) => [status, 0]))

    for (const item of grouped) {
      perStatus[item.status] = item.count
    }

    response.json({
      status: 'ok',
      data: {
        total: Object.values(perStatus).reduce((sum, value) => sum + value, 0),
        ...perStatus,
        finishGoodHariIni,
        keluarHariIni,
      },
    })
  } catch (error) {
    failFromError(response, error)
  }
})

// Resume per produk (warna + varian): semua kombinasi master ikut tampil
// walau belum punya helm, sehingga produk tanpa produksi tetap terlihat.
router.get('/resume', async (request, response) => {
  try {
    const [warnas, varians, grouped] = await Promise.all([
      Warna.findAll({ attributes: ['id', 'nama'], order: [['nama', 'ASC']], raw: true }),
      Varian.findAll({ attributes: ['id', 'nama'], order: [['nama', 'ASC']], raw: true }),
      Helm.count({ group: ['warnaId', 'varianId', 'status'] }),
    ])

    const perProduk = new Map()

    for (const warna of warnas) {
      for (const varian of varians) {
        perProduk.set(`${warna.id}:${varian.id}`, {
          warnaId: warna.id,
          varianId: varian.id,
          warna: warna.nama,
          varian: varian.nama,
          total: 0,
          terdaftar: 0,
          finishGood: 0,
          keluar: 0,
        })
      }
    }

    for (const item of grouped) {
      const row = perProduk.get(`${item.warnaId}:${item.varianId}`)

      if (!row) {
        continue
      }

      const jumlah = Number(item.count)

      row.total += jumlah

      if (item.status === 'finish_good') {
        row.finishGood += jumlah
      } else if (item.status === 'keluar') {
        row.keluar += jumlah
      } else {
        row.terdaftar += jumlah
      }
    }

    const items = [...perProduk.values()].sort(
      (a, b) =>
        b.total - a.total ||
        a.warna.localeCompare(b.warna) ||
        a.varian.localeCompare(b.varian),
    )

    response.json({
      status: 'ok',
      data: { total: items.reduce((sum, item) => sum + item.total, 0), items },
    })
  } catch (error) {
    failFromError(response, error)
  }
})

const DAY_MS = 24 * 60 * 60 * 1000

function readIntParam(raw, fallback, min, max) {
  if (raw === undefined || raw === '') {
    return fallback
  }

  const value = Number(raw)

  return Number.isInteger(value) && value >= min && value <= max ? value : null
}

// Hitung per tanggal lokal klien: kolom digeser `offset` menit sebelum DATE().
function countPerDay(attribute, column, offset, since) {
  return Helm.findAll({
    attributes: [
      [fn('DATE', literal(`DATE_ADD(\`${column}\`, INTERVAL ${offset} MINUTE)`)), 'tanggal'],
      [fn('COUNT', col('id')), 'jumlah'],
    ],
    where: { [attribute]: { [Op.gte]: since } },
    group: ['tanggal'],
    raw: true,
  })
}

function toDateKey(value) {
  return value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10)
}

router.get('/trend', async (request, response) => {
  const hari = readIntParam(request.query.hari, 7, 1, 90)
  const offset = readIntParam(request.query.offset, 0, -840, 840)

  if (hari === null || offset === null) {
    return fail(response, 400, 'hari harus 1–90 dan offset -840–840 menit')
  }

  // Tengah malam lokal hari ini, dinyatakan dalam UTC
  const localNow = Date.now() + offset * 60 * 1000
  const localMidnight = Math.floor(localNow / DAY_MS) * DAY_MS
  const firstDayLocal = localMidnight - (hari - 1) * DAY_MS
  const since = new Date(firstDayLocal - offset * 60 * 1000)

  try {
    const [finishRows, keluarRows] = await Promise.all([
      countPerDay('finishGoodAt', 'finish_good_at', offset, since),
      countPerDay('keluarAt', 'keluar_at', offset, since),
    ])

    const finishMap = new Map(finishRows.map((row) => [toDateKey(row.tanggal), Number(row.jumlah)]))
    const keluarMap = new Map(keluarRows.map((row) => [toDateKey(row.tanggal), Number(row.jumlah)]))

    const items = Array.from({ length: hari }, (_, index) => {
      const tanggal = new Date(firstDayLocal + index * DAY_MS).toISOString().slice(0, 10)

      return {
        tanggal,
        finishGood: finishMap.get(tanggal) ?? 0,
        keluar: keluarMap.get(tanggal) ?? 0,
      }
    })

    response.json({ status: 'ok', data: { hari, items } })
  } catch (error) {
    failFromError(response, error)
  }
})

router.post('/', async (request, response) => {
  const epc = typeof request.body?.epc === 'string' ? request.body.epc.trim().toUpperCase() : ''

  if (!epc || epc.length > 64) {
    return fail(response, 400, 'epc wajib diisi (maksimal 64 karakter)')
  }

  try {
    const { warnaId, varianId, error } = await readMasterIds(request.body)

    if (error) {
      return fail(response, 400, error)
    }

    const helm = await Helm.create({ epc, warnaId, varianId, registeredBy: request.user.id || null })

    clearPendingEpc(epc)
    bumpRevision()

    response.status(201).json({ status: 'ok', data: await findHelmById(helm.id) })
  } catch (error) {
    failFromError(response, error, { conflict: 'EPC sudah terdaftar' })
  }
})

router.patch('/:id', async (request, response) => {
  const id = parseId(request.params.id)

  if (!id) {
    return fail(response, 400, 'id tidak valid')
  }

  try {
    const { warnaId, varianId, error } = await readMasterIds(request.body)

    if (error) {
      return fail(response, 400, error)
    }

    const helm = await Helm.findByPk(id)

    if (!helm) {
      return fail(response, 404, 'Helm tidak ditemukan')
    }

    const changes = { warnaId, varianId }

    // EPC opsional: dikirim saat koreksi label tag, bukan saat ubah produk saja.
    if (request.body?.epc !== undefined) {
      const epc =
        typeof request.body.epc === 'string' ? request.body.epc.trim().toUpperCase() : ''

      if (!epc || epc.length > 64) {
        return fail(response, 400, 'epc wajib diisi (maksimal 64 karakter)')
      }

      changes.epc = epc
    }

    await helm.update(changes)

    bumpRevision()

    response.json({ status: 'ok', data: await findHelmById(id) })
  } catch (error) {
    failFromError(response, error, { conflict: 'EPC sudah terdaftar' })
  }
})

router.delete('/:id', async (request, response) => {
  const id = parseId(request.params.id)

  if (!id) {
    return fail(response, 400, 'id tidak valid')
  }

  try {
    const helm = await Helm.findByPk(id)

    if (!helm) {
      return fail(response, 404, 'Helm tidak ditemukan')
    }

    await helm.destroy()

    bumpRevision()

    response.json({ status: 'ok', data: { id } })
  } catch (error) {
    failFromError(response, error)
  }
})

export default router
