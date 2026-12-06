import { useEffect, useState } from 'react'
import {
  deleteHelm,
  fetchHelm,
  fetchScanLog,
  fetchSummary,
  formatTime,
  MODE_LABELS,
  STATUS_LABELS,
} from '../lib/helm.js'

const RESULT_BADGE = {
  diterima: 'badge badge--ok',
  diabaikan: 'badge',
  ditolak: 'badge badge--danger',
}

function Stat({ label, value }) {
  return (
    <div className="stat">
      <span className="stat__label">{label}</span>
      <span className="stat__value">{value ?? '-'}</span>
    </div>
  )
}

function loadAll(status, query) {
  return Promise.all([fetchSummary(), fetchHelm({ status, q: query.trim() }), fetchScanLog(50)])
}

// refreshKey berubah setiap ada hasil scan baru sehingga data dimuat ulang.
function HelmDataTab({ refreshKey }) {
  const [summary, setSummary] = useState(null)
  const [rows, setRows] = useState([])
  const [logs, setLogs] = useState([])
  const [status, setStatus] = useState('')
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let active = true

    loadAll(status, query)
      .then(([summaryData, helmRows, logRows]) => {
        if (active) {
          setSummary(summaryData)
          setRows(helmRows)
          setLogs(logRows)
          setError('')
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message)
        }
      })

    return () => {
      active = false
    }
  }, [status, query, refreshKey, reloadCount])

  async function handleDelete(helm) {
    if (!window.confirm(`Hapus registrasi helm ${helm.epc}?`)) {
      return
    }

    try {
      await deleteHelm(helm.id)
      setReloadCount((count) => count + 1)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <>
      <section className="panel">
        <h2 className="panel__title">Ringkasan produksi</h2>
        <div className="stats">
          <Stat label="Total helm" value={summary?.total} />
          <Stat label="Terdaftar" value={summary?.terdaftar} />
          <Stat label="Finish good (stok)" value={summary?.finish_good} />
          <Stat label="Keluar" value={summary?.keluar} />
          <Stat label="Finish good hari ini" value={summary?.finishGoodHariIni} />
          <Stat label="Keluar hari ini" value={summary?.keluarHariIni} />
        </div>
      </section>

      <section className="panel">
        <h2 className="panel__title">Data helm</h2>

        <div className="filters">
          <select
            className="field__input"
            aria-label="Filter status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">Semua status</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <input
            className="field__input"
            type="search"
            aria-label="Cari EPC"
            placeholder="Cari EPC"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        {error ? (
          <p className="error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>No</th>
                <th>EPC</th>
                <th>Warna</th>
                <th>Varian</th>
                <th>Status</th>
                <th>Finish good</th>
                <th>Keluar</th>
                <th aria-label="Aksi" />
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td className="table__empty" colSpan={8}>
                    Belum ada data helm
                  </td>
                </tr>
              ) : (
                rows.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>
                    <td className="table__mono">{item.epc}</td>
                    <td>{item.warna?.nama}</td>
                    <td>{item.varian?.nama}</td>
                    <td>{STATUS_LABELS[item.status]}</td>
                    <td>{formatTime(item.finishGoodAt)}</td>
                    <td>{formatTime(item.keluarAt)}</td>
                    <td>
                      {item.status === 'terdaftar' ? (
                        <button
                          type="button"
                          className="button button--ghost button--small"
                          onClick={() => handleDelete(item)}
                        >
                          Hapus
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <h2 className="panel__title">Log pemindaian</h2>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Waktu</th>
                <th>Mode</th>
                <th>EPC</th>
                <th>Hasil</th>
                <th>Keterangan</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td className="table__empty" colSpan={5}>
                    Belum ada pemindaian
                  </td>
                </tr>
              ) : (
                logs.map((item) => (
                  <tr key={item.id}>
                    <td>{formatTime(item.createdAt)}</td>
                    <td>{MODE_LABELS[item.mode]}</td>
                    <td className="table__mono">{item.epc}</td>
                    <td>
                      <span className={RESULT_BADGE[item.hasil]}>{item.hasil}</span>
                    </td>
                    <td>{item.keterangan}</td>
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

export default HelmDataTab
