// State pembacaan RFID disimpan di memori proses backend.
// Semua angka hilang saat container restart (tanpa tabel database).

const OFFLINE_TIMEOUT = Number(process.env.RFID_OFFLINE_TIMEOUT_MS) || 15000
const MAX_ACTIVITIES = 20
const MAX_SESSION_SCANS = 50
const SERVER_DEDUPE_MS = 10000
const MAX_TRACKED_TAGS = 300

// Broker berjalan sebagai service terpisah, jadi IP perangkat tidak bisa
// dibaca dari koneksi TCP. Port diambil dari MQTT_URL untuk ditampilkan.
const BROKER_PORT = (() => {
  try {
    return Number(new URL(process.env.MQTT_URL ?? 'mqtt://127.0.0.1:1883').port) || 1883
  } catch {
    return 1883
  }
})()

let latestData = null
let totalPackets = 0
let totalReads = 0
let duplicateReads = 0
let activities = []

// Indeks tag unik (EPC -> statistik). Memakai Map supaya dedupe
// tidak hanya membandingkan entri terakhir: pola A-B-A-B tetap terdeteksi.
let tagIndex = new Map()
let duplicateLogCount = 0
let lastDuplicateLogAt = 0

// Kontrol scan dari dashboard
let scanMode = 'idle'
let singlePending = false
let commandSeq = 0
let commandUpdatedAt = null
let lastCommandResult = ''

let deviceId = null
let deviceStatus = 'offline'
let brokerConnected = false

// Mode pencatatan helm yang dipilih di web (satu reader dipakai bergantian)
export const RECORD_MODES = ['registrasi', 'finish_good', 'muat']
export const SCAN_ACTIONS = ['single', 'multi', 'idle']

let recordMode = null
let pendingEpc = null
let lastScan = null
let sessionScans = []

const listeners = new Set()

export function subscribe(listener) {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

function broadcast() {
  if (listeners.size === 0) {
    return
  }

  const snapshot = buildSnapshot()

  for (const listener of listeners) {
    try {
      listener(snapshot)
    } catch (error) {
      console.error('[RFID] Listener SSE gagal:', error.message)
      listeners.delete(listener)
    }
  }
}

export function setBrokerStatus(connected) {
  brokerConnected = connected
  broadcast()
}

export function getDeviceId() {
  return deviceId
}

export function getRecordMode() {
  return recordMode
}

export function setRecordMode(mode) {
  recordMode = mode
  pendingEpc = null
  lastScan = null
  sessionScans = []

  // Jendela dedupe dikosongkan agar box yang sama bisa langsung
  // dipindai lagi di mode yang baru.
  for (const tag of tagIndex.values()) {
    tag.lastSeenMs = 0
  }

  console.log('[MODE] Mode pencatatan =', mode ?? 'tidak aktif')

  broadcast()
}

export function setPendingEpc(epc) {
  pendingEpc = epc
  broadcast()
}

export function clearPendingEpc(epc) {
  if (pendingEpc !== null && (epc === undefined || pendingEpc === epc)) {
    pendingEpc = null
    broadcast()
  }
}

export function setLastScan(scan) {
  lastScan = { ...scan, time: new Date().toISOString() }

  // Riwayat sesi berjalan: dipakai halaman pemindaian agar operator
  // melihat hasil pencatatan, bukan telemetri perangkat.
  sessionScans = [lastScan, ...sessionScans].slice(0, MAX_SESSION_SCANS)

  broadcast()
}

export function getCommandState() {
  return { mode: scanMode, single: singlePending, seq: commandSeq }
}

// Mengembalikan EPC bila pembacaan ini baru (lolos dedupe), selain itu null.
function handleEsp32Payload(data) {
  const now = new Date().toISOString()
  let acceptedEpc = null

  if (typeof data.deviceId === 'string' && data.deviceId.trim().length > 0) {
    deviceId = data.deviceId.trim()
  }

  // EPC dipakai apa adanya, persis seperti yang dikirim perangkat.
  const rfid = typeof data.rfid === 'string' ? data.rfid.trim().toUpperCase() : ''

  let event = typeof data.event === 'string' ? data.event.trim().toLowerCase() : ''

  if (rfid) {
    event = 'tag'
  } else if (event !== 'single_done') {
    event = 'heartbeat'
  }

  const deviceCmdSeq = Number(data.cmdSeq)
  const deviceScan = data.scan === 'multi' ? 'multi' : 'idle'

  const reportedIp = typeof data.ip === 'string' ? data.ip.trim() : ''

  latestData = {
    device: data.device || 'ESP32',
    status: data.status || 'online',

    counter: Number.isFinite(Number(data.counter)) ? Number(data.counter) : null,

    rfid: rfid || (latestData ? latestData.rfid : ''),
    rssi: data.rssi || (latestData ? latestData.rssi : ''),
    pc: data.pc || (latestData ? latestData.pc : ''),
    raw: data.raw || (latestData ? latestData.raw : ''),

    scan: deviceScan,

    cmdSeq: Number.isFinite(deviceCmdSeq) ? deviceCmdSeq : null,

    ip: reportedIp || (latestData ? latestData.ip : ''),
    lastSeen: now,

    rfidLastSeen: rfid ? now : latestData ? latestData.rfidLastSeen : null,
  }

  totalPackets++

  if (rfid) {
    const nowMs = Date.now()
    const known = tagIndex.get(rfid) || null

    // Pengaman: EPC yang sama di dalam jendela waktu diabaikan.
    // Dicek per EPC (bukan hanya entri terakhir), sehingga pola
    // A-B-A-B dari beberapa tag tidak lolos dedupe.
    const isDuplicate = known !== null && nowMs - known.lastSeenMs < SERVER_DEDUPE_MS

    if (known) {
      known.lastSeen = now
      known.lastSeenMs = nowMs

      if (data.rssi) known.rssi = data.rssi
      if (data.pc) known.pc = data.pc
    }

    if (isDuplicate) {
      duplicateReads++
      duplicateLogCount++

      if (nowMs - lastDuplicateLogAt >= 5000) {
        lastDuplicateLogAt = nowMs

        console.log('[RFID DUPLIKAT]', duplicateLogCount, 'frame diabaikan (epc=' + rfid + ')')

        duplicateLogCount = 0
      }
    } else {
      totalReads++

      if (known) {
        known.count++
      } else {
        tagIndex.set(rfid, {
          rfid,
          count: 1,
          rssi: data.rssi || '',
          pc: data.pc || '',
          firstSeen: now,
          lastSeen: now,
          lastSeenMs: nowMs,
        })

        if (tagIndex.size > MAX_TRACKED_TAGS) {
          let oldestKey = null
          let oldestTime = Infinity

          for (const [key, value] of tagIndex) {
            if (value.lastSeenMs < oldestTime) {
              oldestTime = value.lastSeenMs
              oldestKey = key
            }
          }

          if (oldestKey !== null) tagIndex.delete(oldestKey)
        }
      }

      activities.unshift({
        rfid,
        rssi: data.rssi || '',
        pc: data.pc || '',
        time: now,
      })

      if (activities.length > MAX_ACTIVITIES) {
        activities.pop()
      }

      acceptedEpc = rfid

      console.log('[RFID DITERIMA]', rfid)
    }
  } else if (event === 'single_done') {
    console.log('[SINGLE] Selesai tanpa tag')
  } else {
    console.log('[ESP32]', latestData.device, 'scan=' + latestData.scan)
  }

  // ACK perintah single scan dari perangkat
  if (
    singlePending &&
    (event === 'tag' || event === 'single_done') &&
    Number.isFinite(deviceCmdSeq) &&
    deviceCmdSeq >= commandSeq
  ) {
    singlePending = false
    commandUpdatedAt = now

    lastCommandResult =
      event === 'single_done' ? 'Single scan selesai: tidak ada tag' : 'Single scan selesai: tag diterima'

    console.log('[SINGLE]', lastCommandResult)
  }

  broadcast()

  return acceptedEpc
}

export function handleTelemetry(device, payload) {
  let data

  try {
    data = JSON.parse(payload)
  } catch (error) {
    console.error('[MQTT] Payload JSON tidak valid:', error.message)

    return null
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return null
  }

  data.deviceId = device

  const epc = handleEsp32Payload(data)

  return epc ? { epc, deviceId: device } : null
}

export function handleStatus(device, payload) {
  const status = payload.trim().toLowerCase()

  deviceStatus = status === 'online' ? 'online' : 'offline'

  console.log('[MQTT] Status', device, '=' + deviceStatus)

  broadcast()
}

export function buildSnapshot() {
  const online =
    deviceStatus === 'online' &&
    latestData !== null &&
    Date.now() - new Date(latestData.lastSeen).getTime() < OFFLINE_TIMEOUT

  return {
    online,

    device: latestData?.device || null,
    deviceId,
    counter: latestData?.counter ?? null,
    ip: latestData?.ip || null,
    lastSeen: latestData?.lastSeen || null,

    rfid: latestData?.rfid || '',
    rssi: latestData?.rssi || '',
    pc: latestData?.pc || '',
    raw: latestData?.raw || '',
    rfidLastSeen: latestData?.rfidLastSeen || null,

    scanMode,
    singlePending,
    commandSeq,
    commandUpdatedAt,
    lastCommandResult,

    deviceScanMode: latestData?.scan || null,
    deviceCmdSeq: latestData?.cmdSeq ?? null,

    brokerConnected,
    brokerPort: BROKER_PORT,

    recordMode,
    pendingEpc,
    lastScan,
    sessionScans,

    totalPackets,
    totalReads,
    duplicateReads,
    dedupeWindowMs: SERVER_DEDUPE_MS,

    uniqueTagCount: tagIndex.size,

    tags: Array.from(tagIndex.values()).sort((a, b) => b.lastSeenMs - a.lastSeenMs),

    activities,
  }
}

// Menyiapkan perintah scan berikutnya lalu menaikkan seq agar perangkat
// menganggapnya perintah baru (payload retained dan idempoten).
function setScanCommand(mode) {
  if (mode === 'single') {
    scanMode = 'idle'
    singlePending = true
    lastCommandResult = 'Perintah single scan dikirim, menunggu perangkat...'
  } else if (mode === 'multi') {
    scanMode = 'multi'
    singlePending = false
    lastCommandResult = 'Perintah multi scan dikirim, menunggu perangkat...'
  } else {
    scanMode = 'idle'
    singlePending = false
    lastCommandResult = 'Perintah stop dikirim, menunggu perangkat...'
  }

  commandSeq++
  commandUpdatedAt = new Date().toISOString()
}

export function applyControl(rawMode) {
  const mode = typeof rawMode === 'string' ? rawMode.trim().toLowerCase() : ''

  if (!SCAN_ACTIONS.includes(mode)) {
    return { ok: false, status: 400, message: 'Mode tidak dikenal (single/multi/idle)' }
  }

  if (mode === 'single' && scanMode === 'multi') {
    return { ok: false, status: 409, message: 'Hentikan multi scan sebelum single scan' }
  }

  setScanCommand(mode)

  console.log('[CONTROL]', mode, 'seq=' + commandSeq)

  broadcast()

  return { ok: true, status: 200, message: lastCommandResult }
}

// Satu klik di halaman pemindaian: mode pencatatan dan perintah scan dikirim
// bersamaan agar perangkat tidak memakai mode lama saat memindai.
export function applyScanSession(rawMode, rawAction) {
  const mode = typeof rawMode === 'string' ? rawMode.trim().toLowerCase() : ''
  const action = typeof rawAction === 'string' ? rawAction.trim().toLowerCase() : ''

  if (!RECORD_MODES.includes(mode)) {
    return {
      ok: false,
      status: 400,
      message: `Mode pencatatan tidak dikenal (${RECORD_MODES.join('/')})`,
    }
  }

  if (!SCAN_ACTIONS.includes(action)) {
    return { ok: false, status: 400, message: 'Aksi scan tidak dikenal (single/multi/idle)' }
  }

  if (recordMode !== mode) {
    setRecordMode(mode)
  }

  if (action !== 'idle') {
    sessionScans = []
    lastScan = null

    // Sesi baru: box yang sama boleh langsung dipindai lagi tanpa
    // tertahan jendela dedupe dari sesi sebelumnya.
    for (const tag of tagIndex.values()) {
      tag.lastSeenMs = 0
    }
  }

  setScanCommand(action)

  console.log('[SCAN]', mode, action, 'seq=' + commandSeq)

  broadcast()

  return { ok: true, status: 200, message: lastCommandResult }
}

export function resetStats() {
  totalPackets = 0
  totalReads = 0
  duplicateReads = 0

  activities = []
  tagIndex = new Map()

  duplicateLogCount = 0
  lastDuplicateLogAt = 0

  console.log('[RESET] Statistik pembacaan dibersihkan')

  broadcast()
}
