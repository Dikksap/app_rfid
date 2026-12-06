import { Router } from 'express'
import { requireAuth } from '../lib/auth.js'
import { fail } from '../lib/errors.js'
import { publishCommand } from '../lib/mqttBridge.js'
import {
  applyControl,
  buildSnapshot,
  RECORD_MODES,
  resetStats,
  setRecordMode,
  subscribe,
} from '../lib/rfidStore.js'

const router = Router()

router.use(requireAuth)

const sseClients = new Set()
const SSE_PING_MS = 20000

// Setiap perubahan state di store didorong ke semua browser yang
// membuka EventSource, jadi dashboard tidak perlu polling.
subscribe((snapshot) => {
  if (sseClients.size === 0) {
    return
  }

  const frame = 'data: ' + JSON.stringify(snapshot) + '\n\n'

  for (const client of sseClients) {
    try {
      client.write(frame)
    } catch {
      sseClients.delete(client)
    }
  }
})

export function startSsePing() {
  const timer = setInterval(() => {
    for (const client of sseClients) {
      client.write(': ping\n\n')
    }
  }, SSE_PING_MS)

  timer.unref()
}

router.get('/data', (_request, response) => {
  response.set('Cache-Control', 'no-store')
  response.json(buildSnapshot())
})

router.get('/events', (request, response) => {
  response.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-store',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  })

  response.write('retry: 2000\n\n')
  response.write('data: ' + JSON.stringify(buildSnapshot()) + '\n\n')

  sseClients.add(response)

  request.on('close', () => {
    sseClients.delete(response)
  })
})

router.post('/control', (request, response) => {
  const result = applyControl(request.body?.mode)
  const snapshot = buildSnapshot()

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

router.post('/mode', (request, response) => {
  const raw = request.body?.mode
  const mode = typeof raw === 'string' ? raw.trim().toLowerCase() : null

  if (mode !== null && !RECORD_MODES.includes(mode)) {
    return fail(response, 400, `Mode tidak dikenal (${RECORD_MODES.join('/')})`)
  }

  setRecordMode(mode)

  response.json({ status: 'ok', data: { mode } })
})

router.post('/reset', (_request, response) => {
  resetStats()

  response.json({ success: true, message: 'Statistik pembacaan dibersihkan' })
})

export default router
