import { formatTime, MODE_LABELS, STATUS_LABELS } from '../lib/helm.js'

const RESULT_BADGE = {
  diterima: 'badge badge--ok',
  diabaikan: 'badge',
  ditolak: 'badge badge--danger',
}

const MODE_HINTS = {
  registrasi: 'Pindai stiker tag baru pada box, lalu lengkapi warna dan varian.',
  finish_good: 'Dekatkan box helm yang lolos QC. Tag terdaftar dicatat sebagai finish good.',
  muat: 'Dekatkan box saat pemuatan. Helm finish good dicatat sebagai keluar.',
}

function RecordModePanel({ mode, lastScan, busy, onChangeMode }) {
  const helm = lastScan?.helm

  return (
    <section className="panel">
      <h2 className="panel__title">Mode pencatatan</h2>
      <p className="panel__hint">
        {mode ? MODE_HINTS[mode] : 'Pilih mode sebelum memindai. Tag yang terbaca tanpa mode tidak diproses.'}
      </p>

      <div className="tabs">
        {Object.entries(MODE_LABELS).map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={`tabs__button${mode === value ? ' tabs__button--active' : ''}`}
            aria-pressed={mode === value}
            disabled={busy}
            onClick={() => onChangeMode(mode === value ? null : value)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="scan-result" aria-live="polite">
        {lastScan ? (
          <>
            <div className="monitor-status">
              <span className={RESULT_BADGE[lastScan.hasil]}>{lastScan.hasil.toUpperCase()}</span>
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
          </>
        ) : (
          <p className="panel__hint">Belum ada pemindaian pada mode ini.</p>
        )}
      </div>
    </section>
  )
}

export default RecordModePanel
