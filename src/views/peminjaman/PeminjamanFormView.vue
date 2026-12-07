<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToastStore } from '@/stores/toast'
import { getAlat } from '@/services/alatService'
import { createPeminjaman } from '@/services/peminjamanService'
import { galatValidasi, pesanGalat } from '@/utils/errors'
import { tanggalInput } from '@/utils/format'

import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import BaseSelect from '@/components/base/BaseSelect.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

const router = useRouter()
const toast = useToastStore()

const daftarAlat = ref([])

const form = reactive({
  alat_id: '',
  nama_peminjam: '',
  nim: '',
  jumlah: 1,
  tanggal_pinjam: tanggalInput(),
  tanggal_kembali_rencana: tanggalInput(3),
  catatan: '',
})

const errors = ref({})
const galat = ref('')
const menyimpan = ref(false)

// Hanya alat yang memiliki stok dan tidak rusak berat
const opsiAlat = computed(() =>
  daftarAlat.value
    .filter((a) => a.kondisi !== 'rusak_berat')
    .map((a) => ({
      value: a.id,
      label: `${a.kode} – ${a.nama} (tersedia ${a.jumlah_tersedia})`,
    })),
)

// Mendapatkan informasi alat yang dipilih
const alatTerpilih = computed(() =>
  daftarAlat.value.find((a) => a.id === form.alat_id),
)

async function simpan() {
  galat.value = ''
  errors.value = {}

  // Validasi jumlah peminjaman berdasarkan stok tersedia
  if (
    alatTerpilih.value &&
    Number(form.jumlah) > alatTerpilih.value.jumlah_tersedia
  ) {
    errors.value = {
      jumlah: `Maksimal ${alatTerpilih.value.jumlah_tersedia} unit.`,
    }
    return
  }

  menyimpan.value = true

  try {
    const hasil = await createPeminjaman({
      ...form,
      jumlah: Number(form.jumlah),
    })

    toast.success(`${hasil.message} Kode: ${hasil.data.kode}`)
    router.push({ name: 'peminjaman' })
  } catch (error) {
    errors.value = galatValidasi(error)

    if (!Object.keys(errors.value).length) {
      galat.value = pesanGalat(error)
    }
  } finally {
    menyimpan.value = false
  }
}

onMounted(async () => {
  try {
    // Mengambil alat yang masih memiliki stok
    const hasil = await getAlat({
      tersedia: 1,
      per_page: 100,
    })

    daftarAlat.value = hasil.data
  } catch (error) {
    galat.value = pesanGalat(error)
  }
})
</script>

<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Catat Peminjaman</h1>
        <p>Stok alat akan berkurang otomatis setelah disimpan.</p>
      </div>
    </div>

    <form class="card form-card" novalidate @submit.prevent="simpan">
      <AlertMessage :message="galat" />

      <div class="form-grid">
        <BaseSelect v-model="form.alat_id" class="full" label="Alat" :options="opsiAlat"
          placeholder="Pilih alat yang dipinjam" :error="errors.alat_id" required />

        <div v-if="alatTerpilih" class="full stok-info">
          Lokasi: <strong>{{ alatTerpilih.lokasi }}</strong>
          · Unit tersedia:
          <strong>{{ alatTerpilih.jumlah_tersedia }}</strong>
          dari {{ alatTerpilih.jumlah_total }}
        </div>

        <BaseInput v-model="form.nama_peminjam" label="Nama peminjam" :error="errors.nama_peminjam" required />

        <BaseInput v-model="form.nim" label="NIM" :error="errors.nim" required />

        <BaseInput v-model="form.jumlah" label="Jumlah unit" type="number" :error="errors.jumlah" required />

        <div></div>

        <BaseInput v-model="form.tanggal_pinjam" label="Tanggal pinjam" type="date" :error="errors.tanggal_pinjam"
          required />

        <BaseInput v-model="form.tanggal_kembali_rencana" label="Rencana kembali" type="date"
          :error="errors.tanggal_kembali_rencana" required />

        <BaseInput v-model="form.catatan" class="full" label="Catatan" type="textarea"
          placeholder="Contoh: Praktikum Biologi Dasar kelompok 3" />
      </div>

      <div class="form-actions">
        <BaseButton type="button" variant="secondary" @click="router.back()">
          Batal
        </BaseButton>

        <BaseButton type="submit" :loading="menyimpan">
          Simpan Peminjaman
        </BaseButton>
      </div>
    </form>
  </div>
</template>

<style scoped>
.form-card {
  max-width: 760px;
}

.stok-info {
  background: var(--color-primary-soft);
  color: var(--color-primary-hover);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
}
</style>
