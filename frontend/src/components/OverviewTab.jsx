import { useEffect, useState } from 'react'
import {
  fetchScanLog,
  fetchSummary,
  fetchTrend,
  formatTime,
  MODE_LABELS,
  RESULT_BADGE,
  RESULT_LABELS,
} from '../lib/helm.js'
import TrendChart from './TrendChart.jsx'

const RANGES = [7, 30]

function Kpi({ label, value, hint }) {
  return (
    <div className="stat">
      <span className="stat__label">{label}</span>
      <span className="stat__value">{value ?? '-'}</span>
      {hint ? <span className="stat__hint">{hint}</span> : null}
    </div>
  )
}

function InfoRow({ label, children }) {
  return (
    <div className="info-row">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}

// refreshKey berubah setiap ada hasil scan baru sehingga data dimuat ulang.
function OverviewTab({ snapshot, refreshKey, onOpenData }) {
  const [summary, setSummary] = useState(null)
  const [logs, setLogs] = useState([])
  const [trend, setTrend] = useState([])
  const [hari, setHari] = useState(7)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    Promise.all([fetchSummary(), fetchScanLog(10)])
      .then(([summaryData, logRows]) => {
        if (active) {
          setSummary(summaryData)
          setLogs(logRows)
          setError('')
        }
      })
      .catch((requestError) => active && setError(requestError.message))

    return () => {
      active = false
    }
  }, [refreshKey])

  useEffect(() => {
    let active = true

    fetchTrend(hari)
      .then((data) => active && setTrend(data.items))
      .catch((requestError) => active && setError(requestError.message))

    return () => {
      active = false
    }
  }, [hari, refreshKey])

  const lastScan = snapshot.lastScan

  return (
    <>
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="stats stats--kpi">
        <Kpi label="Finish good hari ini" value={summary?.finishGoodHariIni} />
        <Kpi label="Keluar hari ini" value={summary?.keluarHariIni} />
        <Kpi label="Stok finish good" value={summary?.finish_good} hint="Siap dimuat" />
        <Kpi label="Terdaftar" value={summary?.terdaftar} hint="Menunggu QC" />
        <Kpi label="Total helm" value={summary?.total} />
      </div>

      <div className="overview-grid">
        <section className="panel">
          <div className="panel__header">
            <h2 className="panel__title">Tren harian</h2>
            <div className="tabs" role="group" aria-label="Rentang tren">
              {RANGES.map((value) => (
                <button
                  key={value}
                  type="button"
                  className={`tabs__button${hari === value ? ' tabs__button--active' : ''}`}
                  aria-pressed={hari === value}
                  onClick={() => setHari(value)}
                >
                  {value} hari
                </button>
              ))}
            </div>
          </div>

          <TrendChart items={trend} />
        </section>

        <section className="panel">
          <h2 className="panel__title">Status live</h2>

          <dl className="info-list">
            <InfoRow label="Gerbang UHF">
              <span className={`badge badge--dot badge--${snapshot.online ? 'online' : 'warn'}`}>
                {snapshot.online ? 'Online' : 'Offline'}
              </span>
            </InfoRow>
            <InfoRow label="Broker MQTT">
              {snapshot.brokerConnected ? `Terhubung (${snapshot.brokerPort})` : 'Terputus'}
            </InfoRow>
            <InfoRow label="Mode pencatatan">
              {snapshot.recordMode ? MODE_LABELS[snapshot.recordMode] : 'Belum dipilih'}
            </InfoRow>
          </dl>

          <h3 className="panel__subtitle">Pemindaian terakhir</h3>
          {lastScan ? (
            <>
              <p className="epc">{lastScan.epc}</p>
              <div className="monitor-status">
                <span className={RESULT_BADGE[lastScan.hasil]}>{RESULT_LABELS[lastScan.hasil]}</span>
                <span className="monitor-status__meta">{formatTime(lastScan.time)}</span>
              </div>
            </>
          ) : (
            <p className="panel__hint">Belum ada pemindaian sejak backend dinyalakan.</p>
          )}
        </section>
      </div>

      <section className="panel">
        <div className="panel__header">
          <h2 className="panel__title">Aktivitas terbaru</h2>
          <button type="button" className="button button--ghost button--small" onClick={onOpenData}>
            Lihat semua log
          </button>
        </div>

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
                    <td className="table__mono">{formatTime(item.createdAt)}</td>
                    <td>{MODE_LABELS[item.mode]}</td>
                    <td className="table__mono">{item.epc}</td>
                    <td>
                      <span className={RESULT_BADGE[item.hasil]}>{RESULT_LABELS[item.hasil]}</span>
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

export default OverviewTab
