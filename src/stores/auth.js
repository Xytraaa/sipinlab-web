import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import * as authService from '@/services/authService'

// Token dan data pengguna disimpan di localStorage
// agar sesi tetap tersedia setelah halaman dimuat ulang.
export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('sipinlab_token') || '')

  const user = ref(JSON.parse(localStorage.getItem('sipinlab_user') || 'null'))

  // Getter untuk memeriksa status autentikasi.
  const isLoggedIn = computed(() => Boolean(token.value))

  const isAdmin = computed(() => user.value?.role === 'admin')

  // Mengambil dua huruf pertama dari nama pengguna.
  const initials = computed(() => {
    return user.value?.name?.trim().slice(0, 2).toUpperCase() || ''
  })

  // Action untuk login.
  async function login(email, password) {
    const hasil = await authService.login(email, password)

    token.value = hasil.token
    user.value = hasil.user

    localStorage.setItem('sipinlab_token', hasil.token)
    localStorage.setItem('sipinlab_user', JSON.stringify(hasil.user))
  }

  // Action untuk logout.
  async function logout() {
    try {
      await authService.logout()
    } finally {
      // Hapus sesi lokal.
      token.value = ''
      user.value = null

      localStorage.removeItem('sipinlab_token')
      localStorage.removeItem('sipinlab_user')

      // Hapus cache API agar data pengguna sebelumnya
      // tidak tertinggal pada perangkat bersama.
      if ('caches' in window) {
        try {
          await Promise.all([caches.delete('sipinlab-api'), caches.delete('sipinlab-kategori')])
        } catch (error) {
          console.error('Gagal menghapus cache API:', error)
        }
      }
    }
  }

  return {
    token,
    user,
    isLoggedIn,
    isAdmin,
    initials,
    login,
    logout,
  }
})
