import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  connectRfidEvents,
  fetchSnapshot,
  resetStats,
  sendControl,
  startScanSession,
} from '../lib/rfid.js'
import { RfidContext } from './rfidContext.js'

// Bentuk snapshot saat backend belum mengirim data pertama.
const EMPTY_SNAPSHOT = {
  online: false,
  device: null,
  deviceId: null,
  counter: null,
  ip: null,
  lastSeen: null,
  rfid: '',
  rssi: '',
  pc: '',
  rfidLastSeen: null,
  scanMode: 'idle',
  singlePending: false,
  commandSeq: 0,
  commandUpdatedAt: null,
  lastCommandResult: '',
  deviceScanMode: null,
  deviceCmdSeq: null,
  brokerConnected: false,
  brokerPort: 1883,
  totalPackets: 0,
  totalReads: 0,
  duplicateReads: 0,
  dedupeWindowMs: 10000,
  uniqueTagCount: 0,
  tags: [],
  activities: [],
  recordMode: null,
  pendingEpc: null,
  lastScan: null,
  sessionScans: [],
}

export function RfidProvider({ children }) {
  const [snapshot, setSnapshot] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [updatedAt, setUpdatedAt] = useState(null)

  useEffect(() => {
    let active = true

    function applySnapshot(data) {
      if (active) {
        setSnapshot(data)
        setUpdatedAt(new Date())
      }
    }

    function refresh() {
      fetchSnapshot()
        .then(applySnapshot)
        .catch((requestError) => {
          if (active) {
            setError(requestError.message)
          }
        })
    }

    refresh()

    // Snapshot didorong SSE; HTTP hanya dipakai saat stream terputus.
    const disconnect = connectRfidEvents({
      onSnapshot: (data) => {
        applySnapshot(data)
        if (active) {
          setError('')
        }
      },
      onError: refresh,
    })

    return () => {
      active = false
      disconnect()
    }
  }, [])

  const run = useCallback(async (action) => {
    setBusy(true)
    setError('')

    try {
      await action()
      setSnapshot(await fetchSnapshot())
      setUpdatedAt(new Date())
      return true
    } catch (requestError) {
      setError(requestError.message)
      return false
    } finally {
      setBusy(false)
    }
  }, [])

  const scan = useCallback((mode, action) => run(() => startScanSession(mode, action)), [run])
  const control = useCallback((mode) => run(() => sendControl(mode)), [run])
  const reset = useCallback(() => run(resetStats), [run])
  const retry = useCallback(() => run(() => Promise.resolve()), [run])

  const value = useMemo(
    () => ({
      snapshot: snapshot ?? EMPTY_SNAPSHOT,
      error,
      busy,
      updatedAt,
      scan,
      control,
      reset,
      retry,
    }),
    [snapshot, error, busy, updatedAt, scan, control, reset, retry],
  )

  return <RfidContext.Provider value={value}>{children}</RfidContext.Provider>
}
