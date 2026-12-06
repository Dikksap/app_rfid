import { clearSession, readSession } from './session.js'

export function getToken() {
  return readSession()?.token ?? ''
}

// Sesi habis atau token ditolak: bersihkan sesi lalu kembali ke login.
function handleUnauthorized() {
  clearSession()
  window.location.assign('/')
}

export async function apiRequest(path, { body, headers, ...options } = {}) {
  const response = await fetch(`/api${path}`, {
    cache: 'no-store',
    ...options,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      Authorization: `Bearer ${getToken()}`,
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  const data = await response.json().catch(() => null)

  if (response.status === 401) {
    handleUnauthorized()
  }

  if (!response.ok) {
    throw new Error(data?.message ?? 'Permintaan ke server gagal')
  }

  return data
}
