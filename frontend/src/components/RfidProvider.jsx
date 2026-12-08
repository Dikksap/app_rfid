import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  connectRfidEvents,
  fetchSnapshot,
  resetStats,
  sendControl,
  startScanSession,
} from '../lib/rfid.js'
import { RfidContext } from './rfidContext.js'

// Jeda pengambilan snapshot lewat HTTP selama stream SSE terputus.
const POLL_FALLBACK_MS = 5000

// Bentuk snapshot saat backend belum mengirim data pertama.
const EMPTY_SNAPSHOT = {
  seq: 0,
  startedAt: null,
  revision: 0,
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
  sessionOwner: null,
  sessionActive: false,
  deviceRecordMode: null,
}

export function RfidProvider({ children }) {
  const [snapshot, setSnapshot] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [updatedAt, setUpdatedAt] = useState(null)
  const [live, setLive] = useState(false)
  const mounted = useRef(true)
  const latestSeq = useRef(0)
  const bootId = useRef(null)

  useEffect(() => {
    mounted.current = true

    return () => {
      mounted.current = false
    }
  }, [])

  // Snapshot yang dibangun lebih dulu dibuang supaya respons HTTP yang lambat
  // tidak menimpa frame SSE yang lebih baru. Nomor urut dimulai ulang saat
  // startedAt berubah (backend restart).
  const applySnapshot = useCallback((data) => {
    if (!mounted.current || !data) {
      return false
    }

    if (data.startedAt !== bootId.current) {
      bootId.current = data.startedAt ?? null
      latestSeq.current = 0
    }

    if (typeof data.seq === 'number') {
      if (data.seq < latestSeq.current) {
        return false
      }

      latestSeq.current = data.seq
    }

    setSnapshot(data)
    setUpdatedAt(new Date())

    return true
  }, [])

  useEffect(() => {
    let pollTimer = null

    function stopPolling() {
      if (pollTimer !== null) {
        clearInterval(pollTimer)
        pollTimer = null
      }
    }

    function refresh() {
      return fetchSnapshot()
        .then(applySnapshot)
        .catch((requestError) => {
          if (mounted.current) {
            setError(requestError.message)
          }
        })
    }

    // Selama SSE terputus snapshot diambil berkala agar halaman tidak beku.
    function startPolling() {
      if (pollTimer === null) {
        pollTimer = setInterval(refresh, POLL_FALLBACK_MS)
      }
    }

    refresh()

    // Snapshot didorong SSE; HTTP hanya dipakai saat stream terputus.
    const disconnect = connectRfidEvents({
      onSnapshot: (data) => {
        stopPolling()

        if (applySnapshot(data) && mounted.current) {
          setError('')
        }

        if (mounted.current) {
          setLive(true)
        }
      },
      onError: () => {
        if (!mounted.current) {
          return
        }

        setLive(false)
        startPolling()
      },
    })

    return () => {
      stopPolling()
      disconnect()
    }
  }, [applySnapshot])

  const run = useCallback(
    async (action) => {
      setBusy(true)
      setError('')

      try {
        await action()
        applySnapshot(await fetchSnapshot())
        return true
      } catch (requestError) {
        if (mounted.current) {
          setError(requestError.message)
        }

        return false
      } finally {
        if (mounted.current) {
          setBusy(false)
        }
      }
    },
    [applySnapshot],
  )

  const scan = useCallback((mode, action) => run(() => startScanSession(mode, action)), [run])
  const control = useCallback((mode) => run(() => sendControl(mode)), [run])
  const reset = useCallback(() => run(resetStats), [run])
  const retry = useCallback(() => run(() => Promise.resolve()), [run])

  const value = useMemo(
    () => ({
      snapshot: snapshot ?? EMPTY_SNAPSHOT,
      error,
      busy,
      live,
      updatedAt,
      scan,
      control,
      reset,
      retry,
    }),
    [snapshot, error, busy, live, updatedAt, scan, control, reset, retry],
  )

  return <RfidContext.Provider value={value}>{children}</RfidContext.Provider>
}
