import { Router } from 'express'
import { requireAuth } from '../lib/auth.js'
import { failFromError } from '../lib/errors.js'
import { ScanLog, SCAN_MODES, SCAN_RESULTS } from '../models/index.js'

const router = Router()

router.use(requireAuth)

router.get('/', async (request, response) => {
  const limit = Math.min(Math.max(Number(request.query.limit) || 50, 1), 500)
  const where = {}

  if (SCAN_MODES.includes(request.query.mode)) {
    where.mode = request.query.mode
  }

  if (SCAN_RESULTS.includes(request.query.hasil)) {
    where.hasil = request.query.hasil
  }

  try {
    const rows = await ScanLog.findAll({ where, order: [['id', 'DESC']], limit })

    response.json({ status: 'ok', data: rows })
  } catch (error) {
    failFromError(response, error)
  }
})

export default router
