<script setup>
import { watch, onMounted, onUnmounted } from 'vue'
import BaseButton from './BaseButton.vue'
import AppIcon from './AppIcon.vue'

const props = defineProps({
    modelValue: {
        type: Boolean,
        default: false,
    },
    title: {
        type: String,
        default: 'Konfirmasi tindakan',
    },
    message: {
        type: String,
        default: 'Apakah kamu yakin ingin melanjutkan tindakan ini?',
    },
    confirmText: {
        type: String,
        default: 'Ya, lanjutkan',
    },
    cancelText: {
        type: String,
        default: 'Batal',
    },
    loading: {
        type: Boolean,
        default: false,
    },
})

const emit = defineEmits(['update:modelValue', 'confirm', 'cancel'])

function tutup() {
    if (props.loading) return

    emit('update:modelValue', false)
    emit('cancel')
}

function konfirmasi() {
    if (!props.loading) {
        emit('confirm')
    }
}

function tekanEscape(event) {
    if (event.key === 'Escape' && props.modelValue) {
        tutup()
    }
}

watch(
    () => props.modelValue,
    (terbuka) => {
        document.body.style.overflow = terbuka ? 'hidden' : ''
    },
)

onMounted(() => {
    document.addEventListener('keydown', tekanEscape)
})

onUnmounted(() => {
    document.removeEventListener('keydown', tekanEscape)
    document.body.style.overflow = ''
})
</script>

<template>
    <Teleport to="body">
        <Transition name="dialog">
            <div v-if="modelValue" class="dialog-overlay" @click.self="tutup">
                <section class="dialog-card" role="alertdialog" aria-modal="true" :aria-label="title">
                    <div class="dialog-icon">
                        <AppIcon name="alert" :size="24" />
                    </div>

                    <div class="dialog-content">
                        <h2>{{ title }}</h2>
                        <p>{{ message }}</p>
                    </div>

                    <div class="dialog-actions">
                        <BaseButton variant="secondary" :disabled="loading" @click="tutup">
                            {{ cancelText }}
                        </BaseButton>

                        <BaseButton variant="danger" :loading="loading" @click="konfirmasi">
                            {{ confirmText }}
                        </BaseButton>
                    </div>
                </section>
            </div>
        </Transition>
    </Teleport>
</template>

<style scoped>
.dialog-overlay {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: rgb(15 23 42 / 45%);
}

.dialog-card {
    width: 100%;
    max-width: 420px;
    padding: 24px;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    box-shadow: 0 20px 50px rgb(15 23 42 / 20%);
}

.dialog-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    margin-bottom: 16px;
    border-radius: 50%;
    color: var(--color-danger);
    background: var(--color-danger-soft);
}

.dialog-content h2 {
    margin: 0 0 8px;
    color: var(--color-text);
    font-size: 18px;
}

.dialog-content p {
    margin: 0;
    color: var(--color-text-secondary);
    font-size: 14px;
    line-height: 1.6;
}

.dialog-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 24px;
}

.dialog-enter-active,
.dialog-leave-active {
    transition: opacity 0.2s ease;
}

.dialog-enter-active .dialog-card,
.dialog-leave-active .dialog-card {
    transition: transform 0.2s ease;
}

.dialog-enter-from,
.dialog-leave-to {
    opacity: 0;
}

.dialog-enter-from .dialog-card,
.dialog-leave-to .dialog-card {
    transform: translateY(10px);
}

@media (max-width: 480px) {
    .dialog-actions {
        flex-direction: column-reverse;
    }

    .dialog-actions button {
        width: 100%;
    }
}
</style>
