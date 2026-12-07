<script setup>
import { onMounted, reactive, ref } from 'vue'

import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'

import {
  createKategori,
  deleteKategori,
  getKategori,
  updateKategori,
} from '@/services/kategoriService'

import { galatValidasi, pesanGalat } from '@/utils/errors'

import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'
import ConfirmDialog from '@/components/base/ConfirmDialog.vue'

const auth = useAuthStore()
const toast = useToastStore()
const dialogHapusTerbuka = ref(false)
const kategoriDipilih = ref(null)
const menghapus = ref(false)

const daftar = ref([])
const loading = ref(true)
const galat = ref('')
const errors = ref({})
const menyimpan = ref(false)

const form = reactive({
  id: null,
  nama: '',
  deskripsi: '',
})

async function muat() {
  loading.value = true
  galat.value = ''

  try {
    const hasil = await getKategori()
    daftar.value = hasil
  } catch (error) {
    galat.value = pesanGalat(error)
  } finally {
    loading.value = false
  }
}

function pilihUntukDiubah(kategori) {
  form.id = kategori.id
  form.nama = kategori.nama
  form.deskripsi = kategori.deskripsi ?? ''
  errors.value = {}
  galat.value = ''
}

function batal() {
  form.id = null
  form.nama = ''
  form.deskripsi = ''
  errors.value = {}
  galat.value = ''
}

async function simpan() {
  errors.value = {}
  galat.value = ''

  if (!form.nama.trim()) {
    errors.value = {
      nama: 'Nama kategori wajib diisi.',
    }
    return
  }

  menyimpan.value = true

  try {
    const payload = {
      nama: form.nama.trim(),
      deskripsi: form.deskripsi,
    }

    const hasil = form.id
      ? await updateKategori(form.id, payload)
      : await createKategori(payload)

    toast.success(hasil.message)

    batal()
    await muat()
  } catch (error) {
    errors.value = galatValidasi(error)

    if (!Object.keys(errors.value).length) {
      toast.error(pesanGalat(error))
    }
  } finally {
    menyimpan.value = false
  }
}

function hapus(kategori) {
  kategoriDipilih.value = kategori
  dialogHapusTerbuka.value = true
}

async function konfirmasiHapus() {
  if (!kategoriDipilih.value || menghapus.value) return

  menghapus.value = true

  try {
    const hasil = await deleteKategori(kategoriDipilih.value.id)

    toast.success(hasil.message || 'Kategori berhasil dihapus.')

    if (form.id === kategoriDipilih.value.id) {
      batal()
    }

    dialogHapusTerbuka.value = false
    kategoriDipilih.value = null

    await muat()
  } catch (error) {
    toast.error(pesanGalat(error))
    dialogHapusTerbuka.value = false
    kategoriDipilih.value = null
  } finally {
    menghapus.value = false
  }
}

onMounted(() => {
  muat()
})
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Data Kategori</h1>
        <p>Kelola kategori alat laboratorium.</p>
      </div>
    </div>

    <AlertMessage :message="galat" />

    <div class="kategori-layout">
      <section class="card form-card">
        <div class="card-heading">
          <h2>{{ form.id ? 'Ubah Kategori' : 'Tambah Kategori' }}</h2>
          <p>
            Isi informasi kategori alat di bawah ini.
          </p>
        </div>

        <form @submit.prevent="simpan" novalidate>
          <BaseInput v-model="form.nama" label="Nama kategori" placeholder="Contoh: Mikroskop" :error="errors.nama"
            required />

          <BaseInput v-model="form.deskripsi" label="Deskripsi" type="textarea"
            placeholder="Deskripsi kategori (opsional)" :error="errors.deskripsi" />

          <div class="form-actions">
            <BaseButton v-if="form.id" type="button" variant="secondary" @click="batal">
              Batal
            </BaseButton>

            <BaseButton type="submit" :loading="menyimpan">
              {{ form.id ? 'Simpan Perubahan' : 'Tambah Kategori' }}
            </BaseButton>
          </div>
        </form>
      </section>

      <section class="card table-card">
        <div class="card-heading">
          <div>
            <h2>Daftar Kategori</h2>
            <p>{{ daftar.length }} kategori tersedia</p>
          </div>
        </div>

        <div v-if="loading" class="loading-state">
          Memuat data kategori...
        </div>

        <div v-else-if="daftar.length === 0" class="empty-state">
          <strong>Belum ada kategori</strong>
          <p>Tambahkan kategori melalui formulir.</p>
        </div>

        <div v-else class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Nama kategori</th>
                <th>Deskripsi</th>
                <th>Jumlah alat</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="kategori in daftar" :key="kategori.id">
                <td>
                  <strong>{{ kategori.nama }}</strong>
                </td>

                <td>
                  {{ kategori.deskripsi || '–' }}
                </td>

                <td>
                  {{ kategori.jumlah_alat ?? 0 }}
                </td>

                <td>
                  <div class="action-buttons">
                    <button type="button" class="btn-ubah" @click="pilihUntukDiubah(kategori)">
                      Ubah
                    </button>

                    <button v-if="auth.isAdmin" type="button" class="btn-hapus" @click="hapus(kategori)">
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  </div>
  <ConfirmDialog v-model="dialogHapusTerbuka" title="Hapus Kategori?"
    :message="`Apakah kamu yakin ingin menghapus kategori ${kategoriDipilih?.nama ?? ''}?`" confirm-text="Ya, Hapus"
    :loading="menghapus" @confirm="konfirmasiHapus" />
</template>

<style scoped>
.kategori-layout {
  display: grid;
  grid-template-columns: minmax(260px, 0.8fr) minmax(0, 1.6fr);
  gap: var(--space-4);
  align-items: start;
}

.form-card,
.table-card {
  padding: var(--space-4);
}

.card-heading {
  margin-bottom: var(--space-4);
}

.card-heading h2 {
  margin: 0 0 6px;
  font-size: 17px;
}

.card-heading p {
  margin: 0;
  color: var(--color-text-secondary);
  font-size: 13px;
}

.form-card form {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
  margin-top: var(--space-2);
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
  font-size: 13px;
}

th {
  color: var(--color-text-secondary);
  font-weight: 600;
  white-space: nowrap;
}

td {
  color: var(--color-text);
}

.action-buttons {
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-ubah,
.btn-hapus {
  padding: 7px 12px;
  border: none;
  border-radius: var(--radius-sm);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.btn-ubah {
  color: var(--color-text);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
}

.btn-hapus {
  color: #b91c1c;
  background: #fee2e2;
}

.loading-state,
.empty-state {
  padding: 32px 16px;
  text-align: center;
  color: var(--color-text-secondary);
}

.empty-state p {
  margin-bottom: 0;
}

@media (max-width: 900px) {
  .kategori-layout {
    grid-template-columns: 1fr;
  }
}
</style>
