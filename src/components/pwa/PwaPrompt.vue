<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRegisterSW } from 'virtual:pwa-register/vue'

const {
    offlineReady,
    needRefresh,
    updateServiceWorker,
} = useRegisterSW()

const promptPasang = ref(null)
const aplikasiTerpasang = ref(false)

const tangkapPrompt = (event) => {
    event.preventDefault()
    promptPasang.value = event
}

const pasangAplikasi = async () => {
    if (!promptPasang.value) return

    const event = promptPasang.value
    promptPasang.value = null

    await event.prompt()

    const pilihan = await event.userChoice

    if (pilihan.outcome === 'accepted') {
        aplikasiTerpasang.value = true
    }
}

const tutupPesan = () => {
    offlineReady.value = false
    needRefresh.value = false
}

onMounted(() => {
    window.addEventListener('beforeinstallprompt', tangkapPrompt)

    window.addEventListener('appinstalled', () => {
        aplikasiTerpasang.value = true
        promptPasang.value = null
    })
})

onBeforeUnmount(() => {
    window.removeEventListener('beforeinstallprompt', tangkapPrompt)
})
</script>

<template>
    <div v-if="offlineReady || needRefresh || promptPasang" class="pwa-prompt" role="status">
        <div class="pwa-content">
            <template v-if="needRefresh">
                <strong>Versi baru SIPINLAB tersedia.</strong>
                <p>Perbarui aplikasi untuk menggunakan versi terbaru.</p>

                <button @click="updateServiceWorker(true)">
                    Muat ulang
                </button>
            </template>

            <template v-else-if="offlineReady">
                <strong>SIPINLAB siap digunakan secara offline.</strong>
                <p>Aplikasi berhasil disiapkan untuk penggunaan offline.</p>

                <button @click="tutupPesan">Tutup</button>
            </template>

            <template v-else-if="promptPasang && !aplikasiTerpasang">
                <strong>Pasang aplikasi SIPINLAB</strong>
                <p>Tambahkan SIPINLAB ke perangkat agar lebih mudah diakses.</p>

                <button @click="pasangAplikasi">
                    Pasang aplikasi
                </button>
            </template>
        </div>
    </div>
</template>

<style scoped>
.pwa-prompt {
    position: fixed;
    right: 20px;
    bottom: 20px;
    z-index: 1001;
    width: min(360px, calc(100% - 40px));
    padding: 18px;
    border: 1px solid #e5e7eb;
    border-radius: 12px;
    background: white;
    color: #1f2937;
    box-shadow: 0 8px 24px rgb(0 0 0 / 12%);
}

.pwa-content p {
    margin: 8px 0 14px;
    font-size: 14px;
    line-height: 1.5;
    color: #6b7280;
}

.pwa-content button {
    padding: 9px 14px;
    border: 0;
    border-radius: 7px;
    background: #0e7c66;
    color: white;
    font-weight: 600;
    cursor: pointer;
}

@media (max-width: 480px) {
    .pwa-prompt {
        right: 12px;
        bottom: 12px;
        width: calc(100% - 24px);
    }
}
</style>
