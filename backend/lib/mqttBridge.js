import mqtt from 'mqtt'
import { processScan } from './helmService.js'
import {
  getCommandState,
  getDeviceId,
  handleStatus,
  handleTelemetry,
  setBrokerStatus,
} from './rfidStore.js'

const MQTT_URL = process.env.MQTT_URL ?? 'mqtt://127.0.0.1:1883'
const TOPIC_BASE = process.env.MQTT_TOPIC_BASE ?? 'rsv/rfid'

let client = null

// Broker (service mqtt) meneruskan data perangkat; backend hanya
// menjadi klien yang berlangganan telemetry/status dan mengirim perintah.
export function startMqttBridge() {
  if (client) {
    return client
  }

  client = mqtt.connect(MQTT_URL, {
    clientId: 'rsv-server-bridge',
    clean: true,
    keepalive: 30,
    reconnectPeriod: 2000,
  })

  client.on('connect', () => {
    console.log('[MQTT] Bridge terhubung ke', MQTT_URL)

    setBrokerStatus(true)

    client.subscribe([`${TOPIC_BASE}/+/telemetry`, `${TOPIC_BASE}/+/status`], { qos: 1 }, (error) => {
      if (error) {
        console.error('[MQTT] Gagal subscribe:', error.message)

        return
      }

      console.log('[MQTT] Berlangganan telemetry dan status')
    })
  })

  client.on('message', (topic, buffer) => {
    const segments = topic.split('/')

    const kind = segments.pop()
    const device = segments.pop()

    if (!device || !kind) {
      return
    }

    const text = buffer.toString('utf8')

    if (kind === 'telemetry') {
      const read = handleTelemetry(device, text)

      if (read) {
        processScan(read).catch((error) => {
          console.error('[HELM] Gagal memproses scan:', error.message)
        })
      }
    } else if (kind === 'status') {
      handleStatus(device, text)
    }
  })

  client.on('close', () => {
    setBrokerStatus(false)
  })

  client.on('offline', () => {
    console.warn('[MQTT] Bridge offline')
    setBrokerStatus(false)
  })

  client.on('error', (error) => {
    console.error('[MQTT] Bridge error:', error.message)
  })

  return client
}

export function publishCommand() {
  const device = getDeviceId()

  if (!client || !client.connected) {
    console.warn('[MQTT] Bridge belum siap, perintah belum terkirim')

    return false
  }

  if (!device) {
    console.warn('[MQTT] Belum ada perangkat, perintah belum terkirim')

    return false
  }

  const topic = `${TOPIC_BASE}/${device}/cmd`
  const command = getCommandState()

  const payload = JSON.stringify({
    mode: command.mode,
    single: command.single,
    seq: command.seq,
  })

  // Retained: perangkat yang baru tersambung langsung menerima mode
  // terakhir; seq membuatnya idempoten.
  client.publish(topic, payload, { qos: 1, retain: true })

  console.log('[MQTT] Perintah terkirim:', topic, payload)

  return true
}

export function stopMqttBridge() {
  if (!client) {
    return
  }

  client.end(true)
  client = null

  setBrokerStatus(false)
}
