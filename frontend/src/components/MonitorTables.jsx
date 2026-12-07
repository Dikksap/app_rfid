import { ScanLine } from 'lucide-react'
import { formatTime } from '../lib/helm.js'
import EmptyState from './ui/EmptyState.jsx'

function MonitorTables({ tags, activities }) {
  return (
    <>
      <section className="panel">
        <h2 className="panel__title">Daftar tag unik</h2>

        <div className="table-wrap table-wrap--scroll">
          <table className="table">
            <thead>
              <tr>
                <th>No</th>
                <th>EPC</th>
                <th>Terbaca</th>
                <th>RSSI</th>
                <th>Terakhir</th>
              </tr>
            </thead>
            <tbody>
              {tags.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <EmptyState
                      compact
                      icon={ScanLine}
                      title="Belum ada tag"
                      hint="Tag unik muncul setelah gerbang UHF membaca EPC."
                    />
                  </td>
                </tr>
              ) : (
                tags.map((item, index) => (
                  <tr key={item.rfid}>
                    <td>{index + 1}</td>
                    <td className="table__mono">{item.rfid}</td>
                    <td>{item.count}</td>
                    <td>{item.rssi || '-'}</td>
                    <td>{formatTime(item.lastSeen)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <h2 className="panel__title">Riwayat pembacaan RFID</h2>

        <div className="table-wrap table-wrap--scroll">
          <table className="table">
            <thead>
              <tr>
                <th>No</th>
                <th>EPC</th>
                <th>RSSI</th>
                <th>Waktu</th>
              </tr>
            </thead>
            <tbody>
              {activities.length === 0 ? (
                <tr>
                  <td colSpan={4}>
                    <EmptyState
                      compact
                      icon={ScanLine}
                      title="Belum ada pembacaan"
                      hint="Riwayat terisi otomatis dari telemetri gerbang UHF."
                    />
                  </td>
                </tr>
              ) : (
                activities.map((item, index) => (
                  <tr key={`${item.rfid}-${item.time}-${index}`}>
                    <td>{index + 1}</td>
                    <td className="table__mono">{item.rfid}</td>
                    <td>{item.rssi || '-'}</td>
                    <td>{formatTime(item.time)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}

export default MonitorTables
