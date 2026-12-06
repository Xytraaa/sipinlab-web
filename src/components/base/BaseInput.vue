<script setup>
import { computed, ref } from 'vue'

const model = defineModel({ type: [String, Number], default: '' })

const props = defineProps({
  label: { type: String, default: '' },
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  error: { type: [String, Array], default: '' },
  hint: { type: String, default: '' },
  required: { type: Boolean, default: false },
})

const showPassword = ref(false)

const inputType = computed(() => {
  if (props.type === 'password' && showPassword.value) {
    return 'text'
  }

  return props.type
})

// ID unik agar label terhubung dengan input.
const id = `input-${Math.random().toString(36).slice(2, 9)}`
</script>

<template>
  <div class="field">
    <label
      v-if="label"
      :for="id"
      class="field-label"
    >
      {{ label }}
      <span
        v-if="required"
        class="wajib"
      >*</span>
    </label>

    <textarea
      v-if="type === 'textarea'"
      :id="id"
      v-model="model"
      class="field-control"
      :class="{ invalid: error }"
      :placeholder="placeholder"
      rows="3"
    />

    <div
      v-else-if="type === 'password'"
      class="password-wrapper"
    >
      <input
        :id="id"
        v-model="model"
        class="field-control password-control"
        :class="{ invalid: error }"
        :type="inputType"
        :placeholder="placeholder"
        :required="required"
      >

      <button
        type="button"
        class="password-toggle"
        :aria-label="showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
        :title="showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
        @click="showPassword = !showPassword"
      >
        <svg
          v-if="!showPassword"
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path
            d="M2.1 12a1 1 0 0 1 0-.1C3.5 7.9 7.4 5 12 5s8.5 2.9 9.9 6.9a1 1 0 0 1 0 .2C20.5 16.1 16.6 19 12 19s-8.5-2.9-9.9-6.9Z"
          />
          <circle
            cx="12"
            cy="12"
            r="3"
          />
        </svg>

        <svg
          v-else
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="m3 3 18 18" />
          <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
          <path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c4.6 0 8.5 2.9 9.9 6.9a1 1 0 0 1 0 .2 10.8 10.8 0 0 1-3.1 4.5" />
          <path d="M6.2 6.2A10.8 10.8 0 0 0 2.1 11.9a1 1 0 0 0 0 .2A10.7 10.7 0 0 0 12 19c1.2 0 2.4-.2 3.5-.6" />
        </svg>
      </button>
    </div>

    <input
      v-else
      :id="id"
      v-model="model"
      class="field-control"
      :class="{ invalid: error }"
      :type="type"
      :placeholder="placeholder"
      :required="required"
    >

    <small
      v-if="error"
      class="field-error"
    >
      {{ Array.isArray(error) ? error[0] : error }}
    </small>

    <small
      v-else-if="hint"
      class="field-hint"
    >
      {{ hint }}
    </small>
  </div>
</template>

<style scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-weight: 600;
  font-size: var(--font-size-sm);
}

.wajib {
  color: var(--color-danger);
}

.field-control {
  width: 100%;
  min-height: 40px;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text);
  outline: none;
  transition:
    border-color 0.15s,
    box-shadow 0.15s;
}

.field-control:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-soft);
}

.field-control.invalid {
  border-color: var(--color-danger);
}

.password-wrapper {
  position: relative;
  width: 100%;
}

.password-control {
  padding-right: 44px;
}

.password-toggle {
  position: absolute;
  top: 50%;
  right: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  border: none;
  background: transparent;
  color: var(--color-text-muted);
  cursor: pointer;
  transform: translateY(-50%);
}

.password-toggle:hover {
  color: var(--color-primary);
}

.password-toggle:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: var(--radius-sm);
}

.field-error {
  color: var(--color-danger);
}

.field-hint {
  color: var(--color-text-muted);
}
</style>
