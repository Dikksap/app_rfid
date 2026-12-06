import jwt from 'jsonwebtoken'
import { fail } from './errors.js'

function readToken(request) {
  const header = request.get('authorization') ?? ''

  if (header.startsWith('Bearer ')) {
    return header.slice(7).trim()
  }

  // EventSource tidak bisa mengirim header, jadi SSE memakai ?token=
  return typeof request.query?.token === 'string' ? request.query.token : ''
}

export function requireAuth(request, response, next) {
  const token = readToken(request)

  if (!token) {
    return fail(response, 401, 'Silakan login terlebih dahulu')
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET ?? '')

    request.user = { id: Number(payload.sub), nama: payload.nama, email: payload.email }
    next()
  } catch {
    fail(response, 401, 'Sesi tidak valid atau sudah berakhir')
  }
}
