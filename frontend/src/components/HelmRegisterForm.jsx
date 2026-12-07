import { useEffect, useState } from 'react'
import { Check, Loader2, Tag, TriangleAlert } from 'lucide-react'
import { fetchMaster, registerHelm } from '../lib/helm.js'
import EmptyState from './ui/EmptyState.jsx'
import { useToast } from './ui/toastContext.js'

function HelmRegisterForm({ pendingEpc }) {
  const { notify } = useToast()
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
      const message = `Helm ${helm.epc} (${helm.warna.nama} / ${helm.varian.nama}) tersimpan`

      setSaved(message)
      setFields({ warna_id: '', varian_id: '' })
      notify({ message })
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
          <p className="alert alert--warning">
            <Tag className="icon icon--sm" aria-hidden="true" />
            <span>
              Tag menunggu registrasi: <span className="chip">{pendingEpc}</span>
            </span>
          </p>

          {masterEmpty ? (
            <p className="alert alert--warning">
              <TriangleAlert className="icon icon--sm" aria-hidden="true" />
              <span>Isi data warna dan varian di tab Master data terlebih dahulu.</span>
            </p>
          ) : null}

          <div className="form__row">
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
          </div>

          {error ? (
            <p className="alert" role="alert">
              <TriangleAlert className="icon icon--sm" aria-hidden="true" />
              <span>{error}</span>
            </p>
          ) : null}

          <div>
            <button type="submit" className="button button--primary" disabled={loading || masterEmpty}>
              {loading ? <Loader2 className="icon spinner" aria-hidden="true" /> : <Check className="icon" aria-hidden="true" />}
              {loading ? 'Menyimpan…' : 'Simpan registrasi'}
            </button>
          </div>
        </form>
      ) : (
        <>
          {saved ? (
            <p className="alert alert--success" role="status">
              <Check className="icon icon--sm" aria-hidden="true" />
              <span>{saved}</span>
            </p>
          ) : null}

          <EmptyState
            compact
            icon={Tag}
            title="Menunggu tag baru"
            hint="Pindai tag kosong di gerbang UHF. Form registrasi terbuka otomatis setelah tag terbaca."
          />
        </>
      )}
    </section>
  )
}

export default HelmRegisterForm
