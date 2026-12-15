# Sistem Pemilihan Ruangan — PPG Sekolah Pascasarjana UNP

Aplikasi web untuk pengelolaan dan pemesanan ruangan di lingkungan **PPG Sekolah Pascasarjana Universitas Negeri Padang (UNP)** menggunakan **Next.js (TypeScript)**, **Tailwind CSS**, dan **Supabase (PostgreSQL + Auth)**.

## Fitur Utama
- **Autentikasi Terenkripsi**: Login menggunakan username & password (tanpa registrasi publik).
- **Dashboard Pengguna**: Ringkasan ruangan aktif, jadwal hari ini, dan riwayat pemesanan terbaru.
- **Kalender Ketersediaan**: Tampilan Harian, Mingguan, dan Bulanan dengan filter ruangan.
- **Daftar Ruangan**: Pencarian ruangan dan filter berdasarkan kapasitas.
- **Pemesanan Ruangan**: Validasi jam operasional (`07.00 - 18.00 WIB`), larangan memesan waktu lampau, dan **pengecekan bentrok jadwal di server/database** (`create_booking_safe`).
- **Pemesanan Saya**: Riwayat pemesanan pribadi dan pembatalan sebelum jadwal dimulai.
- **Dashboard Admin**:
  - Manajemen Ruangan (tambah, edit, aktif/nonaktif, hapus)
  - Manajemen Pengguna (buat akun, edit, aktif/nonaktif, hapus)
  - Manajemen Semua Pemesanan (setujui, tolak, batalkan)
  - Laporan Pemesanan & Ekspor ke CSV

---

## 1. Menghubungkan Supabase
1. Buat proyek baru di [Supabase](https://supabase.com).
2. Buka **SQL Editor**, lalu jalankan isi file `supabase/schema.sql` untuk membuat tabel `profiles`, `rooms`, `bookings`, fungsi `create_booking_safe`, dan kebijakan **Row Level Security (RLS)**.
3. Jalankan isi file `supabase/seed.sql` untuk mengisi data contoh ruangan (`PPS02101`, `PPS02102`, `PPS02103`).

## 2. Membuat Akun Admin Pertama
1. Di **Supabase Dashboard**, buka **Authentication → Users → Add user → Create new user**.
2. Masukkan email (contoh: `admin@ppg-unp.local`) dan password yang kuat, lalu klik **Create user**.
3. Salin **User UID** yang baru dibuat, lalu jalankan query berikut di **SQL Editor**:
```sql
INSERT INTO public.profiles (id, username, full_name, role, department, is_active)
VALUES (
  'PASTE-UUID-USER-DI-SINI',
  'admin',
  'Administrator PPG UNP',
  'admin',
  'PPG Sekolah Pascasarjana UNP',
  true
);
```
4. Setelah itu, Anda dapat login di aplikasi menggunakan username `admin` dan password tersebut, lalu membuat akun pengguna lain melalui menu **Manajemen Pengguna**.

## 3. Menjalankan Aplikasi Secara Lokal
1. Salin `.env.example` menjadi `.env.local` dan isi kredensial Supabase Anda:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
2. Instal dependensi dan jalankan server pengembangan:
```bash
npm install
npm run dev
```
3. Buka `http://localhost:3000` di browser.

## 4. Deploy ke Vercel
1. Unggah kode proyek ini ke repositori GitHub/GitLab/Bitbucket.
2. Buka [Vercel](https://vercel.com), klik **Add New Project**, lalu pilih repositori Anda.
3. Pada bagian **Environment Variables**, tambahkan:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
4. Klik **Deploy**. Setelah selesai, aplikasi dapat diakses publik melalui URL Vercel yang diberikan.
