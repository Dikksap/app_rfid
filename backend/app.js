import 'dotenv/config'
import express from 'express'
import { connectDatabase, sequelize } from './config/database.js'
import { startMqttBridge, stopMqttBridge } from './lib/mqttBridge.js'
import { Varian, Warna } from './models/index.js'
import authRouter from './routes/auth.js'
import helmRouter from './routes/helm.js'
import { createMasterRouter } from './routes/master.js'
import rfidRouter, { startSsePing } from './routes/rfid.js'
import scanLogRouter from './routes/scanLog.js'
import usersRouter from './routes/users.js'

const app = express()
const port = process.env.PORT || 3000

app.use(express.json())

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.get('/api/health/database', async (_request, response) => {
  try {
    await sequelize.authenticate()
    response.json({ status: 'ok', database: 'connected' })
  } catch (error) {
    response.status(503).json({ status: 'error', database: 'disconnected', message: error.message })
  }
})

app.get('/api/hello', (_request, response) => {
  response.json({ message: 'Halo dari Express!' })
})

app.use('/api/auth', authRouter)
app.use('/api/users', usersRouter)
app.use('/api/rfid', rfidRouter)
app.use('/api/helm', helmRouter)
app.use('/api/warna', createMasterRouter(Warna, { label: 'Warna', maxLength: 50 }))
app.use('/api/varian', createMasterRouter(Varian, { label: 'Varian', maxLength: 100 }))
app.use('/api/scan-log', scanLogRouter)

await connectDatabase()

startMqttBridge()
startSsePing()

const server = app.listen(port, () => {
  console.log(`Backend berjalan di http://localhost:${port}`)
})

function shutdown() {
  stopMqttBridge()
  server.close(() => process.exit(0))
  // Stream SSE tidak pernah selesai sendiri, jadi tutup paksa agar
  // restart node --watch tidak menggantung.
  server.closeAllConnections()
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
