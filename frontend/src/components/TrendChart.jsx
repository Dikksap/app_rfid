import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { DURATION_STATE, EASE_ENTER } from '../lib/motion.js'

const SERIES = [
  { key: 'finishGood', label: 'Finish good', color: 'var(--chart-finish-good)' },
  { key: 'keluar', label: 'Keluar', color: 'var(--chart-keluar)' },
]

const HEIGHT = 240
const PAD = { top: 12, right: 8, bottom: 28, left: 36 }
const BAR_GAP = 2
const RADIUS = 4

function niceMax(value) {
  if (value <= 4) {
    return 4
  }

  const magnitude = 10 ** Math.floor(Math.log10(value))
  const step = [1, 2, 2.5, 5, 10].find((factor) => factor * magnitude * 4 >= value) * magnitude

  return step * 4
}

function shortDate(tanggal) {
  const [, month, day] = tanggal.split('-')

  return `${day}/${month}`
}

// Batang dengan ujung atas membulat, menempel di garis dasar
function barPath(x, y, width, height) {
  if (height <= 0) {
    return ''
  }

  const r = Math.min(RADIUS, width / 2, height)

  return `M${x},${y + height}V${y + r}Q${x},${y} ${x + r},${y}H${x + width - r}Q${x + width},${y} ${x + width},${y + r}V${y + height}Z`
}

const TOOLTIP_WIDTH = 160

// Tooltip di samping kolom yang disorot agar tidak menutupi batang
function tooltipPosition(index, groupWidth, width) {
  const right = PAD.left + (index + 1) * groupWidth + 8

  if (right + TOOLTIP_WIDTH <= width) {
    return { left: right }
  }

  return { left: Math.max(PAD.left + index * groupWidth - TOOLTIP_WIDTH - 8, 0) }
}

function useWidth() {
  const ref = useRef(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const element = ref.current

    if (!element) {
      return undefined
    }

    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(element)

    return () => observer.disconnect()
  }, [])

  return [ref, width]
}

function TrendChart({ items }) {
  const [ref, width] = useWidth()
  const [hover, setHover] = useState(null)

  const plotWidth = Math.max(width - PAD.left - PAD.right, 0)
  const plotHeight = HEIGHT - PAD.top - PAD.bottom
  const max = niceMax(Math.max(0, ...items.flatMap((item) => SERIES.map((s) => item[s.key]))))
  const ticks = [0, 1, 2, 3, 4].map((index) => (max / 4) * index)
  const groupWidth = items.length ? plotWidth / items.length : 0
  const barWidth = Math.max(Math.min(16, (groupWidth * 0.7 - BAR_GAP) / 2), 2)
  const labelEvery = Math.ceil(items.length / Math.max(Math.floor(plotWidth / 56), 1))

  const y = (value) => PAD.top + plotHeight - (value / max) * plotHeight

  const totals = SERIES.map((s) => items.reduce((sum, item) => sum + item[s.key], 0))
  const summary = `Tren ${items.length} hari: finish good ${totals[0]}, keluar ${totals[1]}`
  const hovered = hover === null ? null : items[hover]

  return (
    <div className="chart">
      <ul className="chart__legend">
        {SERIES.map((s, index) => (
          <li key={s.key}>
            <span className="chart__swatch" style={{ background: s.color }} aria-hidden="true" />
            {s.label}
            <span className="chart__total">{totals[index]}</span>
          </li>
        ))}
      </ul>

      <div className="chart__plot" ref={ref} onMouseLeave={() => setHover(null)}>
        {width > 0 ? (
          <svg width={width} height={HEIGHT} role="img" aria-label={summary}>
            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  className={tick === 0 ? 'chart__baseline' : 'chart__grid'}
                  x1={PAD.left}
                  x2={width - PAD.right}
                  y1={y(tick)}
                  y2={y(tick)}
                />
                <text className="chart__axis" x={PAD.left - 8} y={y(tick)} dy="0.32em" textAnchor="end">
                  {tick}
                </text>
              </g>
            ))}

            {items.map((item, index) => {
              const groupX = PAD.left + index * groupWidth
              const innerX = groupX + (groupWidth - (barWidth * 2 + BAR_GAP)) / 2

              return (
                <g key={item.tanggal}>
                  {hover === index ? (
                    <rect
                      className="chart__hover"
                      x={groupX}
                      y={PAD.top}
                      width={groupWidth}
                      height={plotHeight}
                    />
                  ) : null}

                  {SERIES.map((s, seriesIndex) => {
                    const top = y(item[s.key])

                    return (
                      <motion.path
                        key={s.key}
                        d={barPath(innerX + seriesIndex * (barWidth + BAR_GAP), top, barWidth, y(0) - top)}
                        fill={s.color}
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{ duration: 0.35, ease: EASE_ENTER, delay: Math.min(index * 0.012, 0.16) }}
                        style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }}
                      />
                    )
                  })}

                  {index % labelEvery === 0 || index === items.length - 1 ? (
                    <text
                      className="chart__axis chart__axis--mono"
                      x={groupX + groupWidth / 2}
                      y={HEIGHT - 8}
                      textAnchor="middle"
                    >
                      {shortDate(item.tanggal)}
                    </text>
                  ) : null}

                  <rect
                    x={groupX}
                    y={PAD.top}
                    width={groupWidth}
                    height={plotHeight}
                    fill="transparent"
                    onMouseEnter={() => setHover(index)}
                  />
                </g>
              )
            })}
          </svg>
        ) : null}

        {hovered ? (
          <motion.div
            className="chart__tooltip"
            style={tooltipPosition(hover, groupWidth, width)}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_STATE, ease: EASE_ENTER }}
          >
            <strong>{shortDate(hovered.tanggal)}/{hovered.tanggal.slice(0, 4)}</strong>
            {SERIES.map((s) => (
              <span key={s.key}>
                <span className="chart__swatch" style={{ background: s.color }} aria-hidden="true" />
                {s.label}
                <b>{hovered[s.key]}</b>
              </span>
            ))}
          </motion.div>
        ) : null}
      </div>

      <table className="sr-only">
        <caption>{summary}</caption>
        <thead>
          <tr>
            <th>Tanggal</th>
            {SERIES.map((s) => (
              <th key={s.key}>{s.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.tanggal}>
              <td>{item.tanggal}</td>
              {SERIES.map((s) => (
                <td key={s.key}>{item[s.key]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default TrendChart
