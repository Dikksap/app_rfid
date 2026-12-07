import { PackageCheck, ScanLine, Truck } from 'lucide-react'
import { formatTime, MODE_LABELS, RESULT_BADGE, RESULT_LABELS, STATUS_LABELS } from '../lib/helm.js'

const MODE_HINTS = {
  registrasi: 'Pindai stiker tag baru pada box, lalu lengkapi warna dan varian.',
  finish_good: 'Dekatkan box helm yang lolos QC. Tag terdaftar dicatat sebagai finish good.',
  muat: 'Dekatkan box saat pemuatan. Helm finish good dicatat sebagai keluar.',
}

const MODE_SHORT = {
  registrasi: 'Daftarkan tag baru',
  finish_good: 'Catat lolos QC',
  muat: 'Catat pengeluaran',
}

const MODE_ICONS = {
  registrasi: ScanLine,
  finish_good: PackageCheck,
  muat: Truck,
}

function RecordModePanel({ mode, lastScan, busy, onChangeMode }) {
  const helm = lastScan?.helm

  return (
    <section className="panel">
      <h2 className="panel__title">Mode pencatatan</h2>
      <p className="panel__hint">
        {mode ? MODE_HINTS[mode] : 'Pilih mode sebelum memindai. Tag yang terbaca tanpa mode tidak diproses.'}
      </p>

      <div className="mode-grid">
        {Object.entries(MODE_LABELS).map(([value, label]) => {
          const Icon = MODE_ICONS[value]
          const active = mode === value

          return (
            <button
              key={value}
              type="button"
              className="mode-card"
              aria-pressed={active}
              disabled={busy}
              onClick={() => onChangeMode(active ? null : value)}
            >
              <span className="mode-card__icon" aria-hidden="true">
                <Icon className="icon" />
              </span>
              <span>
                <span className="mode-card__title">{label}</span>
                <span className="mode-card__hint">{MODE_SHORT[value]}</span>
              </span>
            </button>
          )
        })}
      </div>

      <div className="scan-result" aria-live="polite">
        {lastScan ? (
          <div className="scan-card">
            <div className="monitor-status">
              <span className={RESULT_BADGE[lastScan.hasil]}>{RESULT_LABELS[lastScan.hasil]}</span>
              <span className="monitor-status__meta">{lastScan.keterangan}</span>
            </div>
            <p className="epc">{lastScan.epc}</p>
            <dl className="info-list">
              <div className="info-row">
                <dt>Warna / varian</dt>
                <dd>{helm ? `${helm.warna} / ${helm.varian}` : '-'}</dd>
              </div>
              <div className="info-row">
                <dt>Status helm</dt>
                <dd>{helm ? STATUS_LABELS[helm.status] : '-'}</dd>
              </div>
              <div className="info-row">
                <dt>Waktu pindai</dt>
                <dd>{formatTime(lastScan.time)}</dd>
              </div>
            </dl>
          </div>
        ) : (
          <p className="panel__hint">Belum ada pemindaian pada mode ini.</p>
        )}
      </div>
    </section>
  )
}

export default RecordModePanel
