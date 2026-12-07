import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Boxes, CircleAlert, ClipboardList, Columns3, Layers, Search, Truck, Warehouse, X } from 'lucide-react'
import { fetchHelmResume } from '../lib/helm.js'
import { rowItem, staggerContainer } from '../lib/motion.js'
import EmptyState from './ui/EmptyState.jsx'
import StatCard from './ui/StatCard.jsx'

const STATS = [
  { key: 'total', label: 'Total helm', icon: Boxes },
  { key: 'terdaftar', label: 'Terdaftar', icon: ClipboardList, tone: 'primary' },
  { key: 'finishGood', label: 'Finish good', icon: Warehouse, tone: 'secondary' },
  { key: 'keluar', label: 'Keluar', icon: Truck, tone: 'tertiary' },
]

const SKELETON_ROWS = [0, 1, 2, 3, 4]

// Kolom pengukuran yang bisa disembunyikan; nama produk selalu tampil.
const COLUMNS = [
  { key: 'total', label: 'Total' },
  { key: 'terdaftar', label: 'Terdaftar' },
  { key: 'finishGood', label: 'Finish good' },
  { key: 'keluar', label: 'Keluar' },
  { key: 'komposisi', label: 'Komposisi' },
]

// Filter status menampilkan varian yang punya minimal satu helm pada status itu.
const STATUS_FILTERS = [
  { value: '', label: 'Semua status' },
  { value: 'terdaftar', label: 'Ada terdaftar' },
  { value: 'finish_good', label: 'Ada finish good' },
  { value: 'keluar', label: 'Ada keluar' },
]

const STATUS_KEYS = {
  terdaftar: 'terdaftar',
  finish_good: 'finishGood',
  keluar: 'keluar',
}

function matchesStatus(item, status) {
  return !status || item[STATUS_KEYS[status]] > 0
}

function percent(value, total) {
  return total > 0 ? Math.round((value / total) * 100) : 0
}

function sumBy(items, key) {
  return items.reduce((sum, item) => sum + item[key], 0)
}

function CompositionBar({ row }) {
  const parts = [
    ['terdaftar', row.terdaftar],
    ['finish-good', row.finishGood],
    ['keluar', row.keluar],
  ]

  return (
    <div
      className="resume-bar"
      role="img"
      aria-label={`Terdaftar ${percent(row.terdaftar, row.total)}%, finish good ${percent(
        row.finishGood,
        row.total,
      )}%, keluar ${percent(row.keluar, row.total)}%`}
    >
      {parts.map(([tone, value]) => (
        <span
          key={tone}
          className={`resume-bar__part resume-bar__part--${tone}`}
          style={{ width: `${percent(value, row.total)}%` }}
        />
      ))}
    </div>
  )
}

// Resume per produk dimuat ulang saat ada hasil scan baru.
function HelmResumeTab({ refreshKey }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [query, setQuery] = useState('')
  const [hiddenColumns, setHiddenColumns] = useState([])
  const menuRef = useRef(null)

  // Skeleton hanya untuk pemuatan pertama agar refresh saat scan tidak berkedip.
  const loading = data === null
  const allItems = data?.items ?? []
  const queryText = query.trim().toLowerCase()
  const items = allItems.filter(
    (item) =>
      (!queryText || `${item.warna} ${item.varian}`.toLowerCase().includes(queryText)) &&
      matchesStatus(item, status),
  )
  const filtered = Boolean(status || queryText)
  const shownColumns = COLUMNS.filter((column) => !hiddenColumns.includes(column.key))
  const columnCount = shownColumns.length + 1
  const totals = {
    total: data?.total ?? 0,
    terdaftar: sumBy(allItems, 'terdaftar'),
    finishGood: sumBy(allItems, 'finishGood'),
    keluar: sumBy(allItems, 'keluar'),
  }

  useEffect(() => {
    let active = true

    fetchHelmResume()
      .then((result) => {
        if (active) {
          setData(result)
          setError('')
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message)
        }
      })

    return () => {
      active = false
    }
  }, [refreshKey])

  // Tutup menu kolom saat klik di luar atau menekan Esc.
  useEffect(() => {
    function closeMenu(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        menuRef.current.open = false
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape' && menuRef.current) {
        menuRef.current.open = false
      }
    }

    document.addEventListener('pointerdown', closeMenu)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', closeMenu)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  function resetFilters() {
    setStatus('')
    setQuery('')
  }

  function toggleColumn(key) {
    setHiddenColumns((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    )
  }

  return (
    <>
      <section className="panel">
        <div className="panel__header">
          <h2 className="panel__title">Resume per produk</h2>
          <span className="toolbar__meta">
            {loading ? 'Memuat…' : `${items.length} produk · ${sumBy(items, 'total')} helm`}
          </span>
        </div>
        <p className="panel__hint">Jumlah helm tiap produk (warna + varian) dari seluruh status pencatatan.</p>

        <motion.div className="stats" variants={staggerContainer} initial="initial" animate="animate">
          {STATS.map((item) => (
            <StatCard
              key={item.key}
              label={item.label}
              value={loading ? undefined : totals[item.key]}
              icon={item.icon}
              tone={item.tone}
            />
          ))}
        </motion.div>

        <div className="toolbar">
          <div className="search-field">
            <Search className="icon icon--sm" aria-hidden="true" />
            <input
              className="field__input"
              type="search"
              aria-label="Cari produk"
              placeholder="Cari produk"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          <select
            className="field__input"
            aria-label="Filter status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            {STATUS_FILTERS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          {filtered ? (
            <button type="button" className="button button--ghost button--small" onClick={resetFilters}>
              <X className="icon icon--sm" aria-hidden="true" />
              Reset filter
            </button>
          ) : null}

          <details className="column-menu" ref={menuRef}>
            <summary className="button button--ghost button--small">
              <Columns3 className="icon icon--sm" aria-hidden="true" />
              Kolom
            </summary>
            <div className="column-menu__panel" role="group" aria-label="Tampilkan kolom">
              {COLUMNS.map((column) => (
                <label key={column.key} className="column-menu__option">
                  <input
                    type="checkbox"
                    checked={!hiddenColumns.includes(column.key)}
                    onChange={() => toggleColumn(column.key)}
                  />
                  {column.label}
                </label>
              ))}

              {hiddenColumns.length > 0 ? (
                <button
                  type="button"
                  className="button button--ghost button--small"
                  onClick={() => setHiddenColumns([])}
                >
                  Tampilkan semua
                </button>
              ) : null}
            </div>
          </details>
        </div>

        {error ? (
          <p className="alert" role="alert">
            <CircleAlert className="icon icon--sm" aria-hidden="true" />
            <span>{error}</span>
          </p>
        ) : null}

        <div className="table-wrap table-wrap--scroll">
          <table className="table">
            <thead>
              <tr>
                <th>Nama produk</th>
                {shownColumns.map((column) => (
                  <th key={column.key}>{column.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && items.length === 0 ? (
                SKELETON_ROWS.map((row) => (
                  <tr key={row}>
                    {Array.from({ length: columnCount }, (_, cell) => (
                      <td key={cell}>
                        <span className="skeleton skeleton--cell" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={columnCount}>
                    <EmptyState
                      compact
                      icon={Layers}
                      title={filtered ? 'Tidak ada hasil filter' : 'Belum ada produk'}
                      hint={
                        filtered
                          ? 'Coba ubah kata kunci produk atau status yang dipilih.'
                          : 'Tambahkan warna dan varian di Master data agar resume bisa dihitung.'
                      }
                      action={
                        filtered ? (
                          <button type="button" className="button button--ghost button--small" onClick={resetFilters}>
                            Reset filter
                          </button>
                        ) : null
                      }
                    />
                  </td>
                </tr>
              ) : (
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.tr key={`${item.warnaId}-${item.varianId}`} {...rowItem}>
                      <td>{`${item.warna} ${item.varian}`}</td>
                      {!hiddenColumns.includes('total') ? <td>{item.total}</td> : null}
                      {!hiddenColumns.includes('terdaftar') ? <td>{item.terdaftar}</td> : null}
                      {!hiddenColumns.includes('finishGood') ? <td>{item.finishGood}</td> : null}
                      {!hiddenColumns.includes('keluar') ? <td>{item.keluar}</td> : null}
                      {!hiddenColumns.includes('komposisi') ? (
                        <td>{item.total > 0 ? <CompositionBar row={item} /> : '-'}</td>
                      ) : null}
                    </motion.tr>
                  ))}
                </AnimatePresence>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}

export default HelmResumeTab
