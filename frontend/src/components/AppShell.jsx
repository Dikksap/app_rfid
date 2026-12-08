import { useEffect, useState } from 'react'
import { Navigate, NavLink, useLocation, useNavigate, useOutlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import {
  Boxes,
  Cable,
  CircleAlert,
  HardHat,
  LayoutDashboard,
  ListTree,
  LogOut,
  Menu,
  PackageCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
  RefreshCw,
  ScanLine,
  Truck,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react'
import { clearSession, readSession } from '../lib/session.js'
import { riseIn, tabTransition } from '../lib/motion.js'
import { RfidProvider } from './RfidProvider.jsx'
import { useRfid } from './rfidContext.js'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Ringkasan', hint: 'KPI produksi dan tren harian', icon: LayoutDashboard },
  {
    to: '/pindai/registrasi',
    label: 'Registrasi',
    hint: 'Pindai satu tag baru, lalu lengkapi warna dan varian',
    icon: ScanLine,
  },
  {
    to: '/pindai/finish-good',
    label: 'Finish good',
    hint: 'Catat box helm yang lolos QC dengan multi scan',
    icon: PackageCheck,
  },
  {
    to: '/pindai/muat',
    label: 'Muat',
    hint: 'Catat pengeluaran helm finish good dengan multi scan',
    icon: Truck,
  },
  { to: '/data-helm', label: 'Data helm', hint: 'Daftar helm, filter, dan log pemindaian', icon: Boxes },
  { to: '/master', label: 'Master data', hint: 'Kelola warna dan varian helm', icon: ListTree },
  {
    to: '/device',
    label: 'Daftar device',
    hint: 'Status gerbang UHF, tag unik, dan statistik pembacaan',
    icon: Radio,
  },
]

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

function AppShell() {
  const [session] = useState(readSession)

  if (!session) {
    return <Navigate to="/" replace />
  }

  return (
    <RfidProvider>
      <ShellLayout session={session} />
    </RfidProvider>
  )
}

function ShellLayout({ session }) {
  const navigate = useNavigate()
  const location = useLocation()
  // Elemen route ditangkap per render agar konten yang keluar tetap
  // memakai elemen lama saat transisi AnimatePresence berjalan.
  const outlet = useOutlet()
  const { snapshot, error, busy, live, updatedAt, retry } = useRfid()
  const [navOpen, setNavOpen] = useState(false)
  const [navCollapsed, setNavCollapsed] = useState(readNavCollapsed)
  const [compactViewport, setCompactViewport] = useState(
    () => window.matchMedia('(max-width: 960px)').matches,
  )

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

  const activeItem =
    NAV_ITEMS.find((item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)) ??
    NAV_ITEMS[0]
  const updatedLabel = updatedAt ? clockFormatter.format(updatedAt) : null
  const devicePage = location.pathname === '/device'
  const scanPage = location.pathname.startsWith('/pindai/')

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
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) => `nav__item${isActive ? ' nav__item--active' : ''}`}
              title={navCollapsed ? label : undefined}
              onClick={() => setNavOpen(false)}
            >
              <Icon className="icon" aria-hidden="true" />
              <span className="nav__item-label">{label}</span>
            </NavLink>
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
            <h1 className="shell__title">{activeItem.label}</h1>
            <p className="shell__subtitle">{activeItem.hint}</p>
          </div>

          {/* Status live selalu tampil agar operator tahu datanya mengalir;
              detail perangkat hanya di Daftar device dan halaman pemindaian. */}
          <div className="shell__status">
            {devicePage && updatedLabel ? (
              <span className="monitor-status__meta">Diperbarui {updatedLabel}</span>
            ) : null}

            <span
              className={`status-pill status-pill--${live ? 'online' : 'warn'}`}
              title={
                live
                  ? 'Data realtime lewat SSE'
                  : 'SSE terputus, snapshot diambil berkala lewat HTTP'
              }
            >
              {live ? (
                <Wifi className="icon" aria-hidden="true" />
              ) : (
                <WifiOff className="icon" aria-hidden="true" />
              )}
              {live ? 'Live' : 'Polling'}
            </span>

            {devicePage || scanPage ? (
              <span className={`status-pill status-pill--${snapshot.online ? 'online' : 'warn'}`}>
                <Radio className="icon" aria-hidden="true" />
                Gerbang UHF
                <span className="status-pill__meta">{snapshot.online ? 'online' : 'offline'}</span>
              </span>
            ) : null}

            {devicePage ? (
              <span
                className={`status-pill status-pill--${snapshot.brokerConnected ? 'online' : 'warn'}`}
              >
                <Cable className="icon" aria-hidden="true" />
                Broker MQTT
              </span>
            ) : null}
          </div>
        </header>

        <main className="shell__content">
          <AnimatePresence initial={false}>
            {error ? (
              <motion.p className="alert" role="alert" key="error" {...riseIn}>
                <CircleAlert className="icon icon--sm" aria-hidden="true" />
                <span>{error}</span>
                <button
                  type="button"
                  className="button button--ghost button--small alert__action"
                  onClick={retry}
                  disabled={busy}
                >
                  <RefreshCw className="icon icon--sm" aria-hidden="true" />
                  Coba lagi
                </button>
              </motion.p>
            ) : null}
          </AnimatePresence>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={location.pathname} className="tab-pane" {...tabTransition}>
              {outlet}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}

export default AppShell
