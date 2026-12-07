import { useState } from 'react'
import DevicePanels from '../components/DevicePanels.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import { useToast } from '../components/ui/toastContext.js'
import { useRfid } from '../components/rfidContext.js'

// Semua informasi teknis perangkat (statistik pembacaan, IP ESP32,
// broker, kontrol scan) hanya tampil di halaman ini.
function DevicePage() {
  const { snapshot, busy, control, reset } = useRfid()
  const { notify } = useToast()
  const [resetOpen, setResetOpen] = useState(false)

  async function handleConfirmReset() {
    const ok = await reset()
    setResetOpen(false)

    if (ok) {
      notify({ message: 'Statistik pembacaan RFID direset.' })
    }
  }

  return (
    <>
      <DevicePanels
        snapshot={snapshot}
        busy={busy}
        onControl={control}
        onReset={() => setResetOpen(true)}
      />

      <ConfirmDialog
        open={resetOpen}
        title="Reset statistik RFID?"
        description="Seluruh hitungan paket, tag unik, dan riwayat pembacaan di memori akan dihapus. Data helm dan log pemindaian tidak terpengaruh."
        confirmLabel="Reset statistik"
        busy={busy}
        onConfirm={handleConfirmReset}
        onCancel={() => setResetOpen(false)}
      />
    </>
  )
}

export default DevicePage
