import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  ArrowUpRight,
  Boxes,
  Check,
  CircleAlert,
  ClipboardList,
  Loader2,
  PackageCheck,
  Pencil,
  Plus,
  Search,
  Trash2,
  Truck,
  Warehouse,
  X,
} from 'lucide-react'
import {
  deleteHelm,
  fetchHelm,
  fetchMaster,
  fetchScanLog,
  fetchSummary,
  formatTime,
  MODE_LABELS,
  registerHelm,
  RESULT_BADGE,
  RESULT_LABELS,
  STATUS_BADGE,
  STATUS_LABELS,
  updateHelm,
} from '../lib/helm.js'
import ConfirmDialog from './ui/ConfirmDialog.jsx'
import EmptyState from './ui/EmptyState.jsx'
import StatCard from './ui/StatCard.jsx'
import { rowItem, staggerContainer } from '../lib/motion.js'
import { useToast } from './ui/toastContext.js'

const STATS = [
  { key: 'total', label: 'Total helm', icon: Boxes },
  { key: 'terdaftar', label: 'Terdaftar', icon: ClipboardList, tone: 'primary' },
  { key: 'finish_good', label: 'Finish good (stok)', icon: Warehouse, tone: 'secondary' },
  { key: 'keluar', label: 'Keluar', icon: Truck, tone: 'tertiary' },
  { key: 'finishGoodHariIni', label: 'Finish good hari ini', icon: PackageCheck },
  { key: 'keluarHariIni', label: 'Keluar hari ini', icon: ArrowUpRight },
]

const SKELETON_ROWS = [0, 1, 2, 3, 4]
const SKELETON_CELLS = [0, 1, 2, 3, 4, 5, 6, 7]

function loadAll(status, query) {
  return Promise.all([fetchSummary(), fetchHelm({ status, q: query.trim() }), fetchScanLog(50)])
}

// refreshKey berubah setiap ada hasil scan baru sehingga data dimuat ulang.
function HelmDataTab({ refreshKey }) {
  const { notify } = useToast()
  const [summary, setSummary] = useState(null)
  const [rows, setRows] = useState([])
  const [logs, setLogs] = useState([])
  const [status, setStatus] = useState('')
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const [reloadCount, setReloadCount] = useState(0)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [master, setMaster] = useState({ warna: [], varian: [] })
  const [createFields, setCreateFields] = useState({ epc: '', warna_id: '', varian_id: '' })
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState(null)
  const [savingEdit, setSavingEdit] = useState(false)

  // Skeleton hanya untuk pemuatan pertama agar refresh saat scan tidak berkedip.
  const loading = summary === null

  useEffect(() => {
    let active = true

    loadAll(status, query)
      .then(([summaryData, helmRows, logRows]) => {
        if (active) {
          setSummary(summaryData)
          setRows(helmRows)
          setLogs(logRows)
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
  }, [status, query, refreshKey, reloadCount])

  useEffect(() => {
    let active = true

    Promise.all([fetchMaster('warna'), fetchMaster('varian')])
      .then(([warnaRows, varianRows]) => {
        if (active) {
          setMaster({ warna: warnaRows, varian: varianRows })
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
  }, [])

  async function handleCreate(event) {
    event.preventDefault()
    setCreating(true)
    setError('')

    try {
      const helm = await registerHelm({
        epc: createFields.epc.trim(),
        warna_id: Number(createFields.warna_id),
        varian_id: Number(createFields.varian_id),
      })

      setCreateFields({ epc: '', warna_id: '', varian_id: '' })
      notify({ message: `Helm ${helm.epc} (${helm.warna.nama} / ${helm.varian.nama}) ditambahkan.` })
      setReloadCount((count) => count + 1)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setCreating(false)
    }
  }

  async function handleSaveEdit(event) {
    event.preventDefault()
    setSavingEdit(true)
    setError('')

    try {
      const helm = await updateHelm(editing.id, {
        epc: editing.epc.trim(),
        warna_id: Number(editing.warna_id),
        varian_id: Number(editing.varian_id),
      })

      setEditing(null)
      notify({ message: `Helm ${helm.epc} diperbarui.` })
      setReloadCount((count) => count + 1)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSavingEdit(false)
    }
  }

  function handleCreateChange(event) {
    const { name, value } = event.target

    setCreateFields((current) => ({ ...current, [name]: value }))
  }

  async function handleConfirmDelete() {
    setDeleteBusy(true)

    try {
      await deleteHelm(pendingDelete.id)
      notify({ message: `Registrasi helm ${pendingDelete.epc} dihapus.` })
      setPendingDelete(null)
      setReloadCount((count) => count + 1)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setDeleteBusy(false)
    }
  }

  function resetFilters() {
    setStatus('')
    setQuery('')
  }

  const filtered = Boolean(status || query.trim())
  const masterEmpty = master.warna.length === 0 || master.varian.length === 0

  return (
    <>
      <section className="panel">
        <h2 className="panel__title">Ringkasan produksi</h2>
        <motion.div className="stats" variants={staggerContainer} initial="initial" animate="animate">
          {STATS.map((item) => (
            <StatCard
              key={item.key}
              label={item.label}
              value={summary?.[item.key]}
              icon={item.icon}
              tone={item.tone}
            />
          ))}
        </motion.div>
      </section>

      <section className="panel">
        <div className="panel__header">
          <h2 className="panel__title">Data helm</h2>
          <span className="toolbar__meta">{loading ? 'Memuat…' : `${rows.length} helm`}</span>
        </div>

        <form className="toolbar" onSubmit={handleCreate}>
          <input
            className="field__input"
            name="epc"
            aria-label="EPC helm baru"
            placeholder="EPC tag"
            value={createFields.epc}
            maxLength={64}
            onChange={handleCreateChange}
            required
            disabled={creating}
          />

          <select
            className="field__input"
            name="warna_id"
            aria-label="Warna helm baru"
            value={createFields.warna_id}
            onChange={handleCreateChange}
            required
            disabled={creating}
          >
            <option value="">Pilih warna</option>
            {master.warna.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nama}
              </option>
            ))}
          </select>

          <select
            className="field__input"
            name="varian_id"
            aria-label="Varian helm baru"
            value={createFields.varian_id}
            onChange={handleCreateChange}
            required
            disabled={creating}
          >
            <option value="">Pilih varian</option>
            {master.varian.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nama}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="button button--primary button--small"
            disabled={creating || masterEmpty}
          >
            {creating ? (
              <Loader2 className="icon icon--sm spinner" aria-hidden="true" />
            ) : (
              <Plus className="icon icon--sm" aria-hidden="true" />
            )}
            Tambah helm
          </button>
        </form>

        {masterEmpty && !loading ? (
          <p className="alert alert--warning">
            <CircleAlert className="icon icon--sm" aria-hidden="true" />
            <span>Isi data warna dan varian di tab Master data terlebih dahulu.</span>
          </p>
        ) : null}

        <div className="toolbar">
          <div className="search-field">
            <Search className="icon icon--sm" aria-hidden="true" />
            <input
              className="field__input"
              type="search"
              aria-label="Cari EPC"
              placeholder="Cari EPC"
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
            <option value="">Semua status</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>

          {filtered ? (
            <button type="button" className="button button--ghost button--small" onClick={resetFilters}>
              <X className="icon icon--sm" aria-hidden="true" />
              Reset filter
            </button>
          ) : null}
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
                <th>No</th>
                <th>EPC</th>
                <th>Warna</th>
                <th>Varian</th>
                <th>Status</th>
                <th>Finish good</th>
                <th>Keluar</th>
                <th aria-label="Aksi" />
              </tr>
            </thead>
            <tbody>
              {loading && rows.length === 0 ? (
                SKELETON_ROWS.map((row) => (
                  <tr key={row}>
                    {SKELETON_CELLS.map((cell) => (
                      <td key={cell}>
                        <span className="skeleton skeleton--cell" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <EmptyState
                      compact
                      icon={Boxes}
                      title={filtered ? 'Tidak ada hasil filter' : 'Belum ada data helm'}
                      hint={
                        filtered
                          ? 'Coba ubah kata kunci EPC atau status yang dipilih.'
                          : 'Tambahkan helm lewat form di atas atau daftarkan tag lewat mode registrasi.'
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
                  {rows.map((item, index) =>
                    editing?.id === item.id ? (
                      <motion.tr key={item.id} className="table__row--editing" {...rowItem}>
                        <td colSpan={8}>
                          <form className="toolbar" onSubmit={handleSaveEdit}>
                            <input
                              className="field__input"
                              name="epc"
                              aria-label="Ubah EPC"
                              value={editing.epc}
                              maxLength={64}
                              onChange={(event) => setEditing({ ...editing, epc: event.target.value })}
                              required
                              disabled={savingEdit}
                            />

                            <select
                              className="field__input"
                              aria-label="Ubah warna"
                              value={editing.warna_id}
                              onChange={(event) =>
                                setEditing({ ...editing, warna_id: event.target.value })
                              }
                              required
                              disabled={savingEdit}
                            >
                              {master.warna.map((row) => (
                                <option key={row.id} value={row.id}>
                                  {row.nama}
                                </option>
                              ))}
                            </select>

                            <select
                              className="field__input"
                              aria-label="Ubah varian"
                              value={editing.varian_id}
                              onChange={(event) =>
                                setEditing({ ...editing, varian_id: event.target.value })
                              }
                              required
                              disabled={savingEdit}
                            >
                              {master.varian.map((row) => (
                                <option key={row.id} value={row.id}>
                                  {row.nama}
                                </option>
                              ))}
                            </select>

                            <button
                              type="submit"
                              className="button button--primary button--small"
                              disabled={savingEdit}
                            >
                              {savingEdit ? (
                                <Loader2 className="icon icon--sm spinner" aria-hidden="true" />
                              ) : (
                                <Check className="icon icon--sm" aria-hidden="true" />
                              )}
                              Simpan
                            </button>

                            <button
                              type="button"
                              className="button button--ghost button--small"
                              onClick={() => setEditing(null)}
                              disabled={savingEdit}
                            >
                              <X className="icon icon--sm" aria-hidden="true" />
                              Batal
                            </button>
                          </form>
                        </td>
                      </motion.tr>
                    ) : (
                      <motion.tr key={item.id} {...rowItem}>
                        <td>{index + 1}</td>
                        <td className="table__mono">{item.epc}</td>
                        <td>{item.warna?.nama}</td>
                        <td>{item.varian?.nama}</td>
                        <td>
                          <span className={STATUS_BADGE[item.status]}>{STATUS_LABELS[item.status]}</span>
                        </td>
                        <td>{formatTime(item.finishGoodAt)}</td>
                        <td>{formatTime(item.keluarAt)}</td>
                        <td>
                          <div className="table__actions">
                            <button
                              type="button"
                              className="button button--ghost button--small"
                              onClick={() =>
                                setEditing({
                                  id: item.id,
                                  epc: item.epc,
                                  warna_id: String(item.warna?.id ?? ''),
                                  varian_id: String(item.varian?.id ?? ''),
                                })
                              }
                            >
                              <Pencil className="icon icon--sm" aria-hidden="true" />
                              Ubah
                            </button>
                            <button
                              type="button"
                              className="button button--ghost button--small"
                              onClick={() => setPendingDelete(item)}
                            >
                              <Trash2 className="icon icon--sm" aria-hidden="true" />
                              Hapus
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ),
                  )}
                </AnimatePresence>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <h2 className="panel__title">Log pemindaian</h2>

        <div className="table-wrap table-wrap--scroll">
          <table className="table">
            <thead>
              <tr>
                <th>Waktu</th>
                <th>Mode</th>
                <th>EPC</th>
                <th>Hasil</th>
                <th>Keterangan</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <EmptyState
                      compact
                      icon={ClipboardList}
                      title="Belum ada pemindaian"
                      hint="Log terisi otomatis setiap tag diproses pada mode pencatatan."
                    />
                  </td>
                </tr>
              ) : (
                logs.map((item) => (
                  <motion.tr key={item.id} {...rowItem}>
                    <td className="table__mono">{formatTime(item.createdAt)}</td>
                    <td>{MODE_LABELS[item.mode]}</td>
                    <td className="table__mono">{item.epc}</td>
                    <td>
                      <span className={RESULT_BADGE[item.hasil]}>{RESULT_LABELS[item.hasil]}</span>
                    </td>
                    <td>{item.keterangan}</td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Hapus registrasi helm?"
        description={pendingDelete ? `Registrasi helm ${pendingDelete.epc} (${STATUS_LABELS[pendingDelete.status]}) akan dihapus permanen.` : ''}
        confirmLabel="Hapus registrasi"
        busy={deleteBusy}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  )
}

export default HelmDataTab
