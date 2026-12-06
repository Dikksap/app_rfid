export function fail(response, status, message) {
  return response.status(status).json({ status: 'error', message })
}

export function failFromError(response, error, { conflict = 'Email sudah terdaftar' } = {}) {
  if (error.name === 'SequelizeUniqueConstraintError') {
    return fail(response, 409, conflict)
  }

  if (error.name === 'SequelizeForeignKeyConstraintError') {
    return fail(response, 409, 'Data masih dipakai')
  }

  if (error.name === 'SequelizeValidationError') {
    return fail(response, 400, error.errors.map((item) => item.message).join(', '))
  }

  return fail(response, 503, error.message)
}
