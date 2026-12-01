import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import RegistrasiBarangPanel from '../components/RegistrasiBarangPanel.jsx'
import ScanBarangPanel from '../components/ScanBarangPanel.jsx'
import { clearSession, readSession } from '../lib/session.js'

const TABS = [
  { id: 'scan', label: 'Scan barang' },
  { id: 'registrasi', label: 'Registrasi barang' },
]

function DashboardPage() {
  const navigate = useNavigate()
  const [session] = useState(readSession)
  const [tab, setTab] = useState('scan')

  if (!session) {
    return <Navigate to="/" replace />
  }

  function handleLogout() {
    clearSession()
    navigate('/', { replace: true })
  }

  return (
    <main className="app">
      <header className="topbar">
        <div>
          <p className="eyebrow">INVENTARIS</p>
          <h1 className="app__title">Scan &amp; registrasi barang</h1>
        </div>

        <div className="topbar__user">
          <span>{session.user.nama}</span>
          <button type="button" className="button button--ghost button--small" onClick={handleLogout}>
            Keluar
          </button>
        </div>
      </header>

      <div className="tabs">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`tabs__button${tab === item.id ? ' tabs__button--active' : ''}`}
            aria-pressed={tab === item.id}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <section className="panel">
        {tab === 'scan' ? <ScanBarangPanel /> : <RegistrasiBarangPanel />}
      </section>
    </main>
  )
}

export default DashboardPage
