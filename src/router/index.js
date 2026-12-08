import { useAuthStore } from '@/stores/auth'
import { createRouter, createWebHistory } from 'vue-router'
import AppLayout from '@/layouts/AppLayout.vue'
import LoginView from '@/views/LoginView.vue'
import AlatDetailView from '@/views/alat/AlatDetailView.vue'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: {
      title: 'Masuk',
      guest: true,
    },
  },
  {
    // Semua halaman di dalam children memakai AppLayout
    path: '/',
    component: AppLayout,
    meta: {
      requiresAuth: true,
    },
    children: [
      {
        path: '',
        name: 'dashboard',
        component: () => import('@/views/DashboardView.vue'),
        meta: { title: 'Dasbor' },
      },
      {
        path: 'alat',
        name: 'alat',
        component: () => import('@/views/alat/AlatListView.vue'),
        meta: { title: 'Data Alat' },
      },

      {
        path: 'alat/:id',
        name: 'alat.detail',
        component: AlatDetailView,
      },

      {
        path: '/alat/tambah',
        name: 'alat-tambah',
        component: () => import('@/views/alat/AlatFormView.vue'),
      },
      {
        path: '/alat/:id/ubah',
        name: 'alat-ubah',
        component: () => import('@/views/alat/AlatFormView.vue'),
        props: true,
      },

      {
        path: 'kategori',
        name: 'kategori',
        component: () => import('@/views/KategoriView.vue'),
        meta: { title: 'Kategori' },
      },
      {
        path: 'peminjaman',
        name: 'peminjaman',
        component: () => import('@/views/peminjaman/PeminjamanListView.vue'),
        meta: { title: 'Peminjaman' },
      },
      {
        path: 'peminjaman/tambah',
        name: 'peminjaman-tambah',
        component: () => import('@/views/peminjaman/PeminjamanFormView.vue'),
        meta: { title: 'Catat Peminjaman' },
      },

      {
        path: 'peminjaman/:kode/bukti',
        name: 'peminjaman.bukti',
        component: () => import('@/views/peminjaman/PeminjamanBuktiView.vue'),
        meta: { title: 'Bukti Peminjaman' },
      },

      {
        path: 'profil',
        name: 'profil',
        component: () => import('@/views/ProfilView.vue'),
        meta: { title: 'Profil' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: 'Halaman Tidak Ditemukan' },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  // Halaman internal hanya bisa dibuka setelah login.
  if (to.matched.some((r) => r.meta.requiresAuth) && !auth.isLoggedIn) {
    return {
      name: 'login',
      query: {
        redirect: to.fullPath,
      },
    }
  }

  // Pengguna yang sudah login tidak perlu membuka halaman Login.
  if (to.meta.guest && auth.isLoggedIn) {
    return {
      name: 'dashboard',
    }
  }
})

// Ubah judul tab peramban sesuai halaman
router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · SIPINLAB` : 'SIPINLAB'
})

export default router
