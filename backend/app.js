import 'dotenv/config'
import express from 'express'
import { connectDatabase, sequelize } from './config/database.js'
import authRouter from './routes/auth.js'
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

await connectDatabase()

app.listen(port, () => {
  console.log(`Backend berjalan di http://localhost:${port}`)
})
