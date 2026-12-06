function formatTime(value) {
  return value ? new Date(value).toLocaleString('id-ID') : '-'
}

function MonitorTables({ tags, activities }) {
  return (
    <>
      <section className="panel">
        <h2 className="panel__title">Daftar tag unik</h2>

        <div className="table-wrap">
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
                  <td className="table__empty" colSpan={5}>
                    Belum ada tag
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

        <div className="table-wrap">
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
                  <td className="table__empty" colSpan={4}>
                    Belum ada data RFID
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
