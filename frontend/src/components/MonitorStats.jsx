import { Play, RotateCcw, Square, Zap } from 'lucide-react'
import { motion } from 'motion/react'
import AnimatedNumber from './ui/AnimatedNumber.jsx'
import { staggerContainer, staggerItem } from '../lib/motion.js'

function Stat({ label, value, mono = false }) {
  return (
    <motion.div variants={staggerItem} className="stat">
      <span className="stat__label">{label}</span>
      <span className={`stat__value${mono ? ' stat__value--mono' : ''}`}>
        <AnimatedNumber value={value} />
      </span>
    </motion.div>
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

      <motion.div className="stats" variants={staggerContainer} initial="initial" animate="animate">
        <Stat label="Total paket" value={snapshot.totalPackets} />
        <Stat label="Total RFID read" value={snapshot.totalReads} />
        <Stat label="Tag unik" value={snapshot.uniqueTagCount} />
        <Stat label="EPC duplikat" value={snapshot.duplicateReads} />
        <Stat label="IP ESP32" value={snapshot.ip || '-'} mono />
      </motion.div>

      <div className="monitor-actions">
        <button
          type="button"
          className="button button--primary"
          onClick={() => onControl('single')}
          disabled={busy || snapshot.scanMode === 'multi'}
        >
          <Zap className="icon" aria-hidden="true" />
          Single scan
        </button>
        <button type="button" className="button button--primary" onClick={() => onControl('multi')} disabled={busy}>
          <Play className="icon" aria-hidden="true" />
          Mulai multi scan
        </button>
        <button type="button" className="button button--danger" onClick={() => onControl('idle')} disabled={busy}>
          <Square className="icon" aria-hidden="true" />
          Stop
        </button>
        <button type="button" className="button button--ghost" onClick={onReset} disabled={busy}>
          <RotateCcw className="icon" aria-hidden="true" />
          Reset statistik
        </button>
      </div>

      <p className="panel__hint monitor-command">{commandInfo}</p>
    </>
  )
}

export default MonitorStats
