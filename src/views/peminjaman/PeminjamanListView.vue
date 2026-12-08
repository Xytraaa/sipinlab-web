<script setup>
import { onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useToastStore } from '@/stores/toast'
import {
  getPeminjaman,
  kembalikanPeminjaman,
} from '@/services/peminjamanService'
import { pesanGalat } from '@/utils/errors'
import { formatTanggal } from '@/utils/format'

import AppIcon from '@/components/base/AppIcon.vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import PaginationBar from '@/components/base/PaginationBar.vue'
import EmptyState from '@/components/base/EmptyState.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

const router = useRouter()
const toast = useToastStore()

const tabs = [
  { value: '', label: 'Semua' },
  { value: 'dipinjam', label: 'Dipinjam' },
  { value: 'terlambat', label: 'Terlambat' },
  { value: 'dikembalikan', label: 'Dikembalikan' },
]

const daftar = ref([])
const meta = ref({
  current_page: 1,
  last_page: 1,
  total: 0,
})

const filter = reactive({
  status: '',
  search: '',
  page: 1,
})

const loading = ref(false)
const galat = ref('')
const prosesId = ref(null)
const sedangUnduh = ref(false)

// Menghitung jumlah hari keterlambatan.
function hitungHariTerlambat(p) {
  // Peminjaman yang sudah dikembalikan tidak dihitung terlambat.
  if (p.status !== 'dipinjam' || !p.tanggal_kembali_rencana) {
    return 0
  }

  const [tahun, bulan, hari] = p.tanggal_kembali_rencana
    .split('-')
    .map(Number)

  const tanggalRencana = new Date(tahun, bulan - 1, hari)
  const sekarang = new Date()

  // Hilangkan komponen jam agar perhitungan hanya berdasarkan tanggal.
  tanggalRencana.setHours(0, 0, 0, 0)
  sekarang.setHours(0, 0, 0, 0)

  const selisih = sekarang.getTime() - tanggalRencana.getTime()
  const jumlahHari = Math.floor(selisih / (1000 * 60 * 60 * 24))

  return Math.max(0, jumlahHari)
}


function escapeCSV(nilai) {
  let teks = String(nilai ?? '')

  // Mencegah nilai CSV dianggap sebagai rumus spreadsheet.
  if (/^[\s]*[=+\-@]/.test(teks)) {
    teks = `'${teks}`
  }

  return `"${teks.replace(/"/g, '""')}"`
}

async function unduhCSV() {
  sedangUnduh.value = true

  try {
    const semuaData = []
    let halaman = 1
    let halamanTerakhir = 1

    // Ambil semua data sesuai tab dan pencarian aktif.
    do {
      const hasil = await getPeminjaman({
        status: filter.status,
        search: filter.search.trim(),
        page: halaman,
        per_page: 100,
      })

      semuaData.push(...hasil.data)
      halamanTerakhir = hasil.meta?.last_page || 1
      halaman++
    } while (halaman <= halamanTerakhir)

    if (semuaData.length === 0) {
      toast.error('Tidak ada data peminjaman untuk diunduh.')
      return
    }

    const judulKolom = [
      'Kode Peminjaman',
      'Nama Peminjam',
      'NIM',
      'Nama Alat',
      'Jumlah',
      'Tanggal Pinjam',
      'Rencana Kembali',
      'Tanggal Dikembalikan',
      'Terlambat (hari)',
      'Status',
    ]

    const barisData = semuaData.map((p) => [
      p.kode,
      p.nama_peminjam,
      p.nim,
      p.alat?.nama,
      p.jumlah,
      p.tanggal_pinjam,
      p.tanggal_kembali_rencana,
      p.tanggal_kembali || '',
      hitungHariTerlambat(p),
      p.status,
    ])

    const isiCSV = [
      judulKolom,
      ...barisData,
    ]
      .map((baris) => baris.map(escapeCSV).join(','))
      .join('\r\n')

    // BOM membantu Excel membaca karakter UTF-8 dengan benar.
    const blob = new Blob(
      ['\uFEFF' + isiCSV],
      { type: 'text/csv;charset=utf-8;' },
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    const sekarang = new Date()
    const tanggal =
      `${sekarang.getFullYear()}-` +
      `${String(sekarang.getMonth() + 1).padStart(2, '0')}-` +
      `${String(sekarang.getDate()).padStart(2, '0')}`

    link.href = url
    link.download = `peminjaman-${filter.status || 'semua'}-${tanggal}.csv`

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(url)

    toast.success(`${semuaData.length} data peminjaman berhasil diunduh.`)
  } catch (error) {
    toast.error(pesanGalat(error))
  } finally {
    sedangUnduh.value = false
  }
}


async function muat() {
  loading.value = true
  galat.value = ''

  try {
    const hasil = await getPeminjaman({
      ...filter,
      per_page: 8,
    })

    daftar.value = hasil.data
    meta.value = hasil.meta
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false
  }
}

function pilihTab(status) {
  filter.status = status
  filter.page = 1
  muat()
}

let penunda

watch(
  () => filter.search,
  () => {
    clearTimeout(penunda)

    penunda = setTimeout(() => {
      filter.page = 1
      muat()
    }, 400)
  },
)

async function kembalikan(p) {
  const yakin = window.confirm(
    `Catat pengembalian ${p.jumlah} unit ${p.alat.nama} dari ${p.nama_peminjam}?`,
  )

  if (!yakin) return

  prosesId.value = p.id

  try {
    const hasil = await kembalikanPeminjaman(p.id)
    toast.success(hasil.message)
    await muat()
  } catch (error) {
    toast.error(pesanGalat(error))
  } finally {
    prosesId.value = null
  }
}

onMounted(muat)
</script>

<template>
  <div>

    <div class="page-header">
      <div>
        <h1>Peminjaman</h1>
        <p>Catat dan pantau peminjaman alat.</p>
      </div>

      <div class="header-actions">
        <BaseButton variant="secondary" :loading="sedangUnduh" @click="unduhCSV">
          Unduh CSV
        </BaseButton>

        <BaseButton @click="router.push('/peminjaman/tambah')">
          <AppIcon name="plus" :size="18" />
          Catat Peminjaman
        </BaseButton>
      </div>
    </div>


    <section class="card">
      <div class="tabs" role="tablist">
        <button v-for="t in tabs" :key="t.value" type="button" role="tab" class="tab"
          :class="{ active: filter.status === t.value }" :aria-selected="filter.status === t.value"
          @click="pilihTab(t.value)">
          {{ t.label }}
        </button>
      </div>

      <div class="toolbar">
        <BaseInput v-model="filter.search" placeholder="Cari kode, nama peminjam, NIM, atau alat..." />
      </div>

      <AlertMessage :message="galat" />

      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Peminjam</th>
              <th>Alat</th>
              <th>Tgl pinjam</th>
              <th>Rencana kembali</th>
              <th>Terlambat (hari)</th>
              <th>Status</th>
              <th class="text-right">Aksi</th>
            </tr>
          </thead>

          <tbody :class="{ memuat: loading }">
            <tr v-for="p in daftar" :key="p.id">
              <td>
                <code>{{ p.kode }}</code>
              </td>

              <td>
                <strong>{{ p.nama_peminjam }}</strong>
                <div class="text-muted">{{ p.nim }}</div>
              </td>

              <td>
                {{ p.alat?.nama }}
                <span class="text-muted">× {{ p.jumlah }}</span>
              </td>

              <td class="nowrap">
                {{ formatTanggal(p.tanggal_pinjam) }}
              </td>

              <td class="nowrap">
                {{ formatTanggal(p.tanggal_kembali_rencana) }}

                <div v-if="p.tanggal_kembali" class="text-muted">
                  Kembali {{ formatTanggal(p.tanggal_kembali) }}
                </div>
              </td>

              <td>
                <span :class="{
                  'terlambat-text': hitungHariTerlambat(p) > 0,
                }">
                  {{ hitungHariTerlambat(p) }} hari
                </span>
              </td>

              <td>
                <StatusBadge :value="p.terlambat ? 'terlambat' : p.status" />
              </td>

              <td>

                <div class="actions">
                  <BaseButton variant="secondary" size="sm" @click="
                    router.push({
                      name: 'peminjaman.bukti',
                      params: { kode: p.kode },
                    })
                    ">
                    <AppIcon name="printer" :size="16" />
                    Cetak Bukti
                  </BaseButton>

                  <BaseButton v-if="p.status === 'dipinjam'" variant="secondary" size="sm" :loading="prosesId === p.id"
                    @click="kembalikan(p)">
                    <AppIcon name="undo" :size="16" />
                    Kembalikan
                  </BaseButton>
                </div>

              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <EmptyState v-if="!loading && !galat && daftar.length === 0" message="Belum ada data peminjaman." />

      <PaginationBar :meta="meta" @change="
        (halaman) => {
          filter.page = halaman
          muat()
        }
      " />
    </section>
  </div>
</template>

<style scoped>
.tabs {
  display: flex;
  gap: var(--space-1);
  border-bottom: 1px solid var(--color-border);
  margin-bottom: var(--space-4);
  overflow-x: auto;
}

.tab {
  border: 0;
  background: none;
  padding: var(--space-2) var(--space-4);
  font-weight: 600;
  color: var(--color-text-muted);
  border-bottom: 2px solid transparent;
  cursor: pointer;
  white-space: nowrap;
}

.tab.active {
  color: var(--color-primary);
  border-bottom-color: var(--color-primary);
}

.memuat {
  opacity: 0.5;
}

code {
  white-space: nowrap;
  font-size: var(--font-size-xs);
  background: var(--color-bg);
  padding: 2px 6px;
  border-radius: var(--radius-sm);
}

.terlambat-text {
  color: var(--color-danger);
  font-weight: 700;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: wrap;
}
</style>
