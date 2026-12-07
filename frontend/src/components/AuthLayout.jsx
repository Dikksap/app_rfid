import { Activity, HardHat, Radio, Wifi } from 'lucide-react'
import { motion } from 'motion/react'
import { riseIn, staggerContainer, staggerItem } from '../lib/motion.js'

const POINTS = [
  { icon: Radio, title: 'Gerbang UHF', hint: 'Tag EPC dibaca langsung dari gerbang di lini produksi.' },
  { icon: Wifi, title: 'Broker MQTT', hint: 'Telemetri perangkat ESP32 masuk tanpa jeda.' },
  { icon: Activity, title: 'Status real-time', hint: 'Mode pencatatan dan aktivitas helm diperbarui otomatis.' },
]

// Kerangka halaman auth: panel brand di kiri, kartu form di kanan.
function AuthLayout({ eyebrow, title, intro, children, footer }) {
  return (
    <div className="auth">
      <aside className="auth__aside">
        <p className="auth__brand">
          <span className="brand__mark" aria-hidden="true">
            <HardHat className="icon icon--sm" />
          </span>
          HelmTrack RFID
        </p>

        <div className="auth__pitch">
          <h2>Pencatatan helm produksi tanpa salah baca.</h2>
          <p>Kelola registrasi, finish good, dan pemuatan helm langsung dari gerbang UHF di lantai produksi.</p>
        </div>

        <motion.ul className="auth__points" variants={staggerContainer} initial="initial" animate="animate">
          {POINTS.map(({ icon: Icon, title: pointTitle, hint }) => (
            <motion.li key={pointTitle} className="auth__point" variants={staggerItem}>
              <Icon className="icon" aria-hidden="true" />
              <div className="auth__point-text">
                <strong>{pointTitle}</strong>
                <span className="auth__point-hint">{hint}</span>
              </div>
            </motion.li>
          ))}
        </motion.ul>
      </aside>

      <main className="auth__main">
        <motion.div className="auth__card" {...riseIn}>
          <section className="card">
            <p className="eyebrow">{eyebrow}</p>
            <h1>{title}</h1>
            <p className="intro">{intro}</p>
            {children}
          </section>

          {footer ? <p className="auth__foot">{footer}</p> : null}
        </motion.div>
      </main>
    </div>
  )
}

export default AuthLayout
