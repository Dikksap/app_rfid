import { useState } from 'react'
import { readItems, saveItems } from '../lib/barang.js'

const EMPTY_FORM = { kode: '', nama: '', kategori: 'Elektronik', satuan: 'pcs', stok: '0' }
const KATEGORI = ['Elektronik', 'Pakaian', 'Makanan', 'Minuman', 'Lainnya']
const SATUAN = ['pcs', 'box', 'pack', 'kg', 'liter']

function RegistrasiBarangPanel() {
  const [fields, setFields] = useState(EMPTY_FORM)
  const [items, setItems] = useState(readItems)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  function handleChange(event) {
    const { name, value } = event.target
    setFields((current) => ({ ...current, [name]: value }))
    setNotice('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const kode = fields.kode.trim()
    const nama = fields.nama.trim()
    const stok = Number(fields.stok)

    if (!kode || !nama) {
      setError('Kode dan nama barang wajib diisi')
      return
    }

    if (!Number.isInteger(stok) || stok < 0) {
      setError('Stok awal harus bilangan bulat 0 atau lebih')
      return
    }

    if (items.some((item) => item.kode.toLowerCase() === kode.toLowerCase())) {
      setError(`Kode ${kode} sudah terdaftar`)
      return
    }

    const nextItems = [
      {
        id: crypto.randomUUID(),
        kode,
        nama,
        kategori: fields.kategori,
        satuan: fields.satuan,
        stok,
        createdAt: new Date().toISOString(),
      },
      ...items,
    ]

    saveItems(nextItems)
    setItems(nextItems)
    setFields(EMPTY_FORM)
    setNotice(`Barang ${nama} (${kode}) tersimpan di data lokal`)
  }

  return (
    <>
      <h2 className="panel__title">Registrasi barang</h2>
      <p className="panel__hint">
        Data disimpan sementara di localStorage browser. Endpoint backend belum dipanggil.
      </p>

      <form className="form form--grid" onSubmit={handleSubmit}>
        <div className="field">
          <label className="field__label" htmlFor="kode">
            Kode barang
          </label>
          <input
            id="kode"
            className="field__input"
            name="kode"
            value={fields.kode}
            onChange={handleChange}
            placeholder="BRG-001"
            maxLength={40}
            required
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="nama-barang">
            Nama barang
          </label>
          <input
            id="nama-barang"
            className="field__input"
            name="nama"
            value={fields.nama}
            onChange={handleChange}
            placeholder="Contoh: Kabel HDMI"
            maxLength={100}
            required
          />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="kategori">
            Kategori
          </label>
          <select
            id="kategori"
            className="field__input"
            name="kategori"
            value={fields.kategori}
            onChange={handleChange}
          >
            {KATEGORI.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="satuan">
            Satuan
          </label>
          <select id="satuan" className="field__input" name="satuan" value={fields.satuan} onChange={handleChange}>
            {SATUAN.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label className="field__label" htmlFor="stok">
            Stok awal
          </label>
          <input
            id="stok"
            className="field__input"
            name="stok"
            type="number"
            min="0"
            step="1"
            value={fields.stok}
            onChange={handleChange}
            required
          />
        </div>

        {error && (
          <p className="error form__actions" role="alert">
            {error}
          </p>
        )}

        {notice && (
          <p className="notice form__actions" role="status">
            {notice}
          </p>
        )}

        <div className="form__actions">
          <button type="submit" className="button button--primary">
            Simpan barang
          </button>
        </div>
      </form>

      <h3 className="panel__subtitle">Barang terdaftar ({items.length})</h3>

      {items.length === 0 ? (
        <p className="empty">Belum ada barang yang didaftarkan.</p>
      ) : (
        <ul className="list">
          {items.map((item) => (
            <li className="list__row" key={item.id}>
              <div>
                <strong>{item.kode}</strong>
                <span className="list__meta">{item.nama}</span>
              </div>
              <div className="list__end">
                <span className="badge">{item.kategori}</span>
                <span className="list__meta">
                  {item.stok} {item.satuan}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export default RegistrasiBarangPanel
