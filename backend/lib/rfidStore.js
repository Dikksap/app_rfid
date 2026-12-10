// State pembacaan RFID disimpan di memori proses backend.
// Semua angka hilang saat container restart (tanpa tabel database).

const OFFLINE_TIMEOUT = Number(process.env.RFID_OFFLINE_TIMEOUT_MS) || 15000
const MAX_ACTIVITIES = 20
const MAX_SESSION_SCANS = 50
const MAX_TRACKED_TAGS = 300

// Jendela dedupe per EPC. Multi scan memakai jendela panjang karena gerbang
// membaca tag yang sama terus-menerus; single scan memakai jendela pendek
// supaya operator bisa memindai tag yang sama berulang kali.
const DEDUPE_MS_MULTI = readPositive(process.env.RFID_DEDUPE_MS, 10000)
const DEDUPE_MS_SINGLE = readPositive(process.env.RFID_DEDUPE_MS_SINGLE, 1000)

// Identitas proses: snapshot membawa startedAt supaya klien tahu nomor urut
// (seq) dimulai ulang setelah backend restart.
const STARTED_AT = new Date().toISOString()

function readPositive(raw, fallback) {
  const value = Number(raw)

  return Number.isFinite(value) && value >= 0 ? value : fallback
}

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
let commandSeq = Math.floor(Date.now() / 1000)
let commandUpdatedAt = null
let lastCommandResult = ''

let deviceId = null
let deviceStatus = 'offline'
let brokerConnected = false

// Mode pencatatan helm yang dipilih di web (satu reader dipakai bergantian)
export const RECORD_MODES = ['registrasi', 'finish_good', 'muat']
export const SCAN_ACTIONS = ['single', 'multi', 'idle']

// Mode pencatatan dan hasil pemindaian disimpan per operator (klaim `sub`
// JWT) agar dua browser tidak saling menghapus riwayat sesi. Perangkat tetap
// satu: mode yang dipakai membaca adalah milik pemilik sesi aktif.
let sessionOwner = null
const sessions = new Map()

// revision naik setiap ada data database yang berubah (scan_log, helm) dan
// dipakai frontend sebagai kunci muat ulang halaman data helm.
let revision = 0

// seq naik setiap snapshot dibangun. Klien membuang snapshot dengan seq lebih
// kecil supaya respons HTTP yang lambat tidak menimpa frame SSE yang baru.
let snapshotSeq = 0

const listeners = new Set()

export function subscribe(listener) {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

// Snapshot dibangun oleh penerima karena isinya berbeda per operator;
// store hanya memberi tahu bahwa state berubah.
function broadcast() {
  for (const listener of listeners) {
    try {
      listener()
    } catch (error) {
      console.error('[RFID] Listener SSE gagal:', error.message)
      listeners.delete(listener)
    }
  }
}

// Dipanggil setiap ada baris database yang berubah agar halaman berbasis
// database (data helm, ringkasan, resume) ikut dimuat ulang.
export function bumpRevision() {
  revision++

  broadcast()
}

export function setBrokerStatus(connected) {
  brokerConnected = connected
  broadcast()
}

export function getDeviceId() {
  return deviceId
}

function ownerKey(user) {
  const id = Number(user?.id)

  return Number.isSafeInteger(id) && id > 0 ? id : 0
}

// State satu operator; dibuat saat ia memilih mode atau memulai sesi.
function sessionState(key) {
  let state = sessions.get(key)

  if (!state) {
    state = { recordMode: null, pendingEpc: null, lastScan: null, sessionScans: [] }
    sessions.set(key, state)
  }

  return state
}

function currentSession() {
  return sessionOwner === null ? null : sessions.get(sessionOwner.id) ?? null
}

// Perangkat memakai mode milik pemilik sesi aktif supaya dua operator tidak
// saling menimpa saat gerbang dibaca bergantian.
export function getRecordMode() {
  return currentSession()?.recordMode ?? null
}

export function setRecordMode(user, mode) {
  const key = ownerKey(user)
  const state = sessionState(key)

  sessionOwner = { id: key, nama: user?.nama ?? '' }
  state.recordMode = mode
  state.pendingEpc = null
  state.lastScan = null
  state.sessionScans = []

  // Jendela dedupe dikosongkan agar box yang sama bisa langsung
  // dipindai lagi di mode yang baru.
  for (const tag of tagIndex.values()) {
    tag.lastSeenMs = 0
  }

  console.log('[MODE] Mode pencatatan =', mode ?? 'tidak aktif', 'user=' + key)

  broadcast()
}

export function setPendingEpc(epc) {
  const state = currentSession()

  if (state === null) {
    return
  }

  state.pendingEpc = epc
  broadcast()
}

// Dipanggil setelah helm tersimpan: tag yang menunggu tidak lagi menunggu,
// baik di sesi operator yang menyimpan maupun sesi lain dengan EPC sama.
export function clearPendingEpc(epc) {
  let changed = false

  for (const state of sessions.values()) {
    if (state.pendingEpc !== null && (epc === undefined || state.pendingEpc === epc)) {
      state.pendingEpc = null
      changed = true
    }
  }

  if (changed) {
    broadcast()
  }
}

export function setLastScan(scan) {
  const state = currentSession()

  if (state === null) {
    console.warn('[SCAN] Belum ada sesi operator aktif, hasil tidak dikirim ke web')

    return
  }

  const entry = { ...scan, time: new Date().toISOString() }

  state.lastScan = entry

  // Riwayat sesi berjalan: dipakai halaman pemindaian agar operator
  // melihat hasil pencatatan, bukan telemetri perangkat.
  state.sessionScans = [entry, ...state.sessionScans].slice(0, MAX_SESSION_SCANS)

  // Satu baris scan_log tersimpan: halaman berbasis database ikut dimuat
  // ulang, sekaligus snapshot baru dikirim ke semua browser.
  bumpRevision()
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
    const isDuplicate = known !== null && nowMs - known.lastSeenMs < dedupeWindow()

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

// Single scan memakai jendela lebih pendek: operator menekan tombol untuk
// setiap tag, jadi pembacaan ulang adalah permintaan baru, bukan pantulan.
function dedupeWindow() {
  return singlePending ? DEDUPE_MS_SINGLE : DEDUPE_MS_MULTI
}

export function buildSnapshot(userId) {
  const online =
    deviceStatus === 'online' &&
    latestData !== null &&
    Date.now() - new Date(latestData.lastSeen).getTime() < OFFLINE_TIMEOUT

  const viewer = Number(userId)
  const state =
    Number.isSafeInteger(viewer) && viewer > 0 ? sessions.get(viewer) ?? null : null

  return {
    seq: ++snapshotSeq,
    startedAt: STARTED_AT,
    revision,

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

    recordMode: state?.recordMode ?? null,
    pendingEpc: state?.pendingEpc ?? null,
    lastScan: state?.lastScan ?? null,
    sessionScans: state?.sessionScans ?? [],
    sessionOwner: sessionOwner ? { ...sessionOwner } : null,
    sessionActive: sessionOwner !== null && sessionOwner.id === viewer,

    // Mode yang benar-benar dipakai gerbang (milik pemilik sesi aktif),
    // dipakai halaman device dan ringkasan status.
    deviceRecordMode: currentSession()?.recordMode ?? null,

    totalPackets,
    totalReads,
    duplicateReads,
    dedupeWindowMs: dedupeWindow(),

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

export function applyControl(user, rawMode) {
  const mode = typeof rawMode === 'string' ? rawMode.trim().toLowerCase() : ''

  if (!SCAN_ACTIONS.includes(mode)) {
    return { ok: false, status: 400, message: 'Mode tidak dikenal (single/multi/idle)' }
  }

  if (mode === 'single' && scanMode === 'multi') {
    return { ok: false, status: 409, message: 'Hentikan multi scan sebelum single scan' }
  }

  // Menjalankan scan dari halaman device berarti mengambil alih sesi;
  // perintah stop tidak memindahkan kepemilikan.
  if (mode !== 'idle') {
    sessionOwner = { id: ownerKey(user), nama: user?.nama ?? '' }
  }

  setScanCommand(mode)

  console.log('[CONTROL]', mode, 'seq=' + commandSeq)

  broadcast()

  return { ok: true, status: 200, message: lastCommandResult }
}

// Satu klik di halaman pemindaian: mode pencatatan dan perintah scan dikirim
// bersamaan agar perangkat tidak memakai mode lama saat memindai.
export function applyScanSession(user, rawMode, rawAction) {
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

  const key = ownerKey(user)
  const state = sessionState(key)

  // Operator yang menekan tombol menjadi pemilik sesi pencatatan.
  sessionOwner = { id: key, nama: user?.nama ?? '' }

  if (state.recordMode !== mode) {
    state.recordMode = mode
    state.pendingEpc = null
    state.lastScan = null
    state.sessionScans = []
  }

  if (action !== 'idle') {
    state.sessionScans = []
    state.lastScan = null

    // Sesi baru: box yang sama boleh langsung dipindai lagi tanpa
    // tertahan jendela dedupe dari sesi sebelumnya.
    for (const tag of tagIndex.values()) {
      tag.lastSeenMs = 0
    }
  }

  setScanCommand(action)

  console.log('[SCAN]', mode, action, 'seq=' + commandSeq, 'user=' + key)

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
