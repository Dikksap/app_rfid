// Preset animasi bersama, mengikuti token Motion di DESIGN.md.
// Durasi masuk 200ms, keluar 150ms, perubahan status 100ms.
export const EASE_ENTER = [0.2, 0, 0, 1]
export const EASE_EXIT = [0.3, 0, 1, 1]
export const DURATION_STATE = 0.1
export const DURATION_ENTER = 0.2
export const DURATION_EXIT = 0.15
export const DURATION_NUMBER = 0.45

// Transisi halaman: hanya fade agar tata letak dan posisi scroll tidak bergeser.
export const pageTransition = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: DURATION_ENTER, ease: EASE_ENTER } },
  exit: { opacity: 0, transition: { duration: DURATION_EXIT, ease: EASE_EXIT } },
}

// Transisi isi tab: naik sedikit dari bawah, keluar ke atas.
export const tabTransition = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: DURATION_ENTER, ease: EASE_ENTER } },
  exit: { opacity: 0, y: -4, transition: { duration: DURATION_EXIT, ease: EASE_EXIT } },
}

export const riseIn = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: DURATION_ENTER, ease: EASE_ENTER } },
  exit: { opacity: 0, y: -4, transition: { duration: DURATION_EXIT, ease: EASE_EXIT } },
}

// Kartu KPI muncul bertahap mengikuti urutan render.
export const staggerContainer = {
  initial: {},
  animate: { transition: { staggerChildren: 0.045 } },
}

export const staggerItem = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: DURATION_ENTER, ease: EASE_ENTER } },
}

// Baris tabel/list: masuk halus, keluar dengan fade singkat.
export const rowItem = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.18, ease: EASE_ENTER } },
  exit: { opacity: 0, transition: { duration: DURATION_EXIT, ease: EASE_EXIT } },
}
