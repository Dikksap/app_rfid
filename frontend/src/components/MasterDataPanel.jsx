import { useEffect, useState } from 'react'
import { createMaster, deleteMaster, fetchMaster, updateMaster } from '../lib/helm.js'

// kind: 'warna' | 'varian'
function MasterDataPanel({ kind, title, maxLength }) {
  const [rows, setRows] = useState([])
  const [nama, setNama] = useState('')
  const [editing, setEditing] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [reloadCount, setReloadCount] = useState(0)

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

    if (await run(() => createMaster(kind, nama))) {
      setNama('')
    }
  }

  async function handleSaveEdit(event) {
    event.preventDefault()

    if (await run(() => updateMaster(kind, editing.id, editing.nama))) {
      setEditing(null)
    }
  }

  function handleDelete(item) {
    if (window.confirm(`Hapus ${title.toLowerCase()} "${item.nama}"?`)) {
      run(() => deleteMaster(kind, item.id))
    }
  }

  return (
    <section className="panel">
      <h2 className="panel__title">{title}</h2>

      <form className="filters" onSubmit={handleAdd}>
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
          Tambah
        </button>
      </form>

      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="table-wrap">
        <table className="table">
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td className="table__empty">Belum ada data</td>
              </tr>
            ) : (
              rows.map((item) =>
                editing?.id === item.id ? (
                  <tr key={item.id}>
                    <td colSpan={2}>
                      <form className="filters" onSubmit={handleSaveEdit}>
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
                          Simpan
                        </button>
                        <button
                          type="button"
                          className="button button--ghost button--small"
                          onClick={() => setEditing(null)}
                          disabled={busy}
                        >
                          Batal
                        </button>
                      </form>
                    </td>
                  </tr>
                ) : (
                  <tr key={item.id}>
                    <td>{item.nama}</td>
                    <td className="table__actions">
                      <button
                        type="button"
                        className="button button--ghost button--small"
                        onClick={() => setEditing({ id: item.id, nama: item.nama })}
                        disabled={busy}
                      >
                        Ubah
                      </button>
                      <button
                        type="button"
                        className="button button--danger button--small"
                        onClick={() => handleDelete(item)}
                        disabled={busy}
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ),
              )
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default MasterDataPanel
