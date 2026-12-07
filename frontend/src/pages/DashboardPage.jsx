import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  Boxes,
  CircleAlert,
  HardHat,
  LayoutDashboard,
  ListTree,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
  RefreshCw,
  ScanLine,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react'
import DevicePanels from '../components/DevicePanels.jsx'
import HelmDataTab from '../components/HelmDataTab.jsx'
import HelmRegisterForm from '../components/HelmRegisterForm.jsx'
import MasterDataPanel from '../components/MasterDataPanel.jsx'
import OverviewTab from '../components/OverviewTab.jsx'
import RecordModePanel from '../components/RecordModePanel.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import { useToast } from '../components/ui/toastContext.js'
import {
  connectRfidEvents,
  fetchSnapshot,
  resetStats as resetRfidStats,
  sendControl,
  setRecordMode,
} from '../lib/rfid.js'
import { clearSession, readSession } from '../lib/session.js'

const TABS = [
  { id: 'ringkasan', label: 'Ringkasan', hint: 'KPI produksi dan tren harian', icon: LayoutDashboard },
  { id: 'scan', label: 'Pemindaian', hint: 'Mode pencatatan dan kontrol gerbang UHF', icon: ScanLine },
  { id: 'data', label: 'Data helm', hint: 'Daftar helm, filter, dan log pemindaian', icon: Boxes },
  { id: 'master', label: 'Master data', hint: 'Kelola warna dan varian helm', icon: ListTree },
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

const clockFormatter = new Intl.DateTimeFormat('id-ID', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Asia/Jakarta',
})

const NAV_COLLAPSED_KEY = 'helmtrack_nav_collapsed'

function readNavCollapsed() {
  try {
    return localStorage.getItem(NAV_COLLAPSED_KEY) === 'true'
  } catch {
    return false
  }
}

function initials(nama) {
  return nama
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

function DashboardPage() {
  const navigate = useNavigate()
  const { notify } = useToast()
  const [session] = useState(readSession)
  const [snapshot, setSnapshot] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [tab, setTab] = useState('ringkasan')
  const [navOpen, setNavOpen] = useState(false)
  const [navCollapsed, setNavCollapsed] = useState(readNavCollapsed)
  const [compactViewport, setCompactViewport] = useState(
    () => window.matchMedia('(max-width: 960px)').matches,
  )
  const [updatedAt, setUpdatedAt] = useState(null)
  const [resetOpen, setResetOpen] = useState(false)

  useEffect(() => {
    if (!session) {
      return undefined
    }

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

  // Ikuti breakpoint drawer: di layar sempit tombol menu membuka drawer,
  // di layar lebar tombol yang sama merail sidebar.
  useEffect(() => {
    const query = window.matchMedia('(max-width: 960px)')
    const handleChange = (event) => {
      setCompactViewport(event.matches)

      // Drawer harus ditutup saat layar melebar agar kunci scroll ikut lepas.
      if (!event.matches) {
        setNavOpen(false)
      }
    }

    query.addEventListener('change', handleChange)

    return () => query.removeEventListener('change', handleChange)
  }, [])

  // Tutup drawer dengan Esc dan kunci scroll halaman selama drawer terbuka.
  useEffect(() => {
    if (!navOpen) {
      return undefined
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setNavOpen(false)
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [navOpen])

  if (!session) {
    return <Navigate to="/" replace />
  }

  const data = snapshot ?? EMPTY_SNAPSHOT

  function handleLogout() {
    clearSession()
    navigate('/', { replace: true })
  }

  function toggleNav() {
    if (compactViewport) {
      setNavOpen((open) => !open)
      return
    }

    setNavCollapsed((collapsed) => {
      const next = !collapsed

      try {
        localStorage.setItem(NAV_COLLAPSED_KEY, String(next))
      } catch {
        // Penyimpanan diblokir browser: state tetap berlaku untuk sesi ini.
      }

      return next
    })
  }

  async function runAndRefresh(action) {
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
  }

  function handleControl(mode) {
    runAndRefresh(() => sendControl(mode))
  }

  function handleChangeMode(mode) {
    runAndRefresh(() => setRecordMode(mode))
  }

  async function handleConfirmReset() {
    const ok = await runAndRefresh(resetRfidStats)
    setResetOpen(false)

    if (ok) {
      notify({ message: 'Statistik pembacaan RFID direset.' })
    }
  }

  const activeTab = TABS.find((item) => item.id === tab)
  const updatedLabel = updatedAt ? clockFormatter.format(updatedAt) : null

  return (
    <div
      className={`shell${navOpen ? ' shell--nav-open' : ''}${
        navCollapsed ? ' shell--nav-collapsed' : ''
      }`}
    >
      <aside className="sidebar" id="sidebar">
        <button
          type="button"
          className="icon-button icon-button--inverse icon-button--sm sidebar__close"
          aria-label="Tutup menu"
          onClick={() => setNavOpen(false)}
        >
          <X className="icon icon--sm" aria-hidden="true" />
        </button>

        <p className="brand" title={navCollapsed ? 'HelmTrack RFID' : undefined}>
          <span className="brand__mark" aria-hidden="true">
            <HardHat className="icon icon--sm" />
          </span>
          <span className="brand__text">HelmTrack RFID</span>
        </p>

        <p className="sidebar__label">Menu</p>

        <nav className="nav" aria-label="Menu utama">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`nav__item${tab === id ? ' nav__item--active' : ''}`}
              aria-current={tab === id ? 'page' : undefined}
              title={navCollapsed ? label : undefined}
              onClick={() => {
                setTab(id)
                setNavOpen(false)
              }}
            >
              <Icon className="icon" aria-hidden="true" />
              <span className="nav__item-label">{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__identity" title={navCollapsed ? session.user.nama : undefined}>
            <span className="avatar" aria-hidden="true">
              {initials(session.user.nama)}
            </span>
            <span className="sidebar__identity-text">
              <span className="sidebar__name">{session.user.nama}</span>
              <span className="sidebar__email">{session.user.email}</span>
            </span>
          </div>

          <div className="sidebar__actions">
            <button
              type="button"
              className="icon-button icon-button--inverse icon-button--sm"
              aria-label="Keluar"
              title="Keluar"
              onClick={handleLogout}
            >
              <LogOut className="icon icon--sm" aria-hidden="true" />
            </button>
          </div>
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
            className="icon-button shell__menu"
            aria-label={
              compactViewport
                ? 'Buka menu'
                : navCollapsed
                  ? 'Perluas sidebar'
                  : 'Ciutkan sidebar'
            }
            title={
              compactViewport
                ? 'Buka menu'
                : navCollapsed
                  ? 'Perluas sidebar'
                  : 'Ciutkan sidebar'
            }
            aria-controls="sidebar"
            aria-expanded={compactViewport ? navOpen : !navCollapsed}
            onClick={toggleNav}
          >
            {compactViewport ? (
              <Menu className="icon" aria-hidden="true" />
            ) : navCollapsed ? (
              <PanelLeftOpen className="icon" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="icon" aria-hidden="true" />
            )}
          </button>

          <div className="shell__heading">
            <h1 className="shell__title">{activeTab.label}</h1>
            <p className="shell__subtitle">{activeTab.hint}</p>
          </div>

          <div className="shell__status">
            {updatedLabel ? <span className="monitor-status__meta">Diperbarui {updatedLabel}</span> : null}

            <span className={`status-pill status-pill--${data.brokerConnected ? 'online' : 'warn'}`}>
              {data.brokerConnected ? (
                <Wifi className="icon" aria-hidden="true" />
              ) : (
                <WifiOff className="icon" aria-hidden="true" />
              )}
              Broker MQTT
            </span>

            <span className={`status-pill status-pill--${data.online ? 'online' : 'warn'}`}>
              <Radio className="icon" aria-hidden="true" />
              Gerbang UHF
              <span className="status-pill__meta">{data.online ? 'online' : 'offline'}</span>
            </span>
          </div>
        </header>

        <main className="shell__content">
          {error ? (
            <p className="alert" role="alert">
              <CircleAlert className="icon icon--sm" aria-hidden="true" />
              <span>{error}</span>
              <button
                type="button"
                className="button button--ghost button--small alert__action"
                onClick={() => runAndRefresh(() => Promise.resolve())}
                disabled={busy}
              >
                <RefreshCw className="icon icon--sm" aria-hidden="true" />
                Coba lagi
              </button>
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
              <div className="scan-grid">
                <RecordModePanel
                  mode={data.recordMode}
                  lastScan={data.lastScan}
                  busy={busy}
                  onChangeMode={handleChangeMode}
                />
                {data.recordMode === 'registrasi' ? <HelmRegisterForm pendingEpc={data.pendingEpc} /> : null}
              </div>
              <DevicePanels
                snapshot={data}
                busy={busy}
                onControl={handleControl}
                onReset={() => setResetOpen(true)}
              />
            </>
          ) : null}

          {tab === 'data' ? <HelmDataTab refreshKey={data.lastScan?.time ?? ''} /> : null}

          {tab === 'master' ? (
            <div className="master-grid">
              <MasterDataPanel kind="warna" title="Warna" maxLength={50} />
              <MasterDataPanel kind="varian" title="Varian" maxLength={100} />
            </div>
          ) : null}
        </main>
      </div>

      <ConfirmDialog
        open={resetOpen}
        title="Reset statistik RFID?"
        description="Seluruh hitungan paket, tag unik, dan riwayat pembacaan di memori akan dihapus. Data helm dan log pemindaian tidak terpengaruh."
        confirmLabel="Reset statistik"
        busy={busy}
        onConfirm={handleConfirmReset}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  )
}

export default DashboardPage
