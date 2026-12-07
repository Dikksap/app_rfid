import { ScanLine } from 'lucide-react'
import { motion } from 'motion/react'
import { formatTime, RESULT_BADGE, RESULT_LABELS, STATUS_LABELS } from '../lib/helm.js'
import { riseIn } from '../lib/motion.js'
import EmptyState from './ui/EmptyState.jsx'

function InfoRow({ label, value }) {
  return (
    <div className="info-row">
      <dt>{label}</dt>
      <dd>{value || '-'}</dd>
    </div>
  )
}

// Hasil pencatatan untuk operator: EPC, warna/varian, status, dan waktu.
function ScanResultCard({ lastScan }) {
  const helm = lastScan?.helm

  return (
    <section className="panel">
      <h2 className="panel__title">Hasil pemindaian</h2>
      <p className="panel__hint">Hasil terakhir yang diproses dari gerbang UHF.</p>

      {lastScan ? (
        <motion.div key={lastScan.time} className="scan-card" {...riseIn}>
          <div className="monitor-status">
            <span className={RESULT_BADGE[lastScan.hasil]}>{RESULT_LABELS[lastScan.hasil]}</span>
            <span className="monitor-status__meta">{lastScan.keterangan}</span>
          </div>

          <p className="epc">{lastScan.epc}</p>

          <dl className="info-list">
            <InfoRow label="Warna / varian" value={helm ? `${helm.warna} / ${helm.varian}` : ''} />
            <InfoRow label="Status helm" value={helm ? STATUS_LABELS[helm.status] : ''} />
            <InfoRow label="Waktu pindai" value={formatTime(lastScan.time)} />
          </dl>
        </motion.div>
      ) : (
        <EmptyState
          compact
          icon={ScanLine}
          title="Belum ada pemindaian"
          hint="Tekan tombol pindai di atas, hasilnya muncul di sini."
        />
      )}
    </section>
  )
}

export default ScanResultCard
