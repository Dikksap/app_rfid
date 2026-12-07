import { ListChecks } from 'lucide-react'
import { motion } from 'motion/react'
import { formatTime, RESULT_BADGE, RESULT_LABELS } from '../lib/helm.js'
import { rowItem } from '../lib/motion.js'
import EmptyState from './ui/EmptyState.jsx'

// Riwayat hasil pencatatan pada sesi berjalan (maksimal 50 baris dari backend).
function ScanSessionTable({ scans }) {
  return (
    <section className="panel">
      <h2 className="panel__title">Hasil sesi ini</h2>
      <p className="panel__hint">Tag yang sudah diproses sejak tombol pindai ditekan.</p>

      <div className="table-wrap table-wrap--scroll">
        <table className="table">
          <thead>
            <tr>
              <th>No</th>
              <th>EPC</th>
              <th>Hasil</th>
              <th>Keterangan</th>
              <th>Waktu</th>
            </tr>
          </thead>
          <tbody>
            {scans.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  <EmptyState
                    compact
                    icon={ListChecks}
                    title="Sesi belum berjalan"
                    hint="Setiap tag yang terbaca akan tercatat di sini."
                  />
                </td>
              </tr>
            ) : (
              scans.map((item, index) => (
                <motion.tr key={`${item.epc}-${item.time}`} {...rowItem}>
                  <td>{index + 1}</td>
                  <td className="table__mono">{item.epc}</td>
                  <td>
                    <span className={RESULT_BADGE[item.hasil]}>{RESULT_LABELS[item.hasil]}</span>
                  </td>
                  <td>{item.keterangan}</td>
                  <td>{formatTime(item.time)}</td>
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default ScanSessionTable
