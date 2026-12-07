import { Loader2, PackageCheck, ScanLine, Square, Truck } from 'lucide-react'
import HelmRegisterForm from '../components/HelmRegisterForm.jsx'
import ScanResultCard from '../components/ScanResultCard.jsx'
import ScanSessionTable from '../components/ScanSessionTable.jsx'
import { useRfid } from '../components/rfidContext.js'

// Satu halaman per mode pencatatan: registrasi memakai single scan,
// finish good dan muat memakai multi scan.
const MODE_PAGES = {
  registrasi: {
    label: 'Registrasi',
    icon: ScanLine,
    hint: 'Satu klik memindai satu tag baru. Form warna dan varian terbuka setelah EPC terbaca.',
    scanLabel: 'Pindai tag',
    idleStatus: 'Tekan tombol untuk memindai satu tag.',
    activeStatus: 'Menunggu tag dari gerbang UHF…',
  },
  finish_good: {
    label: 'Finish good',
    icon: PackageCheck,
    hint: 'Multi scan: tag terdaftar otomatis dicatat sebagai finish good.',
    scanLabel: 'Mulai pindai',
    stopLabel: 'Hentikan pindai',
    idleStatus: 'Tekan tombol untuk mulai memindai.',
    activeStatus: 'Pemindaian berjalan. Dekatkan box ke gerbang UHF.',
  },
  muat: {
    label: 'Muat',
    icon: Truck,
    hint: 'Multi scan: helm finish good otomatis dicatat sebagai keluar.',
    scanLabel: 'Mulai pindai',
    stopLabel: 'Hentikan pindai',
    idleStatus: 'Tekan tombol untuk mulai memindai.',
    activeStatus: 'Pemindaian berjalan. Dekatkan box ke gerbang UHF.',
  },
}

function ScanPage({ mode }) {
  const { snapshot, busy, scan } = useRfid()
  const page = MODE_PAGES[mode]
  const multi = mode !== 'registrasi'
  const active =
    snapshot.recordMode === mode && (multi ? snapshot.scanMode === 'multi' : snapshot.singlePending)
  const Icon = page.icon

  function handleScan() {
    if (multi && active) {
      scan(mode, 'idle')
      return
    }

    scan(mode, multi ? 'multi' : 'single')
  }

  return (
    <>
      <section className="panel scan-hero">
        <div className="scan-hero__head">
          <span className="scan-hero__icon" aria-hidden="true">
            <Icon className="icon icon--lg" />
          </span>
          <div>
            <h2 className="panel__title">{page.label}</h2>
            <p className="panel__hint">{page.hint}</p>
          </div>
        </div>

        <button
          type="button"
          className={`scan-button${active ? ' scan-button--active' : ''}`}
          onClick={handleScan}
          disabled={busy}
        >
          {busy ? (
            <Loader2 className="icon spinner" aria-hidden="true" />
          ) : multi && active ? (
            <Square className="icon" aria-hidden="true" />
          ) : (
            <ScanLine className="icon" aria-hidden="true" />
          )}
          {multi && active ? page.stopLabel : page.scanLabel}
        </button>

        <p className="scan-hero__status" aria-live="polite">
          {active ? page.activeStatus : page.idleStatus}
        </p>
      </section>

      <div className="scan-grid">
        <ScanResultCard lastScan={snapshot.lastScan} />
        {multi ? null : <HelmRegisterForm pendingEpc={snapshot.pendingEpc} />}
      </div>

      <ScanSessionTable scans={snapshot.sessionScans} />
    </>
  )
}

export default ScanPage
