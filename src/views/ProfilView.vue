<script setup>
const user = {
    name: 'Admin Laboratorium',
    role: 'Administrator',
    email: 'admin@sipinlab.test',
}
</script>

<template>
  <section class="profil">
    <h1>Profil Pengguna</h1>
    <p>Informasi akun pengguna SIPINLAB.</p>

    <div class="profil-card">
      <div class="avatar">
        {{ user.name.charAt(0) }}
      </div>

      <div class="detail">
        <h2>{{ user.name }}</h2>
        <p>{{ user.role }}</p>
        <p>{{ user.email }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.profil h1 {
    font-size: 24px;
    margin-bottom: 8px;
}

.profil>p {
    color: var(--color-text-muted);
    margin-bottom: 24px;
}

.profil-card {
    display: flex;
    align-items: center;
    gap: 20px;
    max-width: 500px;
    padding: 24px;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
}

.avatar {
    width: 64px;
    height: 64px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--color-primary-soft);
    color: var(--color-primary);
    font-size: 24px;
    font-weight: 700;
}

.detail h2 {
    margin-bottom: 6px;
}

.detail p {
    color: var(--color-text-muted);
    margin-top: 4px;
}
</style>
