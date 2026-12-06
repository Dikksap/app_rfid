import { Router } from 'express'
import { Op } from 'sequelize'
import { requireAuth } from '../lib/auth.js'
import { fail, failFromError } from '../lib/errors.js'
import { findHelmById, HELM_INCLUDE } from '../lib/helmService.js'
import { clearPendingEpc } from '../lib/rfidStore.js'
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

    await helm.update({ warnaId, varianId })

    response.json({ status: 'ok', data: await findHelmById(id) })
  } catch (error) {
    failFromError(response, error)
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

    if (helm.status !== 'terdaftar') {
      return fail(response, 409, 'Hanya helm berstatus terdaftar yang dapat dihapus')
    }

    await helm.destroy()

    response.json({ status: 'ok', data: { id } })
  } catch (error) {
    failFromError(response, error)
  }
})

export default router
