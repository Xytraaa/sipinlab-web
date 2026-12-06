<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AppIcon from '@/components/base/AppIcon.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'

defineProps({
    title: {
        type: String,
        default: '',
    },
})

const emit = defineEmits(['toggle-menu'])

const auth = useAuthStore()
const router = useRouter()

async function keluar() {
    await auth.logout()
    router.push({ name: 'login' })
}
</script>

<template>
    <header class="topbar">
        <button class="menu-btn" aria-label="Buka menu" @click="emit('toggle-menu')">
            <AppIcon name="menu" />
        </button>

        <h2 class="title">
            {{ title }}
        </h2>

        <div class="user">
            <div class="user-info">
                <strong>{{ auth.user?.name }}</strong>
                <StatusBadge v-if="auth.user" :value="auth.user.role" />
            </div>

            <div class="avatar" aria-hidden="true">
                {{ auth.initials }}
            </div>>

            <button class="logout" title="Keluar" @click="keluar">
                <AppIcon name="logout" />
                <span>Keluar</span>
            </button>
        </div>
    </header>
</template>

<style scoped>
.topbar {
    min-height: 76px;
    padding: 12px 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    background: var(--color-surface, #ffffff);
    border-bottom: 1px solid var(--color-border, #e5e7eb);
}

.topbar-left,
.topbar-right {
    display: flex;
    align-items: center;
    gap: 16px;
}

.page-heading {
    display: flex;
    flex-direction: column;
    gap: 5px;
}

.page-title {
    margin: 0;
    font-size: 18px;
    font-weight: 700;
    color: var(--color-text, #1f2937);
}

.breadcrumb {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    font-size: 12px;
    color: var(--color-text-muted, #6b7280);
}

.breadcrumb-separator {
    color: var(--color-text-muted, #9ca3af);
}

.menu-button {
    display: none;
    width: 38px;
    height: 38px;
    border: 1px solid var(--color-border, #e5e7eb);
    border-radius: 8px;
    background: transparent;
    color: var(--color-text, #1f2937);
    font-size: 20px;
    cursor: pointer;
}

.user-info {
    display: flex;
    align-items: center;
    gap: 10px;
}

.avatar {
    width: 40px;
    height: 40px;
    min-width: 40px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--color-primary);
    color: white;
    font-size: var(--font-size-sm);
    font-weight: 700;
}

.user-details {
    display: flex;
    flex-direction: column;
    gap: 3px;
}

.user-name {
    font-size: 13px;
    font-weight: 600;
    color: var(--color-text, #1f2937);
}

.user-role {
    font-size: 11px;
    color: var(--color-text-muted, #6b7280);
}

.logout-button {
    padding: 9px 14px;
    border: 1px solid var(--color-border, #e5e7eb);
    border-radius: 8px;
    background: transparent;
    color: var(--color-text, #374151);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
}

.logout-button:hover {
    background: var(--color-background, #f3f4f6);
}

@media (max-width: 768px) {
    .topbar {
        padding: 12px 16px;
    }

    .menu-button {
        display: block;
    }

    .user-details {
        display: none;
    }
}

@media (max-width: 480px) {
    .topbar {
        gap: 10px;
    }

    .topbar-left,
    .topbar-right {
        gap: 10px;
    }

    .page-title {
        font-size: 16px;
    }

    .breadcrumb {
        font-size: 10px;
    }

    .logout-button {
        padding: 8px 10px;
    }
}
</style>
