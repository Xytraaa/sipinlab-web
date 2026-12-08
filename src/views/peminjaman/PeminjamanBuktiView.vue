<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getPeminjaman } from '@/services/peminjamanService'
import { pesanGalat } from '@/utils/errors'
import { formatTanggal } from '@/utils/format'
import BaseButton from '@/components/base/BaseButton.vue'
import AlertMessage from '@/components/base/AlertMessage.vue'

const route = useRoute()
const router = useRouter()

const peminjaman = ref(null)
const loading = ref(false)
const galat = ref('')

async function muatBukti() {
    loading.value = true
    galat.value = ''

    try {
        const hasil = await getPeminjaman({
            search: route.params.kode,
            per_page: 100,
        })

        peminjaman.value = hasil.data.find(
            (item) => item.kode === route.params.kode,
        )

        if (!peminjaman.value) {
            galat.value = 'Data peminjaman tidak ditemukan.'
        }
    } catch (error) {
        galat.value = pesanGalat(error)
    } finally {
        loading.value = false
    }
}

function cetak() {
    window.print()
}

onMounted(muatBukti)
</script>

<template>
    <div class="bukti-page">
        <div class="page-header no-print">
            <div>
                <h1>Bukti Peminjaman</h1>
                <p>Ringkasan transaksi peminjaman alat laboratorium.</p>
            </div>

            <div class="bukti-actions">
                <BaseButton variant="secondary" @click="router.back()">
                    Kembali
                </BaseButton>

                <BaseButton v-if="peminjaman" @click="cetak">
                    Cetak Bukti
                </BaseButton>
            </div>
        </div>

        <AlertMessage v-if="galat" :message="galat" />

        <div v-if="loading" class="card status-message">
            Memuat bukti peminjaman...
        </div>

        <article v-else-if="peminjaman" class="card bukti-card">
            <header class="bukti-header">
                <div>
                    <h2>SIPINLAB</h2>
                    <p>Sistem Informasi Peminjaman Alat Laboratorium</p>
                </div>

                <div class="bukti-label">
                    <strong>BUKTI PEMINJAMAN</strong>
                    <span>{{ peminjaman.kode }}</span>
                </div>
            </header>

            <div class="bukti-divider"></div>

            <section class="bukti-section">
                <h3>Informasi Peminjam</h3>

                <div class="bukti-grid">
                    <div>
                        <span>Nama peminjam</span>
                        <strong>{{ peminjaman.nama_peminjam }}</strong>
                    </div>

                    <div>
                        <span>NIM</span>
                        <strong>{{ peminjaman.nim }}</strong>
                    </div>
                </div>
            </section>

            <section class="bukti-section">
                <h3>Informasi Peminjaman</h3>

                <table class="bukti-table">
                    <tbody>
                        <tr>
                            <th>Kode peminjaman</th>
                            <td>{{ peminjaman.kode }}</td>
                        </tr>
                        <tr>
                            <th>Nama alat</th>
                            <td>{{ peminjaman.alat?.nama || '–' }}</td>
                        </tr>
                        <tr>
                            <th>Jumlah</th>
                            <td>{{ peminjaman.jumlah }} unit</td>
                        </tr>
                        <tr>
                            <th>Tanggal pinjam</th>
                            <td>{{ formatTanggal(peminjaman.tanggal_pinjam) }}</td>
                        </tr>
                        <tr>
                            <th>Rencana kembali</th>
                            <td>{{ formatTanggal(peminjaman.tanggal_kembali_rencana) }}</td>
                        </tr>
                        <tr>
                            <th>Tanggal dikembalikan</th>
                            <td>
                                {{ peminjaman.tanggal_kembali
                                    ? formatTanggal(peminjaman.tanggal_kembali)
                                    : 'Belum dikembalikan' }}
                            </td>
                        </tr>
                        <tr>
                            <th>Status</th>
                            <td>{{ peminjaman.status }}</td>
                        </tr>
                        <tr>
                            <th>Catatan</th>
                            <td>{{ peminjaman.catatan || '–' }}</td>
                        </tr>
                    </tbody>
                </table>
            </section>

            <footer class="bukti-footer">
                <p>
                    Bukti ini merupakan ringkasan transaksi peminjaman yang tercatat
                    pada sistem SIPINLAB.
                </p>
                <span>Dicetak pada {{ new Date().toLocaleDateString('id-ID') }}</span>
            </footer>
        </article>
    </div>
</template>

<style scoped>
.bukti-page {
    max-width: 900px;
    margin: 0 auto;
}

.bukti-actions {
    display: flex;
    gap: var(--space-2);
}

.status-message {
    padding: var(--space-5);
}

.bukti-card {
    padding: 36px;
}

.bukti-header {
    display: flex;
    justify-content: space-between;
    gap: 24px;
    align-items: flex-start;
}

.bukti-header h2 {
    margin: 0 0 6px;
    font-size: 24px;
}

.bukti-header p,
.bukti-footer p {
    color: var(--color-text-muted);
    margin: 0;
}

.bukti-label {
    display: flex;
    flex-direction: column;
    gap: 6px;
    text-align: right;
}

.bukti-label span {
    color: var(--color-text-muted);
}

.bukti-divider {
    border-top: 2px solid var(--color-border);
    margin: 24px 0;
}

.bukti-section {
    margin-bottom: 28px;
}

.bukti-section h3 {
    margin: 0 0 16px;
    font-size: 16px;
}

.bukti-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
}

.bukti-grid div {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.bukti-grid span {
    color: var(--color-text-muted);
    font-size: 13px;
}

.bukti-table {
    width: 100%;
    border-collapse: collapse;
}

.bukti-table th,
.bukti-table td {
    padding: 12px;
    border-bottom: 1px solid var(--color-border);
    text-align: left;
}

.bukti-table th {
    width: 38%;
    font-weight: 600;
}

.bukti-footer {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    border-top: 1px solid var(--color-border);
    padding-top: 18px;
    font-size: 12px;
    color: var(--color-text-muted);
}

@media (max-width: 600px) {
    .bukti-card {
        padding: 20px;
    }

    .bukti-header,
    .bukti-footer {
        flex-direction: column;
    }

    .bukti-label {
        text-align: left;
    }

    .bukti-grid {
        grid-template-columns: 1fr;
    }

    .bukti-table th,
    .bukti-table td {
        padding: 9px 6px;
    }
}

@media print {
    @page {
        size: A4;
        margin: 18mm;
    }

    :global(body) {
        background: white !important;
        color: black !important;
    }

    :global(.sidebar),
    :global(.topbar),
    :global(.app-sidebar),
    :global(.app-topbar) {
        display: none !important;
    }

    :global(.app-main),
    :global(.main-content),
    :global(.content-wrapper) {
        margin: 0 !important;
        padding: 0 !important;
        width: 100% !important;
    }

    .no-print {
        display: none !important;
    }

    .bukti-page {
        max-width: none;
        margin: 0;
    }

    .bukti-card {
        border: 0 !important;
        box-shadow: none !important;
        padding: 0 !important;
    }

    .bukti-table th,
    .bukti-table td {
        color: black !important;
    }
}
</style>
