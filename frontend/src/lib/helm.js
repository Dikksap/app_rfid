import { apiRequest } from './api.js'

export const MODE_LABELS = {
  registrasi: 'Registrasi',
  finish_good: 'Finish good',
  muat: 'Muat',
}

export const STATUS_LABELS = {
  terdaftar: 'Terdaftar',
  finish_good: 'Finish good',
  keluar: 'Keluar',
}

export function formatTime(value) {
  return value ? new Date(value).toLocaleString('id-ID') : '-'
}

function startOfTodayIso() {
  const now = new Date()

  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString()
}

export async function fetchHelm({ status = '', q = '' } = {}) {
  const params = new URLSearchParams()

  if (status) params.set('status', status)
  if (q) params.set('q', q)

  return (await apiRequest(`/helm?${params}`)).data
}

export async function fetchSummary() {
  return (await apiRequest(`/helm/summary?sejak=${encodeURIComponent(startOfTodayIso())}`)).data
}

export async function registerHelm(fields) {
  return (await apiRequest('/helm', { method: 'POST', body: fields })).data
}

export function deleteHelm(id) {
  return apiRequest(`/helm/${id}`, { method: 'DELETE' })
}

export async function fetchScanLog(limit = 50) {
  return (await apiRequest(`/scan-log?limit=${limit}`)).data
}

// kind: 'warna' | 'varian'
export async function fetchMaster(kind) {
  return (await apiRequest(`/${kind}`)).data
}

export function createMaster(kind, nama) {
  return apiRequest(`/${kind}`, { method: 'POST', body: { nama } })
}

export function updateMaster(kind, id, nama) {
  return apiRequest(`/${kind}/${id}`, { method: 'PUT', body: { nama } })
}

export function deleteMaster(kind, id) {
  return apiRequest(`/${kind}/${id}`, { method: 'DELETE' })
}
