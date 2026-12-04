<script setup>
import { ref } from 'vue'
import BaseButton from '@/components/base/BaseButton.vue'
import BaseInput from '@/components/base/BaseInput.vue'
import StatusBadge from '@/components/base/StatusBadge.vue'
import StatCard from '@/components/base/StatCard.vue'

const nama = ref('Kurnia Gilang Atmojo')
const email = ref('')
const catatan = ref('')
</script>

<template>
  <main class="design-system">
    <header class="page-header">
      <div>
        <h1>Design System</h1>
        <p>Komponen dasar antarmuka SIPINLAB</p>
      </div>
    </header>

    <section class="card section">
      <h2 class="card-title">
        BaseButton
      </h2>
      <div class="samples">
        <BaseButton variant="primary">
          Primary
        </BaseButton>
        <BaseButton variant="secondary">
          Secondary
        </BaseButton>
        <BaseButton variant="danger">
          Danger
        </BaseButton>
        <BaseButton variant="ghost">
          Ghost
        </BaseButton>
      </div>

      <h3>Ukuran tombol</h3>
      <div class="samples">
        <BaseButton size="sm">
          Small
        </BaseButton>
        <BaseButton size="md">
          Medium
        </BaseButton>
        <BaseButton loading>
          Loading
        </BaseButton>
        <BaseButton disabled>
          Disabled
        </BaseButton>
      </div>
    </section>

    <section class="card section">
      <h2 class="card-title">
        BaseInput
      </h2>
      <div class="input-grid">
        <BaseInput
          v-model="nama"
          label="Nama lengkap"
          placeholder="Masukkan nama"
        />

        <BaseInput
          v-model="email"
          label="Surel"
          type="email"
          placeholder="nama@sipinlab.test"
          hint="Gunakan alamat surel yang aktif."
        />

        <BaseInput
          label="Kata sandi"
          type="password"
          placeholder="Masukkan kata sandi"
          error="Kata sandi minimal 8 karakter."
        />

        <BaseInput
          v-model="catatan"
          label="Catatan"
          type="textarea"
          placeholder="Tulis catatan..."
        />
      </div>
    </section>

    <section class="card section">
      <h2 class="card-title">
        StatusBadge
      </h2>
      <div class="samples">
        <StatusBadge value="baik" />
        <StatusBadge value="rusak_ringan" />
        <StatusBadge value="rusak_berat" />
        <StatusBadge value="dipinjam" />
        <StatusBadge value="dikembalikan" />
        <StatusBadge value="terlambat" />
        <StatusBadge value="admin" />
        <StatusBadge value="petugas" />
      </div>
    </section>

    <section class="card section">
      <h2 class="card-title">
        StatCard
      </h2>
      <div class="stat-grid">
        <StatCard
          label="Total Alat"
          :value="28"
          icon="box"
          tone="primary"
          note="Seluruh inventaris"
        />

        <StatCard
          label="Alat Tersedia"
          :value="20"
          icon="check"
          tone="success"
          note="Siap dipinjam"
        />

        <StatCard
          label="Alat Rusak"
          :value="3"
          icon="alert"
          tone="danger"
          note="Perlu pemeriksaan"
        />

        <StatCard
          label="Peminjaman"
          :value="5"
          icon="clipboard"
          tone="warning"
          note="Sedang berlangsung"
        />
      </div>
    </section>
  </main>
</template>

<style scoped>
.design-system {
  max-width: 1100px;
  margin: 0 auto;
  padding: var(--space-5);
}

.section {
  margin-bottom: var(--space-5);
}

.section h3 {
  margin: var(--space-5) 0 var(--space-3);
  font-size: var(--font-size-sm);
}

.samples {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.input-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
}

@media (max-width: 640px) {
  .input-grid,
  .stat-grid {
    grid-template-columns: 1fr;
  }
}
</style>
