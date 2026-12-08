import { Router } from 'express'
import { requireAuth } from '../lib/auth.js'
import { fail } from '../lib/errors.js'
import { publishCommand } from '../lib/mqttBridge.js'
import {
  applyControl,
  applyScanSession,
  buildSnapshot,
  RECORD_MODES,
  resetStats,
  setRecordMode,
  subscribe,
} from '../lib/rfidStore.js'

const router = Router()

router.use(requireAuth)

const sseClients = new Map()
const SSE_PING_MS = 20000

// Setiap perubahan state di store didorong ke semua browser yang
// membuka EventSource, jadi dashboard tidak perlu polling. Snapshot dibangun
// per operator karena mode dan hasil sesi berbeda tiap user.
subscribe(() => {
  const frames = new Map()

  for (const [client, userId] of sseClients) {
    let frame = frames.get(userId)

    if (frame === undefined) {
      frame = 'data: ' + JSON.stringify(buildSnapshot(userId)) + '\n\n'
      frames.set(userId, frame)
    }

    try {
      client.write(frame)
    } catch {
      sseClients.delete(client)
    }
  }
})

export function startSsePing() {
  const timer = setInterval(() => {
    for (const client of sseClients.keys()) {
      client.write(': ping\n\n')
    }
  }, SSE_PING_MS)

  timer.unref()
}

router.get('/data', (request, response) => {
  response.set('Cache-Control', 'no-store')
  response.json(buildSnapshot(request.user.id))
})

router.get('/events', (request, response) => {
  response.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-store',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  })

  response.write('retry: 2000\n\n')
  response.write('data: ' + JSON.stringify(buildSnapshot(request.user.id)) + '\n\n')

  sseClients.set(response, request.user.id)

  request.on('close', () => {
    sseClients.delete(response)
  })
})

router.post('/control', (request, response) => {
  const result = applyControl(request.user, request.body?.mode)
  const snapshot = buildSnapshot(request.user.id)

  if (!result.ok) {
    return response.status(result.status).json({
      success: false,
      mode: snapshot.scanMode,
      single: snapshot.singlePending,
      seq: snapshot.commandSeq,
      message: result.message,
    })
  }

  publishCommand()

  response.json({
    success: true,
    mode: snapshot.scanMode,
    single: snapshot.singlePending,
    seq: snapshot.commandSeq,
    message: result.message,
  })
})

// Satu klik dari halaman pemindaian: mode pencatatan dan perintah scan
// dikirim sekaligus agar perangkat tidak memakai mode lama.
router.post('/scan', (request, response) => {
  const result = applyScanSession(request.user, request.body?.mode, request.body?.action)

  if (!result.ok) {
    return fail(response, result.status, result.message)
  }

  publishCommand()

  const snapshot = buildSnapshot(request.user.id)

  response.json({
    status: 'ok',
    data: {
      recordMode: snapshot.recordMode,
      scanMode: snapshot.scanMode,
      singlePending: snapshot.singlePending,
      commandSeq: snapshot.commandSeq,
    },
  })
})

router.post('/mode', (request, response) => {
  const raw = request.body?.mode
  const mode = typeof raw === 'string' ? raw.trim().toLowerCase() : null

  if (mode !== null && !RECORD_MODES.includes(mode)) {
    return fail(response, 400, `Mode tidak dikenal (${RECORD_MODES.join('/')})`)
  }

  setRecordMode(request.user, mode)

  response.json({ status: 'ok', data: { mode } })
})

router.post('/reset', (_request, response) => {
  resetStats()

  response.json({ success: true, message: 'Statistik pembacaan dibersihkan' })
})

export default router
