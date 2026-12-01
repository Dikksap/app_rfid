import { useRef, useState } from 'react'
import { readItems } from '../lib/barang.js'

function ScanBarangPanel() {
  const inputRef = useRef(null)
  const [kode, setKode] = useState('')
  const [scans, setScans] = useState([])

  function handleSubmit(event) {
    event.preventDefault()
    const value = kode.trim()

    if (!value) {
      return
    }

    const match = readItems().find((item) => item.kode.toLowerCase() === value.toLowerCase())

    setScans((current) => [
      {
        id: crypto.randomUUID(),
        kode: value,
        nama: match ? match.nama : null,
        waktu: new Date().toLocaleTimeString('id-ID'),
      },
      ...current,
    ])
    setKode('')
    inputRef.current?.focus()
  }

  return (
    <>
      <h2 className="panel__title">Scan barang</h2>
      <p className="panel__hint">
        Arahkan barcode scanner ke kolom di bawah, atau ketik kode barang lalu tekan Enter. Riwayat scan
        hanya ada di browser ini dan belum dikirim ke backend.
      </p>

      <form className="scan" onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          className="field__input"
          value={kode}
          onChange={(event) => setKode(event.target.value)}
          placeholder="Kode / barcode barang"
          aria-label="Kode barang"
          autoFocus
        />
        <button type="submit" className="button button--primary">
          Scan
        </button>
      </form>

      {scans.length === 0 ? (
        <p className="empty">Belum ada barang yang dipindai.</p>
      ) : (
        <ul className="list">
          {scans.map((scan) => (
            <li className="list__row" key={scan.id}>
              <div>
                <strong>{scan.kode}</strong>
                <span className="list__meta">{scan.nama ?? 'Tidak cocok dengan data lokal'}</span>
              </div>
              <div className="list__end">
                <span className={`badge badge--${scan.nama ? 'ok' : 'warn'}`}>
                  {scan.nama ? 'Terdaftar' : 'Belum terdaftar'}
                </span>
                <span className="list__meta">{scan.waktu}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export default ScanBarangPanel
