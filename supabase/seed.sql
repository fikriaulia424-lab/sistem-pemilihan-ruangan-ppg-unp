-- ============================================================================
-- DATA CONTOH (SEED): Sistem Pemilihan Ruangan - PPG Sekolah Pascasarjana UNP
-- Jalankan setelah schema.sql berhasil dijalankan.
-- ============================================================================

INSERT INTO public.rooms (name, building, capacity, facilities, image_url, is_active)
VALUES
  (
    'PPS02101',
    'Gedung Sekolah Pascasarjana Lt. 2',
    32,
    ARRAY['Proyektor LCD', 'AC', 'Papan Tulis', 'Wi-Fi', 'Sound System'],
    NULL,
    true
  ),
  (
    'PPS02102',
    'Gedung Sekolah Pascasarjana Lt. 2',
    32,
    ARRAY['Proyektor LCD', 'AC', 'Papan Tulis', 'Wi-Fi'],
    NULL,
    true
  ),
  (
    'PPS02103',
    'Gedung Sekolah Pascasarjana Lt. 2',
    32,
    ARRAY['Smart TV', 'AC', 'Papan Tulis', 'Wi-Fi', 'Kamera Konferensi'],
    NULL,
    true
  )
ON CONFLICT (name) DO NOTHING;

-- ============================================================================
-- PETUNJUK MEMBUAT AKUN ADMIN PERTAMA:
-- 1. Buka Supabase Dashboard -> Authentication -> Users -> Add user -> Create new user
-- 2. Masukkan Email (misal: admin@ppg-unp.local) dan Password yang kuat, lalu klik Create user.
-- 3. Salin UUID user yang baru dibuat, lalu jalankan query berikut di SQL Editor:
--
-- INSERT INTO public.profiles (id, username, full_name, role, department, is_active)
-- VALUES (
--   'PASTE-UUID-USER-DI-SINI',
--   'admin',
--   'Administrator PPG UNP',
--   'admin',
--   'PPG Sekolah Pascasarjana UNP',
--   true
-- );
-- ============================================================================
