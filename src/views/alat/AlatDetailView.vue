<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import api from '@/services/api'
import { pesanGalat } from '@/utils/errors'

import BaseButton from '@/components/base/BaseButton.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

const route = useRoute()
const router = useRouter()

const alat = ref(null)
const riwayat = ref([])
const loading = ref(true)
const galat = ref('')

async function muatDetail() {
    loading.value = true
    galat.value = ''

    try {
        const response = await api.get(`/alat/${route.params.id}`)
        const hasil = response.data.data ?? response.data

        alat.value = hasil

        const peminjamanResponse = await api.get('/peminjaman', {
            params: {
                search: hasil.kode,
                per_page: 100,
            },
        })

        const dataPeminjaman =
            peminjamanResponse.data.data ?? peminjamanResponse.data

        riwayat.value = Array.isArray(dataPeminjaman)
            ? dataPeminjaman
            : dataPeminjaman.data ?? []
    } catch (error) {
        galat.value = pesanGalat(error)
    } finally {
        loading.value = false
    }
}

function kembali() {
    router.push('/alat')
}

onMounted(muatDetail)
</script>

<template>
    <div>
        <div class="page-header">
            <div>
                <h1>Detail Alat</h1>
                <p>Informasi lengkap dan riwayat peminjaman alat.</p>
            </div>

            <BaseButton variant="secondary" @click="kembali">
                Kembali
            </BaseButton>
        </div>

        <AlertMessage :message="galat" />

        <div v-if="loading" class="card loading">
            Memuat detail alat...
        </div>

        <template v-else-if="alat">
            <section class="card detail-card">
                <div class="section-heading">
                    <div>
                        <h2>Informasi Alat</h2>
                        <p>Data lengkap alat laboratorium.</p>
                    </div>
                    <StatusBadge :value="alat.kondisi" />
                </div>

                <div class="detail-grid">
                    <div class="detail-item">
                        <span>Kode alat</span>
                        <strong>{{ alat.kode || '–' }}</strong>
                    </div>

                    <div class="detail-item">
                        <span>Nama alat</span>
                        <strong>{{ alat.nama || '–' }}</strong>
                    </div>

                    <div class="detail-item">
                        <span>Kategori</span>
                        <strong>{{ alat.kategori?.nama || '–' }}</strong>
                    </div>

                    <div class="detail-item">
                        <span>Merek</span>
                        <strong>{{ alat.merek || '–' }}</strong>
                    </div>

                    <div class="detail-item">
                        <span>Lokasi</span>
                        <strong>{{ alat.lokasi || '–' }}</strong>
                    </div>

                    <div class="detail-item">
                        <span>Kondisi</span>
                        <strong>{{ alat.kondisi || '–' }}</strong>
                    </div>

                    <div class="detail-item">
                        <span>Jumlah total</span>
                        <strong>{{ alat.jumlah_total ?? 0 }} unit</strong>
                    </div>

                    <div class="detail-item">
                        <span>Jumlah tersedia</span>
                        <strong>{{ alat.jumlah_tersedia ?? 0 }} unit</strong>
                    </div>

                    <div class="detail-item">
                        <span>Jumlah dipinjam</span>
                        <strong>
                            {{ Number(alat.jumlah_total || 0) - Number(alat.jumlah_tersedia || 0) }} unit
                        </strong>
                    </div>
                </div>

                <div class="keterangan">
                    <span>Keterangan</span>
                    <p>{{ alat.keterangan || 'Tidak ada keterangan.' }}</p>
                </div>
            </section>

            <section class="card history-card">
                <div class="section-heading">
                    <div>
                        <h2>Riwayat Peminjaman</h2>
                        <p>Daftar peminjaman yang berkaitan dengan alat ini.</p>
                    </div>
                    <span class="total">{{ riwayat.length }} data</span>
                </div>

                <div v-if="riwayat.length === 0" class="empty-state">
                    Belum ada riwayat peminjaman untuk alat ini.
                </div>

                <div v-else class="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Informasi</th>
                                <th>Peminjam</th>
                                <th>Tanggal pinjam</th>
                                <th>Tanggal kembali</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr v-for="item in riwayat" :key="item.id">
                                <td>
                                    <strong>{{ item.kode_peminjaman || item.kode || `#${item.id}` }}</strong>
                                </td>
                                <td>
                                    {{ item.user?.name || item.peminjam?.name || item.nama_peminjam || '–' }}
                                </td>
                                <td>{{ item.tanggal_pinjam || '–' }}</td>
                                <td>{{ item.tanggal_kembali || '–' }}</td>
                                <td>
                                    <span class="status-text">
                                        {{ item.status || '–' }}
                                    </span>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>
        </template>
    </div>
</template>

<style scoped>
.detail-card,
.history-card {
    padding: var(--space-4);
    margin-bottom: var(--space-4);
}

.section-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--space-3);
    margin-bottom: var(--space-4);
}

.section-heading h2 {
    margin: 0 0 6px;
    font-size: 17px;
}

.section-heading p {
    margin: 0;
    color: var(--color-text-secondary);
    font-size: 13px;
}

.detail-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--space-4);
}

.detail-item {
    display: flex;
    flex-direction: column;
    gap: 7px;
    padding: var(--space-3);
    background: var(--color-bg);
    border-radius: var(--radius-md);
}

.detail-item span,
.keterangan span {
    color: var(--color-text-secondary);
    font-size: 13px;
}

.detail-item strong {
    font-size: 14px;
}

.keterangan {
    margin-top: var(--space-4);
    padding-top: var(--space-3);
    border-top: 1px solid var(--color-border);
}

.keterangan p {
    margin-bottom: 0;
    font-size: 14px;
}

.total {
    color: var(--color-text-secondary);
    font-size: 13px;
}

.table-wrapper {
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
    font-size: 13px;
}

th {
    color: var(--color-text-secondary);
    font-weight: 600;
}

.status-text {
    text-transform: capitalize;
}

.empty-state,
.loading {
    padding: 32px;
    text-align: center;
    color: var(--color-text-secondary);
}

@media (max-width: 768px) {
    .detail-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 480px) {
    .detail-grid {
        grid-template-columns: 1fr;
    }
}
</style>
