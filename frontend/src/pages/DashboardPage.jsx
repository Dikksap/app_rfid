import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import DevicePanels from '../components/DevicePanels.jsx'
import HelmDataTab from '../components/HelmDataTab.jsx'
import HelmRegisterForm from '../components/HelmRegisterForm.jsx'
import MasterDataPanel from '../components/MasterDataPanel.jsx'
import OverviewTab from '../components/OverviewTab.jsx'
import RecordModePanel from '../components/RecordModePanel.jsx'
import {
  connectRfidEvents,
  fetchSnapshot,
  resetStats as resetRfidStats,
  sendControl,
  setRecordMode,
} from '../lib/rfid.js'
import { clearSession, readSession } from '../lib/session.js'

const TABS = [
  { id: 'ringkasan', label: 'Ringkasan' },
  { id: 'scan', label: 'Pemindaian' },
  { id: 'data', label: 'Data helm' },
  { id: 'master', label: 'Master data' },
]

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
}

function DashboardPage() {
  const navigate = useNavigate()
  const [session] = useState(readSession)
  const [snapshot, setSnapshot] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [tab, setTab] = useState('ringkasan')
  const [navOpen, setNavOpen] = useState(false)

  useEffect(() => {
    if (!session) {
      return undefined
    }

    let active = true

    function applySnapshot(data) {
      if (active) {
        setSnapshot(data)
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
  }, [session])

  if (!session) {
    return <Navigate to="/" replace />
  }

  const data = snapshot ?? EMPTY_SNAPSHOT

  function handleLogout() {
    clearSession()
    navigate('/', { replace: true })
  }

  async function runAndRefresh(action) {
    setBusy(true)
    setError('')

    try {
      await action()
      setSnapshot(await fetchSnapshot())
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  function handleControl(mode) {
    runAndRefresh(() => sendControl(mode))
  }

  function handleChangeMode(mode) {
    runAndRefresh(() => setRecordMode(mode))
  }

  function handleReset() {
    if (window.confirm('Hapus semua statistik pembacaan RFID?')) {
      runAndRefresh(resetRfidStats)
    }
  }

  const activeTab = TABS.find((item) => item.id === tab)

  return (
    <div className={`shell${navOpen ? ' shell--nav-open' : ''}`}>
      <aside className="sidebar" id="sidebar">
        <p className="brand">
          <span className="brand__mark" aria-hidden="true">
            H
          </span>
          HelmTrack RFID
        </p>

        <nav className="nav" aria-label="Menu utama">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav__item${tab === item.id ? ' nav__item--active' : ''}`}
              aria-current={tab === item.id ? 'page' : undefined}
              onClick={() => {
                setTab(item.id)
                setNavOpen(false)
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar__footer">
          <span className="sidebar__user">{session.user.nama}</span>
          <button type="button" className="button button--small sidebar__logout" onClick={handleLogout}>
            Keluar
          </button>
        </div>
      </aside>

      <button
        type="button"
        className="shell__scrim"
        aria-label="Tutup menu"
        tabIndex={-1}
        onClick={() => setNavOpen(false)}
      />

      <div className="shell__main">
        <header className="shell__topbar">
          <button
            type="button"
            className="button button--ghost button--small shell__menu"
            aria-controls="sidebar"
            aria-expanded={navOpen}
            onClick={() => setNavOpen((open) => !open)}
          >
            Menu
          </button>
          <h1 className="shell__title">{activeTab.label}</h1>

          <div className="shell__status">
            <span className="monitor-status__meta">
              Broker MQTT {data.brokerConnected ? 'terhubung' : 'terputus'}
            </span>
            <span className={`badge badge--dot badge--${data.online ? 'online' : 'warn'}`}>
              Gerbang UHF {data.online ? 'online' : 'offline'}
            </span>
          </div>
        </header>

        <main className="shell__content">
          {error ? (
            <p className="error" role="alert">
              {error}
            </p>
          ) : null}

          {tab === 'ringkasan' ? (
            <OverviewTab
              snapshot={data}
              refreshKey={data.lastScan?.time ?? ''}
              onOpenData={() => setTab('data')}
            />
          ) : null}

          {tab === 'scan' ? (
            <>
              <RecordModePanel
                mode={data.recordMode}
                lastScan={data.lastScan}
                busy={busy}
                onChangeMode={handleChangeMode}
              />
              {data.recordMode === 'registrasi' ? <HelmRegisterForm pendingEpc={data.pendingEpc} /> : null}
              <DevicePanels snapshot={data} busy={busy} onControl={handleControl} onReset={handleReset} />
            </>
          ) : null}

          {tab === 'data' ? <HelmDataTab refreshKey={data.lastScan?.time ?? ''} /> : null}

          {tab === 'master' ? (
            <>
              <MasterDataPanel kind="warna" title="Warna" maxLength={50} />
              <MasterDataPanel kind="varian" title="Varian" maxLength={100} />
            </>
          ) : null}
        </main>
      </div>
    </div>
  )
}

export default DashboardPage
