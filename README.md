# SIPINLAB – Sistem Informasi Peminjaman Alat Laboratorium

## Demo

- **Aplikasi:** (https://sipinlab-web-three.vercel.app/)
- **API:** Belum di-deploy ke layanan publik.

## Akun Uji

- **Admin:** admin@sipinlab.test
- **Password:** password

## Teknologi

- Vue.js 3
- Vite
- Vue Router
- Pinia
- Axios
- Laravel API
- MySQL / TiDB Cloud

## Menjalankan Proyek Secara Lokal

1. Clone repositori.
2. Masuk ke folder proyek.
3. Pasang dependensi:

   ```bash
   npm install
   ```

4. Atur alamat API pada berkas `.env`:

   ```env
   VITE_API_URL=http://127.0.0.1:8000/api
   ```

5. Jalankan aplikasi:

   ```bash
   npm run dev
   ```

## Catatan

Frontend dapat di-deploy melalui Vercel. Backend belum tersedia pada hosting publik sehingga fitur yang membutuhkan API harus dijalankan dengan backend lokal.
