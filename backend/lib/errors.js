export function fail(response, status, message) {
  return response.status(status).json({ status: 'error', message })
}

export function failFromError(response, error) {
  if (error.name === 'SequelizeUniqueConstraintError') {
    return fail(response, 409, 'Email sudah terdaftar')
  }

  if (error.name === 'SequelizeValidationError') {
    return fail(response, 400, error.errors.map((item) => item.message).join(', '))
  }

  return fail(response, 503, error.message)
}
