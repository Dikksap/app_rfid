import { useEffect, useState } from 'react'
import { fetchMaster, registerHelm } from '../lib/helm.js'

function HelmRegisterForm({ pendingEpc }) {
  const [warna, setWarna] = useState([])
  const [varian, setVarian] = useState([])
  const [fields, setFields] = useState({ warna_id: '', varian_id: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState('')

  useEffect(() => {
    Promise.all([fetchMaster('warna'), fetchMaster('varian')])
      .then(([warnaRows, varianRows]) => {
        setWarna(warnaRows)
        setVarian(varianRows)
      })
      .catch((requestError) => setError(requestError.message))
  }, [])

  function handleChange(event) {
    setFields((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      const helm = await registerHelm({
        epc: pendingEpc,
        warna_id: Number(fields.warna_id),
        varian_id: Number(fields.varian_id),
      })

      setSaved(`Helm ${helm.epc} (${helm.warna.nama} / ${helm.varian.nama}) tersimpan`)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  const masterEmpty = warna.length === 0 || varian.length === 0

  return (
    <section className="panel">
      <h2 className="panel__title">Registrasi helm</h2>

      {pendingEpc ? (
        <form className="form" onSubmit={handleSubmit}>
          <p className="epc">{pendingEpc}</p>

          {masterEmpty ? (
            <p className="panel__hint">Isi data warna dan varian di tab Master data terlebih dahulu.</p>
          ) : null}

          <div className="field">
            <label className="field__label" htmlFor="warna_id">
              Warna
            </label>
            <select
              id="warna_id"
              className="field__input"
              name="warna_id"
              value={fields.warna_id}
              onChange={handleChange}
              required
              disabled={loading}
            >
              <option value="">Pilih warna</option>
              {warna.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nama}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="varian_id">
              Varian
            </label>
            <select
              id="varian_id"
              className="field__input"
              name="varian_id"
              value={fields.varian_id}
              onChange={handleChange}
              required
              disabled={loading}
            >
              <option value="">Pilih varian</option>
              {varian.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nama}
                </option>
              ))}
            </select>
          </div>

          {error ? (
            <p className="error" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="button button--primary" disabled={loading || masterEmpty}>
            {loading ? 'Menyimpan...' : 'Simpan registrasi'}
          </button>
        </form>
      ) : (
        <>
          {saved ? <p className="notice">{saved}</p> : null}
          <p className="panel__hint">Pindai tag baru untuk mulai registrasi.</p>
        </>
      )}
    </section>
  )
}

export default HelmRegisterForm
