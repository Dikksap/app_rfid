import bcrypt from 'bcrypt'
import { Router } from 'express'
import jwt from 'jsonwebtoken'
import { fail, failFromError } from '../lib/errors.js'
import { User } from '../models/index.js'

const router = Router()

function signToken(user) {
  const secret = process.env.JWT_SECRET

  if (!secret) {
    throw new Error('JWT_SECRET belum diatur')
  }

  return jwt.sign({ sub: String(user.id), email: user.email, nama: user.nama }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN ?? '1h',
  })
}

router.post('/login', async (request, response) => {
  const email = typeof request.body?.email === 'string' ? request.body.email.trim().toLowerCase() : ''
  const password = typeof request.body?.password === 'string' ? request.body.password : ''

  if (!email || !password) {
    return fail(response, 400, 'email dan password wajib diisi')
  }

  try {
    const user = await User.findOne({ where: { email } })

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return fail(response, 401, 'Email atau password salah')
    }

    response.json({
      status: 'ok',
      data: {
        token: signToken(user),
        user: { id: user.id, nama: user.nama, email: user.email },
      },
    })
  } catch (error) {
    failFromError(response, error)
  }
})

export default router
