import { Helm, ScanLog, Varian, Warna } from '../models/index.js'
import { getRecordMode, setLastScan, setPendingEpc } from './rfidStore.js'

export const HELM_INCLUDE = [
  { model: Warna, as: 'warna', attributes: ['id', 'nama'] },
  { model: Varian, as: 'varian', attributes: ['id', 'nama'] },
]

export function findHelmByEpc(epc) {
  return Helm.findOne({ where: { epc }, include: HELM_INCLUDE })
}

export function findHelmById(id) {
  return Helm.findByPk(id, { include: HELM_INCLUDE })
}

function summarize(helm) {
  if (!helm) {
    return null
  }

  return {
    id: helm.id,
    epc: helm.epc,
    status: helm.status,
    warna: helm.warna?.nama ?? null,
    varian: helm.varian?.nama ?? null,
    finishGoodAt: helm.finishGoodAt,
    keluarAt: helm.keluarAt,
  }
}

// Ubah status hanya bila status saat ini masih sesuai; jumlah baris yang
// berubah memastikan dua frame bersamaan tidak mencatat helm dua kali.
async function moveStatus(helm, from, to, timeField) {
  const [affected] = await Helm.update(
    { status: to, [timeField]: new Date() },
    { where: { id: helm.id, status: from } },
  )

  return affected === 1
}

async function decide(mode, epc) {
  const helm = await findHelmByEpc(epc)

  if (mode === 'registrasi') {
    if (helm) {
      return { hasil: 'ditolak', keterangan: 'Tag sudah terdaftar', helm }
    }

    setPendingEpc(epc)

    return { hasil: 'diterima', keterangan: 'Tag baru, lengkapi warna dan varian', helm: null }
  }

  if (!helm) {
    return { hasil: 'ditolak', keterangan: 'Tag belum teregistrasi', helm: null }
  }

  if (mode === 'finish_good') {
    if (helm.status === 'finish_good') {
      return { hasil: 'diabaikan', keterangan: 'Sudah tercatat finish good', helm }
    }

    if (helm.status === 'keluar') {
      return { hasil: 'ditolak', keterangan: 'Helm sudah keluar', helm }
    }

    if (await moveStatus(helm, 'terdaftar', 'finish_good', 'finishGoodAt')) {
      return { hasil: 'diterima', keterangan: 'Tercatat finish good', helm: await helm.reload() }
    }

    return { hasil: 'diabaikan', keterangan: 'Sudah tercatat finish good', helm: await helm.reload() }
  }

  // mode muat
  if (helm.status === 'keluar') {
    return { hasil: 'diabaikan', keterangan: 'Sudah tercatat keluar', helm }
  }

  if (helm.status === 'terdaftar') {
    return { hasil: 'ditolak', keterangan: 'Helm belum finish good', helm }
  }

  if (await moveStatus(helm, 'finish_good', 'keluar', 'keluarAt')) {
    return { hasil: 'diterima', keterangan: 'Tercatat keluar', helm: await helm.reload() }
  }

  return { hasil: 'diabaikan', keterangan: 'Sudah tercatat keluar', helm: await helm.reload() }
}

export async function processScan({ epc, deviceId }) {
  const mode = getRecordMode()

  // Tanpa sesi operator aktif tidak ada halaman yang menunggu hasil ini,
  // dan scan_log.mode tidak boleh kosong.
  if (!mode) {
    console.warn('[HELM]', epc, 'diabaikan - belum ada mode pencatatan aktif')

    return
  }

  const result = await decide(mode, epc)

  await ScanLog.create({
    epc,
    mode,
    hasil: result.hasil,
    keterangan: result.keterangan,
    helmId: result.helm?.id ?? null,
    deviceId: deviceId ?? null,
  })

  console.log('[HELM]', mode, epc, result.hasil, '-', result.keterangan)

  setLastScan({ epc, mode, hasil: result.hasil, keterangan: result.keterangan, helm: summarize(result.helm) })
}
