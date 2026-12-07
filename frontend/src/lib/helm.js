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

export const STATUS_BADGE = {
  terdaftar: 'badge',
  finish_good: 'badge badge--ok',
  keluar: 'badge badge--online',
}

export const RESULT_BADGE = {
  diterima: 'badge badge--ok',
  diabaikan: 'badge',
  ditolak: 'badge badge--danger',
}

export const RESULT_LABELS = {
  diterima: 'Diterima',
  diabaikan: 'Diabaikan',
  ditolak: 'Ditolak',
}

const timeFormatter = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Asia/Jakarta',
})

// Format 24 jam sesuai DESIGN.md: 07/12/2026 14:32:08 WIB
export function formatTime(value) {
  if (!value) {
    return '-'
  }

  const parts = Object.fromEntries(
    timeFormatter.formatToParts(new Date(value)).map((part) => [part.type, part.value]),
  )

  return `${parts.day}/${parts.month}/${parts.year} ${parts.hour}:${parts.minute}:${parts.second} WIB`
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

export async function fetchTrend(hari = 7) {
  const offset = -new Date().getTimezoneOffset()

  return (await apiRequest(`/helm/trend?hari=${hari}&offset=${offset}`)).data
}

export async function fetchHelmResume() {
  return (await apiRequest('/helm/resume')).data
}

export async function registerHelm(fields) {
  return (await apiRequest('/helm', { method: 'POST', body: fields })).data
}

export async function updateHelm(id, fields) {
  return (await apiRequest(`/helm/${id}`, { method: 'PATCH', body: fields })).data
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
