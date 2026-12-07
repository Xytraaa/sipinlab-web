<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'

import {
  getAlat,
  deleteAlat,
} from '@/services/alatService'

import { getKategori } from '@/services/kategoriService'
import { pesanGalat } from '@/utils/errors'
import { opsiKondisi } from '@/utils/format'

import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseSelect from '@/components/base/BaseSelect.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import PaginationBar from '@/components/base/PaginationBar.vue'
import EmptyState from '@/components/base/EmptyState.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'
import ConfirmDialog from '@/components/base/ConfirmDialog.vue'

const route = useRoute()
const router = useRouter()

const auth = useAuthStore()
const toast = useToastStore()
const dialogHapusTerbuka = ref(false)
const alatDipilih = ref(null)
const menghapus = ref(false)

const daftarAlat = ref([])
const opsiKategori = ref([])
const meta = ref({})
const loading = ref(true)
const galat = ref('')

const filter = reactive({
  search: '',
  kategori_id: '',
  kondisi: '',
  page: 1,
})

let timerPencarian = null

async function muatAlat() {
  loading.value = true
  galat.value = ''

  try {
    const hasil = await getAlat({
      ...filter,
      per_page: 8,
    })

    daftarAlat.value = hasil.data
    meta.value = hasil.meta
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false
  }
}


async function muatKategori() {
  try {
    const hasil = await getKategori()

    opsiKategori.value = hasil.map((kategori) => ({
      value: kategori.id,
      label: kategori.nama,
    }))
  } catch (error) {
    galat.value = pesanGalat(error)
  }
}


function simpanFilterKeUrl() {
  router.replace({
    query: {
      ...route.query,
      search: filter.search || undefined,
      kategori_id: filter.kategori_id || undefined,
      kondisi: filter.kondisi || undefined,
      page: filter.page > 1 ? String(filter.page) : undefined,
    },
  })
}

function ambilFilterDariUrl() {
  filter.search = String(route.query.search ?? '')
  filter.kategori_id = String(route.query.kategori_id ?? '')
  filter.kondisi = String(route.query.kondisi ?? '')
  filter.page = Math.max(1, Number(route.query.page) || 1)
}

function gantiHalaman(halaman) {
  filter.page = halaman
}

function hapus(alat) {
  alatDipilih.value = alat
  dialogHapusTerbuka.value = true
}

async function konfirmasiHapus() {
  if (!alatDipilih.value || menghapus.value) return

  menghapus.value = true

  try {
    const hasil = await deleteAlat(alatDipilih.value.id)

    toast.success(hasil.message || 'Alat berhasil dihapus.')

    dialogHapusTerbuka.value = false
    alatDipilih.value = null

    await muatAlat()
  } catch (error) {
    toast.error(pesanGalat(error))
    dialogHapusTerbuka.value = false
    alatDipilih.value = null
  } finally {
    menghapus.value = false
  }
}

function ubah(alat) {
  router.push(`/alat/${alat.id}/ubah`)
}

onMounted(async () => {
  ambilFilterDariUrl()

  await Promise.all([
    muatKategori(),
    muatAlat(),
  ])
})

watch(
  () => filter.search,
  () => {
    clearTimeout(timerPencarian)

    timerPencarian = setTimeout(() => {
      filter.page = 1
      simpanFilterKeUrl()
      muatAlat()
    }, 400)
  },
)

watch(
  () => [
    filter.kategori_id,
    filter.kondisi,
    filter.page,
  ],
  () => {
    simpanFilterKeUrl()
    muatAlat()
  },
)

watch(
  () => route.query,
  () => {
    const search = String(route.query.search ?? '')
    const kategori = String(route.query.kategori_id ?? '')
    const kondisi = String(route.query.kondisi ?? '')
    const page = Math.max(1, Number(route.query.page) || 1)

    if (
      search !== filter.search ||
      kategori !== filter.kategori_id ||
      kondisi !== filter.kondisi ||
      page !== filter.page
    ) {
      filter.search = search
      filter.kategori_id = kategori
      filter.kondisi = kondisi
      filter.page = page
    }
  },
)

</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Data Alat</h1>
        <p>Kelola data alat laboratorium.</p>
      </div>

      <BaseButton @click="router.push('/alat/tambah')">
        Tambah Alat
      </BaseButton>
    </div>

    <AlertMessage :message="galat" />

    <div class="card filter-card">
      <div class="filter-grid">
        <BaseInput v-model="filter.search" label="Cari alat" placeholder="Cari kode atau nama alat..." />

        <BaseSelect v-model="filter.kategori_id" label="Kategori" :options="opsiKategori"
          placeholder="Semua kategori" />

        <BaseSelect v-model="filter.kondisi" label="Kondisi" :options="opsiKondisi" placeholder="Semua kondisi" />
      </div>
    </div>

    <div class="card table-card">
      <div v-if="loading" class="memuat">
        Memuat data alat...
      </div>

      <EmptyState v-else-if="!daftarAlat.length && !galat" title="Data alat tidak ditemukan"
        description="Belum ada data alat yang sesuai dengan pencarian." />

      <div v-else-if="daftarAlat.length" class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Kode</th>
              <th>Nama alat</th>
              <th>Kategori</th>
              <th>Lokasi</th>
              <th>Tersedia</th>
              <th>Kondisi</th>
              <th>Aksi</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="alat in daftarAlat" :key="alat.id">
              <td>
                <code>{{ alat.kode }}</code>
              </td>

              <td>
                <div class="nama-alat">
                  <strong>{{ alat.nama }}</strong>
                  <small v-if="alat.merek">
                    {{ alat.merek }}
                  </small>
                </div>
              </td>

              <td>
                {{ alat.kategori?.nama ?? '–' }}
              </td>

              <td>
                {{ alat.lokasi || '–' }}
              </td>

              <td :class="{
                'stok-habis': Number(alat.jumlah_tersedia) === 0,
              }">
                <strong>{{ alat.jumlah_tersedia }}</strong>
                / {{ alat.jumlah_total }}
              </td>

              <td>
                <StatusBadge :value="alat.kondisi" />
              </td>

              <button type="button" class="btn-ubah" @click="router.push(`/alat/${alat.id}`)">
                Detail
              </button>

              <td>
                <div class="action-buttons">
                  <button type="button" class="btn-ubah" @click="ubah(alat)">
                    Ubah
                  </button>

                  <button v-if="auth.isAdmin" type="button" class="btn-hapus" @click="hapus(alat)">
                    Hapus
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <PaginationBar v-if="!loading && daftarAlat.length && meta.last_page > 1" :meta="meta" @change="gantiHalaman" />
    </div>
  </div>
  <ConfirmDialog v-model="dialogHapusTerbuka" title="Hapus Alat?"
    :message="`Apakah kamu yakin ingin menghapus alat ${alatDipilih?.nama ?? ''}?`" confirm-text="Ya, Hapus"
    :loading="menghapus" @confirm="konfirmasiHapus" />
</template>

<style scoped>
.filter-card {
  margin-bottom: var(--space-4);
  padding: var(--space-4);
}

.filter-grid {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: var(--space-3);
}

.table-card {
  padding: var(--space-4);
}

.table-wrapper {
  width: 100%;
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

th,
td {
  padding: 14px 12px;
  border-bottom: 1px solid var(--color-border);
  white-space: nowrap;
}

th {
  color: var(--color-text-secondary);
  font-size: 13px;
  font-weight: 600;
}

td {
  font-size: 14px;
}

.nama-alat {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nama-alat small {
  color: var(--color-text-secondary);
}

.stok-habis {
  color: #dc2626;
}

.action-buttons {
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-ubah,
.btn-hapus {
  border: none;
  border-radius: var(--radius-sm);
  padding: 7px 12px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.btn-ubah {
  background: var(--color-surface);
  color: var(--color-text);
  border: 1px solid var(--color-border);
}

.btn-hapus {
  background: #fee2e2;
  color: #b91c1c;
}

.btn-ubah:hover {
  opacity: 0.8;
}

.btn-hapus:hover {
  background: #fecaca;
}

.memuat {
  padding: 32px;
  text-align: center;
  color: var(--color-text-secondary);
}

code {
  font-size: 13px;
}

@media (max-width: 768px) {
  .filter-grid {
    grid-template-columns: 1fr;
  }
}
</style>
