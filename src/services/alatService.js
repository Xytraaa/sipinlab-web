import api from './api'

// Mengambil daftar alat dengan parameter pencarian dan filter.
export async function getAlat(params = {}) {
  const { data } = await api.get('/alat', { params })
  return data
}

// Mengambil detail alat berdasarkan ID.
export async function getAlatById(id) {
  const { data } = await api.get(`/alat/${id}`)
  return data.data
}

// Menambahkan alat baru.
export async function createAlat(payload) {
  const { data } = await api.post('/alat', payload)
  return data
}

// Memperbarui data alat.
export async function updateAlat(id, payload) {
  const { data } = await api.put(`/alat/${id}`, payload)
  return data
}

// Menghapus alat.
export async function deleteAlat(id) {
  const { data } = await api.delete(`/alat/${id}`)
  return data
}
