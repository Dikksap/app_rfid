import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import {
  Boxes,
  ChartColumn,
  CircleAlert,
  ClipboardList,
  PackageCheck,
  Radio,
  ScanLine,
  SlidersHorizontal,
  Truck,
  Warehouse,
  Wifi,
} from 'lucide-react'
import {
  fetchScanLog,
  fetchSummary,
  fetchTrend,
  formatTime,
  MODE_LABELS,
  RESULT_BADGE,
  RESULT_LABELS,
} from '../lib/helm.js'
import EmptyState from './ui/EmptyState.jsx'
import AnimatedNumber from './ui/AnimatedNumber.jsx'
import { riseIn, rowItem, staggerContainer, staggerItem } from '../lib/motion.js'
import TrendChart from './TrendChart.jsx'

const RANGES = [7, 30]

const KPI = [
  { key: 'finishGoodHariIni', label: 'Finish good hari ini', icon: PackageCheck, tone: 'primary' },
  { key: 'keluarHariIni', label: 'Keluar hari ini', icon: Truck, tone: 'tertiary' },
  { key: 'finish_good', label: 'Stok finish good', icon: Warehouse, tone: 'secondary', hint: 'Siap dimuat' },
  { key: 'terdaftar', label: 'Terdaftar', icon: ClipboardList, hint: 'Menunggu QC' },
  { key: 'total', label: 'Total helm', icon: Boxes },
]

function Kpi({ label, value, hint, icon: Icon, tone = '' }) {
  return (
    <motion.div variants={staggerItem} className={`stat${tone ? ` stat--${tone}` : ''}`}>
      <div className="stat__head">
        <span className="stat__icon" aria-hidden="true">
          <Icon className="icon" />
        </span>
        <span className="stat__label">{label}</span>
      </div>
      <span className="stat__value">
        <AnimatedNumber value={value} />
      </span>
      {hint ? <span className="stat__hint">{hint}</span> : null}
    </motion.div>
  )
}

function InfoRow({ icon: Icon, label, children }) {
  return (
    <div className="info-row">
      <dt>
        <Icon className="icon icon--sm" aria-hidden="true" />
        {label}
      </dt>
      <dd>{children}</dd>
    </div>
  )
}

// refreshKey berubah setiap ada hasil scan baru sehingga data dimuat ulang.
function OverviewTab({ snapshot, refreshKey, onOpenData }) {
  const [summary, setSummary] = useState(null)
  const [logs, setLogs] = useState([])
  const [trend, setTrend] = useState(null)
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
  const loading = summary === null

  return (
    <>
      {error ? (
        <p className="alert" role="alert">
          <CircleAlert className="icon icon--sm" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}

      {loading ? (
        <div className="stats stats--kpi" aria-hidden="true">
          {KPI.map((item) => (
            <div key={item.key} className="stat">
              <span className="skeleton skeleton--line" />
              <span className="skeleton skeleton--value" />
            </div>
          ))}
        </div>
      ) : (
        <motion.div className="stats stats--kpi" variants={staggerContainer} initial="initial" animate="animate">
          {KPI.map((item) => (
            <Kpi
              key={item.key}
              label={item.label}
              value={summary?.[item.key]}
              hint={item.hint}
              icon={item.icon}
              tone={item.tone}
            />
          ))}
        </motion.div>
      )}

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

          {trend && trend.length === 0 ? (
            <EmptyState
              compact
              icon={ChartColumn}
              title="Belum ada data tren"
              hint="Grafik terisi setelah ada helm yang lolos QC atau dimuat."
            />
          ) : (
            <TrendChart items={trend ?? []} />
          )}
        </section>

        <section className="panel">
          <h2 className="panel__title">Status live</h2>

          <dl className="info-list">
            <InfoRow icon={Radio} label="Gerbang UHF">
              <span className={`badge badge--dot badge--${snapshot.online ? 'online' : 'warn'}`}>
                {snapshot.online ? 'Online' : 'Offline'}
              </span>
            </InfoRow>
            <InfoRow icon={Wifi} label="Broker MQTT">
              {snapshot.brokerConnected ? `Terhubung (${snapshot.brokerPort})` : 'Terputus'}
            </InfoRow>
            <InfoRow icon={SlidersHorizontal} label="Mode pencatatan">
              {snapshot.deviceRecordMode
                ? MODE_LABELS[snapshot.deviceRecordMode]
                : 'Belum dipilih'}
            </InfoRow>
          </dl>

          <h3 className="panel__subtitle">Pemindaian terakhir</h3>
          {lastScan ? (
            <motion.div key={lastScan.time} className="scan-card" {...riseIn}>
              <span className={RESULT_BADGE[lastScan.hasil]}>{RESULT_LABELS[lastScan.hasil]}</span>
              <p className="epc">{lastScan.epc}</p>
              <span className="monitor-status__meta">{formatTime(lastScan.time)}</span>
            </motion.div>
          ) : (
            <p className="panel__hint">Belum ada pemindaian sejak backend dinyalakan.</p>
          )}
        </section>
      </div>

      <section className="panel">
        <div className="panel__header">
          <h2 className="panel__title">Aktivitas terbaru</h2>
          <button type="button" className="button button--ghost button--small" onClick={onOpenData}>
            <Boxes className="icon icon--sm" aria-hidden="true" />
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
                  <td colSpan={5}>
                    <EmptyState
                      compact
                      icon={ScanLine}
                      title="Belum ada pemindaian"
                      hint="Aktivitas muncul otomatis setelah tag terbaca di gerbang UHF."
                      action={
                        <button type="button" className="button button--ghost button--small" onClick={onOpenData}>
                          Buka Data helm
                        </button>
                      }
                    />
                  </td>
                </tr>
              ) : (
                logs.map((item) => (
                  <motion.tr key={item.id} {...rowItem}>
                    <td className="table__mono">{formatTime(item.createdAt)}</td>
                    <td>{MODE_LABELS[item.mode]}</td>
                    <td className="table__mono">{item.epc}</td>
                    <td>
                      <span className={RESULT_BADGE[item.hasil]}>{RESULT_LABELS[item.hasil]}</span>
                    </td>
                    <td>{item.keterangan}</td>
                  </motion.tr>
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
