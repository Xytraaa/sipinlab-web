import api from './api'

// Mengambil daftar peminjaman berdasarkan filter
// params: { status, search, page, per_page }
export async function getPeminjaman(params = {}) {
  const { data } = await api.get('/peminjaman', { params })
  return data
}

// Mencatat peminjaman baru
export async function createPeminjaman(payload) {
  const { data } = await api.post('/peminjaman', payload)
  return data
}

// Mencatat pengembalian alat
export async function kembalikanPeminjaman(id) {
  const { data } = await api.patch(`/peminjaman/${id}/kembali`)
  return data
}
