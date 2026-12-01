const ITEMS_KEY = 'barang_items'

export function readItems() {
  try {
    const raw = localStorage.getItem(ITEMS_KEY)
    const parsed = raw ? JSON.parse(raw) : []

    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveItems(items) {
  localStorage.setItem(ITEMS_KEY, JSON.stringify(items))
}
