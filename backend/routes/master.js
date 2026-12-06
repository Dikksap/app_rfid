import { Router } from 'express'
import { requireAuth } from '../lib/auth.js'
import { fail, failFromError } from '../lib/errors.js'

function parseId(value) {
  const id = Number(value)

  return Number.isSafeInteger(id) && id > 0 ? id : null
}

function readNama(body, maxLength) {
  const nama = typeof body?.nama === 'string' ? body.nama.trim() : ''

  if (!nama) {
    return { error: 'nama wajib diisi' }
  }

  if (nama.length > maxLength) {
    return { error: `nama maksimal ${maxLength} karakter` }
  }

  return { nama }
}

// Router CRUD untuk tabel master sederhana (id + nama unik).
export function createMasterRouter(Model, { label, maxLength }) {
  const router = Router()
  const conflict = `${label} sudah ada`

  router.use(requireAuth)

  router.get('/', async (_request, response) => {
    try {
      const rows = await Model.findAll({ order: [['nama', 'ASC']] })

      response.json({ status: 'ok', data: rows })
    } catch (error) {
      failFromError(response, error)
    }
  })

  router.post('/', async (request, response) => {
    const { nama, error } = readNama(request.body, maxLength)

    if (error) {
      return fail(response, 400, error)
    }

    try {
      const row = await Model.create({ nama })

      response.status(201).json({ status: 'ok', data: row })
    } catch (requestError) {
      failFromError(response, requestError, { conflict })
    }
  })

  router.put('/:id', async (request, response) => {
    const id = parseId(request.params.id)
    const { nama, error } = readNama(request.body, maxLength)

    if (!id) {
      return fail(response, 400, 'id tidak valid')
    }

    if (error) {
      return fail(response, 400, error)
    }

    try {
      const row = await Model.findByPk(id)

      if (!row) {
        return fail(response, 404, `${label} tidak ditemukan`)
      }

      await row.update({ nama })

      response.json({ status: 'ok', data: row })
    } catch (requestError) {
      failFromError(response, requestError, { conflict })
    }
  })

  router.delete('/:id', async (request, response) => {
    const id = parseId(request.params.id)

    if (!id) {
      return fail(response, 400, 'id tidak valid')
    }

    try {
      const row = await Model.findByPk(id)

      if (!row) {
        return fail(response, 404, `${label} tidak ditemukan`)
      }

      await row.destroy()

      response.json({ status: 'ok', data: { id } })
    } catch (requestError) {
      if (requestError.name === 'SequelizeForeignKeyConstraintError') {
        return fail(response, 409, `${label} masih dipakai data helm`)
      }

      failFromError(response, requestError)
    }
  })

  return router
}
