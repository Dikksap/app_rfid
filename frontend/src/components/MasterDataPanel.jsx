import { useEffect, useState } from 'react'
import { Check, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { createMaster, deleteMaster, fetchMaster, updateMaster } from '../lib/helm.js'
import { rowItem } from '../lib/motion.js'
import ConfirmDialog from './ui/ConfirmDialog.jsx'
import EmptyState from './ui/EmptyState.jsx'
import { useToast } from './ui/toastContext.js'

// kind: 'warna' | 'varian'
function MasterDataPanel({ kind, title, maxLength }) {
  const { notify } = useToast()
  const [rows, setRows] = useState([])
  const [nama, setNama] = useState('')
  const [editing, setEditing] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [reloadCount, setReloadCount] = useState(0)
  const [pendingDelete, setPendingDelete] = useState(null)

  useEffect(() => {
    let active = true

    fetchMaster(kind)
      .then((data) => {
        if (active) {
          setRows(data)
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
  }, [kind, reloadCount])

  async function run(action) {
    setBusy(true)
    setError('')

    try {
      await action()
      setReloadCount((count) => count + 1)
      return true
    } catch (requestError) {
      setError(requestError.message)
      return false
    } finally {
      setBusy(false)
    }
  }

  async function handleAdd(event) {
    event.preventDefault()
    const value = nama.trim()

    if (await run(() => createMaster(kind, value))) {
      setNama('')
      notify({ message: `${title} "${value}" ditambahkan.` })
    }
  }

  async function handleSaveEdit(event) {
    event.preventDefault()
    const value = editing.nama.trim()

    if (await run(() => updateMaster(kind, editing.id, value))) {
      setEditing(null)
      notify({ message: `${title} "${value}" diperbarui.` })
    }
  }

  async function handleConfirmDelete() {
    const target = pendingDelete

    if (await run(() => deleteMaster(kind, target.id))) {
      notify({ message: `${title} "${target.nama}" dihapus.` })
    }

    setPendingDelete(null)
  }

  return (
    <section className="panel">
      <div className="panel__header">
        <h2 className="panel__title">{title}</h2>
        <span className="toolbar__meta">{rows.length} data</span>
      </div>

      <form className="toolbar" onSubmit={handleAdd}>
        <input
          className="field__input"
          aria-label={`Nama ${title.toLowerCase()} baru`}
          placeholder={`Tambah ${title.toLowerCase()}`}
          value={nama}
          maxLength={maxLength}
          onChange={(event) => setNama(event.target.value)}
          required
          disabled={busy}
        />
        <button type="submit" className="button button--primary" disabled={busy}>
          <Plus className="icon" aria-hidden="true" />
          Tambah
        </button>
      </form>

      {error ? (
        <p className="alert" role="alert">
          <span>{error}</span>
        </p>
      ) : null}

      <div className="table-wrap table-wrap--scroll">
        <table className="table">
          <thead>
            <tr>
              <th>Nama</th>
              <th aria-label="Aksi" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={2}>
                  <EmptyState
                    compact
                    title={`Belum ada ${title.toLowerCase()}`}
                    hint={`Tambahkan ${title.toLowerCase()} agar registrasi helm bisa disimpan.`}
                  />
                </td>
              </tr>
            ) : (
              <AnimatePresence initial={false}>
                {rows.map((item) =>
                  editing?.id === item.id ? (
                    <motion.tr key={item.id} className="table__row--editing" {...rowItem}>
                      <td colSpan={2}>
                        <form className="toolbar" onSubmit={handleSaveEdit}>
                          <input
                            className="field__input"
                            aria-label={`Ubah ${title.toLowerCase()}`}
                            value={editing.nama}
                            maxLength={maxLength}
                            onChange={(event) => setEditing({ ...editing, nama: event.target.value })}
                            required
                            disabled={busy}
                          />
                          <button type="submit" className="button button--primary button--small" disabled={busy}>
                            {busy ? <Loader2 className="icon icon--sm spinner" aria-hidden="true" /> : <Check className="icon icon--sm" aria-hidden="true" />}
                            Simpan
                          </button>
                          <button
                            type="button"
                            className="button button--ghost button--small"
                            onClick={() => setEditing(null)}
                            disabled={busy}
                          >
                            <X className="icon icon--sm" aria-hidden="true" />
                            Batal
                          </button>
                        </form>
                      </td>
                    </motion.tr>
                  ) : (
                    <motion.tr key={item.id} {...rowItem}>
                      <td>{item.nama}</td>
                      <td>
                        <div className="table__actions">
                          <button
                            type="button"
                            className="button button--ghost button--small"
                            onClick={() => setEditing({ id: item.id, nama: item.nama })}
                            disabled={busy}
                          >
                            <Pencil className="icon icon--sm" aria-hidden="true" />
                            Ubah
                          </button>
                          <button
                            type="button"
                            className="button button--danger button--small"
                            onClick={() => setPendingDelete(item)}
                            disabled={busy}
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

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={`Hapus ${title.toLowerCase()}?`}
        description={pendingDelete ? `"${pendingDelete.nama}" akan dihapus permanen.` : ''}
        confirmLabel="Hapus"
        busy={busy}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </section>
  )
}

export default MasterDataPanel
