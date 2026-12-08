<script setup>
import { useOnlineStatus } from '@/composables/useOnlineStatus'
import AppIcon from '@/components/base/AppIcon.vue'

const { online } = useOnlineStatus()
</script>

<template>
    <div v-if="!online" class="offline" role="status">
        <AppIcon name="wifiOff" :size="18" />
        <span>
            Anda sedang luring. Data yang tampil berasal dari tembolok (cache)
            terakhir; perubahan data belum dapat disimpan.
        </span>
    </div>
</template>

<style scoped>
.offline {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 12px 16px;
    background: var(--color-warning-soft, #fff3cd);
    color: var(--color-warning, #856404);
    font-weight: 600;
    text-align: center;
}
</style>
