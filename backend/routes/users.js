import bcrypt from 'bcrypt'
import { Router } from 'express'
import { requireAuth } from '../lib/auth.js'
import { fail, failFromError } from '../lib/errors.js'
import { User } from '../models/index.js'

const router = Router()
const SALT_ROUNDS = 10
const WITHOUT_PASSWORD = { exclude: ['password'] }

function toPublic(user) {
  const data = user.get({ plain: true })
  delete data.password

  return data
}

function parseId(value) {
  const id = Number(value)

  return Number.isSafeInteger(id) && id > 0 ? id : null
}

function readFields(body = {}, { partial }) {
  const fields = {}

  if (body.nama !== undefined) {
    if (typeof body.nama !== 'string' || body.nama.trim() === '') {
      return { error: 'nama wajib berupa teks' }
    }

    fields.nama = body.nama.trim()
  }

  if (body.email !== undefined) {
    if (typeof body.email !== 'string' || body.email.trim() === '') {
      return { error: 'email wajib berupa teks' }
    }

    fields.email = body.email.trim().toLowerCase()
  }

  let password

  if (body.password !== undefined) {
    if (typeof body.password !== 'string' || body.password.length < 8) {
      return { error: 'password minimal 8 karakter' }
    }

    password = body.password
  }

  if (!partial) {
    const missing = ['nama', 'email', 'password'].filter((key) =>
      key === 'password' ? password === undefined : fields[key] === undefined,
    )

    if (missing.length > 0) {
      return { error: `kolom wajib belum diisi: ${missing.join(', ')}` }
    }
  }

  return { fields, password }
}

router.get('/', requireAuth, async (_request, response) => {
  try {
    const users = await User.findAll({ attributes: WITHOUT_PASSWORD, order: [['id', 'ASC']] })
    response.json({ status: 'ok', data: users })
  } catch (error) {
    failFromError(response, error)
  }
})

router.get('/:id', requireAuth, async (request, response) => {
  const id = parseId(request.params.id)

  if (id === null) {
    return fail(response, 400, 'id tidak valid')
  }

  try {
    const user = await User.findByPk(id, { attributes: WITHOUT_PASSWORD })

    if (!user) {
      return fail(response, 404, 'User tidak ditemukan')
    }

    response.json({ status: 'ok', data: user })
  } catch (error) {
    failFromError(response, error)
  }
})

router.post('/', async (request, response) => {
  const { error, fields, password } = readFields(request.body, { partial: false })

  if (error) {
    return fail(response, 400, error)
  }

  try {
    const user = await User.create({
      ...fields,
      password: await bcrypt.hash(password, SALT_ROUNDS),
    })

    response.status(201).json({ status: 'ok', data: toPublic(user) })
  } catch (caught) {
    failFromError(response, caught)
  }
})

router.put('/:id', requireAuth, async (request, response) => {
  const id = parseId(request.params.id)

  if (id === null) {
    return fail(response, 400, 'id tidak valid')
  }

  const { error, fields, password } = readFields(request.body, { partial: true })

  if (error) {
    return fail(response, 400, error)
  }

  if (Object.keys(fields).length === 0 && password === undefined) {
    return fail(response, 400, 'tidak ada kolom yang diubah')
  }

  try {
    const user = await User.findByPk(id)

    if (!user) {
      return fail(response, 404, 'User tidak ditemukan')
    }

    if (password !== undefined) {
      fields.password = await bcrypt.hash(password, SALT_ROUNDS)
    }

    await user.update(fields)
    response.json({ status: 'ok', data: toPublic(user) })
  } catch (caught) {
    failFromError(response, caught)
  }
})

router.delete('/:id', requireAuth, async (request, response) => {
  const id = parseId(request.params.id)

  if (id === null) {
    return fail(response, 400, 'id tidak valid')
  }

  try {
    const user = await User.findByPk(id)

    if (!user) {
      return fail(response, 404, 'User tidak ditemukan')
    }

    await user.destroy()
    response.status(204).end()
  } catch (error) {
    failFromError(response, error)
  }
})

export default router
