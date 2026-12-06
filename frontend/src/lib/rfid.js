import { apiRequest, getToken } from './api.js'

export function fetchSnapshot() {
  return apiRequest('/rfid/data')
}

export function sendControl(mode) {
  return apiRequest('/rfid/control', { method: 'POST', body: { mode } })
}

export function setRecordMode(mode) {
  return apiRequest('/rfid/mode', { method: 'POST', body: { mode } })
}

export function resetStats() {
  return apiRequest('/rfid/reset', { method: 'POST' })
}

// EventSource tidak bisa mengirim header, jadi token dikirim lewat query.
// Stream menyambung ulang otomatis; onError dipakai halaman untuk
// mengambil snapshot lewat HTTP selama stream terputus.
export function connectRfidEvents({ onSnapshot, onError }) {
  const source = new EventSource(`/api/rfid/events?token=${encodeURIComponent(getToken())}`)

  source.onmessage = (event) => {
    try {
      onSnapshot(JSON.parse(event.data))
    } catch {
      // Frame cacat diabaikan agar stream tetap hidup
    }
  }

  source.onerror = () => {
    onError?.()
  }

  return () => source.close()
}
