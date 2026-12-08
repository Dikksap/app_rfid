import { Radio } from 'lucide-react'
import { formatTime, MODE_LABELS } from '../lib/helm.js'
import EmptyState from './ui/EmptyState.jsx'
import MonitorStats from './MonitorStats.jsx'
import MonitorTables from './MonitorTables.jsx'

function InfoRow({ label, value }) {
  return (
    <div className="info-row">
      <dt>{label}</dt>
      <dd>{value || '-'}</dd>
    </div>
  )
}

function DevicePanels({ snapshot, busy, onControl, onReset }) {
  return (
    <>
      <section className="panel">
        <h2 className="panel__title">Status perangkat</h2>
        <MonitorStats snapshot={snapshot} busy={busy} onControl={onControl} onReset={onReset} />
      </section>

      <section className="panel">
        <h2 className="panel__title">RFID terakhir dibaca</h2>

        {snapshot.rfid ? (
          <>
            <p className="epc">{snapshot.rfid}</p>

            <dl className="info-list">
              <InfoRow label="RSSI" value={snapshot.rssi} />
              <InfoRow label="PC" value={snapshot.pc} />
              <InfoRow label="Waktu" value={formatTime(snapshot.rfidLastSeen)} />
            </dl>
          </>
        ) : (
          <EmptyState
            compact
            icon={Radio}
            title="Belum ada tag terbaca"
            hint="Data muncul setelah gerbang UHF mengirim telemetri ke broker."
          />
        )}
      </section>

      <section className="panel">
        <h2 className="panel__title">Informasi perangkat</h2>

        <dl className="info-list">
          <InfoRow label="Device" value={snapshot.device} />
          <InfoRow
            label="Mode pencatatan"
            value={snapshot.deviceRecordMode ? MODE_LABELS[snapshot.deviceRecordMode] : 'Belum dipilih'}
          />
          <InfoRow label="Terakhir terhubung" value={formatTime(snapshot.lastSeen)} />
        </dl>

        <details className="disclosure">
          <summary>Detail teknis ESP32</summary>

          <div className="disclosure__body">
            <dl className="info-list">
              <InfoRow label="Device ID" value={snapshot.deviceId} />
              <InfoRow
                label="Broker MQTT"
                value={snapshot.brokerConnected ? `Terhubung (${snapshot.brokerPort})` : 'Terputus'}
              />
              <InfoRow label="Counter" value={snapshot.counter} />
              <InfoRow label="Status WiFi" value={snapshot.online ? 'Terhubung' : 'Terputus'} />
            </dl>
          </div>
        </details>
      </section>

      <MonitorTables tags={snapshot.tags} activities={snapshot.activities} />
    </>
  )
}

export default DevicePanels
