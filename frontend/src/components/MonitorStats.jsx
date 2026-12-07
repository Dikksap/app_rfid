function Stat({ label, value }) {
  return (
    <div className="stat">
      <span className="stat__label">{label}</span>
      <span className="stat__value">{value}</span>
    </div>
  )
}

function modeLabel(snapshot) {
  if (snapshot.singlePending) {
    return 'Menunggu single scan'
  }

  if (snapshot.deviceScanMode === 'multi') {
    return 'Multi scan'
  }

  return 'Idle'
}

function MonitorStats({ snapshot, busy, onControl, onReset }) {
  const online = snapshot.online
  const commandInfo = snapshot.lastCommandResult
    ? `${snapshot.lastCommandResult} (#${snapshot.commandSeq})`
    : '-'

  return (
    <>
      <div className="monitor-status">
        <span className={`badge badge--dot badge--${online ? 'online' : 'warn'}`}>
          {online ? 'Online' : 'Offline'}
        </span>
        <span className="monitor-status__meta">Mode perangkat: {modeLabel(snapshot)}</span>
        <span className="monitor-status__meta">
          Broker MQTT: {snapshot.brokerConnected ? `terhubung (${snapshot.brokerPort})` : 'terputus'}
        </span>
      </div>

      <div className="stats">
        <Stat label="Total paket" value={snapshot.totalPackets} />
        <Stat label="Total RFID read" value={snapshot.totalReads} />
        <Stat label="Tag unik" value={snapshot.uniqueTagCount} />
        <Stat label="EPC duplikat" value={snapshot.duplicateReads} />
        <Stat label="IP ESP32" value={snapshot.ip || '-'} />
      </div>

      <div className="monitor-actions">
        <button
          type="button"
          className="button button--primary"
          onClick={() => onControl('single')}
          disabled={busy || snapshot.scanMode === 'multi'}
        >
          Single scan
        </button>
        <button
          type="button"
          className="button button--primary"
          onClick={() => onControl('multi')}
          disabled={busy}
        >
          Mulai multi scan
        </button>
        <button
          type="button"
          className="button button--danger"
          onClick={() => onControl('idle')}
          disabled={busy}
        >
          Stop
        </button>
        <button type="button" className="button button--ghost" onClick={onReset} disabled={busy}>
          Reset statistik
        </button>
      </div>

      <p className="panel__hint monitor-command">{commandInfo}</p>
    </>
  )
}

export default MonitorStats
