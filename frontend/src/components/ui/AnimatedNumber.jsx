import { useEffect, useRef, useState } from 'react'
import { animate, useReducedMotion } from 'motion/react'
import { DURATION_NUMBER, EASE_ENTER } from '../../lib/motion.js'

// Angka KPI dihitung naik dari nilai sebelumnya agar perubahan data terbaca jelas.
function AnimatedNumber({ value, fallback = '-' }) {
  const reduce = useReducedMotion()
  const numeric = typeof value === 'number' && Number.isFinite(value)
  const current = useRef(numeric ? value : 0)
  const [display, setDisplay] = useState(numeric ? value : null)

  useEffect(() => {
    if (!numeric || reduce) {
      current.current = numeric ? value : 0
      return undefined
    }

    const controls = animate(current.current, value, {
      duration: DURATION_NUMBER,
      ease: EASE_ENTER,
      onUpdate: (latest) => {
        current.current = latest
        setDisplay(Math.round(latest))
      },
    })

    return () => controls.stop()
  }, [numeric, reduce, value])

  if (!numeric) {
    return value ?? fallback
  }

  if (reduce) {
    return value.toLocaleString('id-ID')
  }

  return (display ?? value).toLocaleString('id-ID')
}

export default AnimatedNumber
