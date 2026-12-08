import { useState } from 'react'
import { CircleAlert, Loader2, PackageCheck, ScanLine, Square, Truck, Zap } from 'lucide-react'
import HelmRegisterForm from '../components/HelmRegisterForm.jsx'
import ScanResultCard from '../components/ScanResultCard.jsx'
import ScanSessionTable from '../components/ScanSessionTable.jsx'
import { useRfid } from '../components/rfidContext.js'
import { readSession } from '../lib/session.js'

// Satu halaman per mode pencatatan: registrasi memakai single scan,
// finish good dan muat memakai multi scan.
const MODE_PAGES = {
  registrasi: {
    label: 'Registrasi',
    icon: ScanLine,
    hint: 'Satu klik memindai satu tag baru. Form warna dan varian terbuka setelah EPC terbaca.',
    // Label dan ikon disamakan dengan tombol "Single scan" di halaman Daftar device.
    scanLabel: 'Single scan',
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
  const [session] = useState(readSession)
  const page = MODE_PAGES[mode]
  const multi = mode !== 'registrasi'
  // Sesi dianggap aktif hanya milik operator ini; sesi operator lain tetap
  // memakai tombol mulai agar satu klik bisa mengambil alih gerbang.
  const active =
    snapshot.sessionActive &&
    snapshot.recordMode === mode &&
    (multi ? snapshot.scanMode === 'multi' : snapshot.singlePending)
  // Gerbang hanya satu: beri tahu operator bila sesi dipegang browser lain.
  const ownedByOther =
    snapshot.sessionOwner !== null &&
    snapshot.sessionOwner.id !== session?.user?.id &&
    (snapshot.scanMode !== 'idle' || snapshot.singlePending)
  const Icon = page.icon
  const ScanIcon = multi ? (active ? Square : ScanLine) : Zap

  function handleScan() {
    if (multi && active) {
      scan(mode, 'idle')
      return
    }

    scan(mode, multi ? 'multi' : 'single')
  }

  // Mode single memakai tombol yang sama dengan "Single scan" di Daftar device;
  // mode multi tetap memakai tombol besar karena dipakai berulang.
  const scanButton = (
    <button
      type="button"
      className={multi ? `scan-button${active ? ' scan-button--active' : ''}` : 'button button--primary'}
      onClick={handleScan}
      disabled={busy}
    >
      {busy ? (
        <Loader2 className="icon spinner" aria-hidden="true" />
      ) : (
        <ScanIcon className="icon" aria-hidden="true" />
      )}
      {multi && active ? page.stopLabel : page.scanLabel}
    </button>
  )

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

        {multi ? scanButton : <div className="button-row">{scanButton}</div>}

        <p className="scan-hero__status" aria-live="polite">
          {active ? page.activeStatus : page.idleStatus}
        </p>

        {ownedByOther ? (
          <p className="alert alert--warning">
            <CircleAlert className="icon icon--sm" aria-hidden="true" />
            <span>
              Gerbang sedang dipakai {snapshot.sessionOwner.nama || 'operator lain'}. Tekan tombol
              pindai untuk mengambil alih sesi.
            </span>
          </p>
        ) : null}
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
