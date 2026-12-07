import { motion } from 'motion/react'
import AnimatedNumber from './AnimatedNumber.jsx'
import { staggerItem } from '../../lib/motion.js'

function StatCard({ label, value, icon: Icon, tone = '' }) {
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
    </motion.div>
  )
}

export default StatCard
