import { formatTime } from '../lib/helm.js'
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
        <p className="epc">{snapshot.rfid || 'Belum ada tag RFID'}</p>

        <dl className="info-list">
          <InfoRow label="RSSI" value={snapshot.rssi} />
          <InfoRow label="PC" value={snapshot.pc} />
          <InfoRow label="Waktu" value={formatTime(snapshot.rfidLastSeen)} />
        </dl>
      </section>

      <section className="panel">
        <h2 className="panel__title">Informasi ESP32</h2>

        <dl className="info-list">
          <InfoRow label="Device" value={snapshot.device} />
          <InfoRow label="Device ID" value={snapshot.deviceId} />
          <InfoRow
            label="Broker MQTT"
            value={snapshot.brokerConnected ? `Connected (${snapshot.brokerPort})` : 'Disconnected'}
          />
          <InfoRow label="Counter" value={snapshot.counter} />
          <InfoRow label="Status WiFi" value={snapshot.online ? 'Connected' : 'Disconnected'} />
          <InfoRow label="Terakhir terhubung" value={formatTime(snapshot.lastSeen)} />
        </dl>
      </section>

      <MonitorTables tags={snapshot.tags} activities={snapshot.activities} />
    </>
  )
}

export default DevicePanels
