-- ============================================================================
-- SKEMA DATABASE: Sistem Pemilihan Ruangan - PPG Sekolah Pascasarjana UNP
-- Jalankan skrip ini di SQL Editor Supabase Anda.
-- ============================================================================

-- 1. Tabel profiles (terhubung dengan auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  department TEXT DEFAULT 'PPG Sekolah Pascasarjana UNP',
  phone TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabel rooms (data ruangan)
CREATE TABLE IF NOT EXISTS public.rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  building TEXT NOT NULL,
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  facilities TEXT[] NOT NULL DEFAULT '{}',
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tabel bookings (data pemesanan ruangan)
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  purpose TEXT NOT NULL,
  participants INTEGER NOT NULL CHECK (participants > 0),
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  admin_note TEXT,
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT valid_time_range CHECK (end_time > start_time),
  CONSTRAINT operational_hours CHECK (start_time >= TIME '07:00:00' AND end_time <= TIME '18:00:00')
);

-- Indeks untuk mempercepat query kalender dan pengecekan bentrok
CREATE INDEX IF NOT EXISTS idx_bookings_room_date_status
  ON public.bookings (room_id, booking_date, status);
CREATE INDEX IF NOT EXISTS idx_bookings_user_id
  ON public.bookings (user_id);

-- ============================================================================
-- FUNGSI & TRIGGER: updated_at otomatis
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_rooms_updated_at ON public.rooms;
CREATE TRIGGER set_rooms_updated_at
  BEFORE UPDATE ON public.rooms
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_bookings_updated_at ON public.bookings;
CREATE TRIGGER set_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- FUNGSI SERVER-SIDE: Pengecekan bentrok jadwal & pembuatan booking aman
-- ============================================================================
CREATE OR REPLACE FUNCTION public.create_booking_safe(
  p_room_id UUID,
  p_booking_date DATE,
  p_start_time TIME,
  p_end_time TIME,
  p_purpose TEXT,
  p_participants INTEGER,
  p_notes TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_room RECORD;
  v_profile RECORD;
  v_conflict RECORD;
  v_booking_id UUID;
  v_now_jakarta TIMESTAMP := (NOW() AT TIME ZONE 'Asia/Jakarta');
  v_booking_start TIMESTAMP := (p_booking_date + p_start_time);
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Anda harus login terlebih dahulu.');
  END IF;

  SELECT * INTO v_profile FROM public.profiles WHERE id = v_user_id;
  IF NOT FOUND OR NOT v_profile.is_active THEN
    RETURN jsonb_build_object('success', false, 'error', 'Akun Anda tidak aktif atau tidak ditemukan.');
  END IF;

  SELECT * INTO v_room FROM public.rooms WHERE id = p_room_id;
  IF NOT FOUND OR NOT v_room.is_active THEN
    RETURN jsonb_build_object('success', false, 'error', 'Ruangan tidak ditemukan atau sedang tidak aktif.');
  END IF;

  IF p_participants > v_room.capacity THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', format('Jumlah peserta (%s orang) melebihi kapasitas ruangan %s (%s orang).', p_participants, v_room.name, v_room.capacity)
    );
  END IF;

  IF p_start_time < TIME '07:00:00' OR p_end_time > TIME '18:00:00' OR p_end_time <= p_start_time THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Jam pemesanan harus berada dalam jam operasional 07.00 - 18.00 WIB dan jam selesai harus lebih besar dari jam mulai.'
    );
  END IF;

  IF v_booking_start <= v_now_jakarta THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Tidak dapat memesan tanggal dan jam yang sudah lewat.'
    );
  END IF;

  -- Kunci baris ruangan untuk mencegah race condition saat dua pengguna memesan bersamaan
  PERFORM id FROM public.rooms WHERE id = p_room_id FOR UPDATE;

  -- Cek bentrok dengan pemesanan berstatus 'pending' atau 'approved'
  SELECT start_time, end_time, status
  INTO v_conflict
  FROM public.bookings
  WHERE room_id = p_room_id
    AND booking_date = p_booking_date
    AND status IN ('pending', 'approved')
    AND (p_start_time < end_time AND p_end_time > start_time)
  ORDER BY start_time ASC
  LIMIT 1;

  IF FOUND THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', format(
        'Jadwal bentrok! Ruangan %s sudah terisi pada pukul %s - %s (%s). Silakan pilih jam lain.',
        v_room.name,
        to_char(v_conflict.start_time, 'HH24:MI'),
        to_char(v_conflict.end_time, 'HH24:MI'),
        CASE WHEN v_conflict.status = 'approved' THEN 'Disetujui' ELSE 'Menunggu Persetujuan' END
      )
    );
  END IF;

  INSERT INTO public.bookings (
    room_id, user_id, booking_date, start_time, end_time,
    purpose, participants, notes, status
  ) VALUES (
    p_room_id, v_user_id, p_booking_date, p_start_time, p_end_time,
    p_purpose, p_participants, p_notes, 'pending'
  )
  RETURNING id INTO v_booking_id;

  RETURN jsonb_build_object('success', true, 'booking_id', v_booking_id);
END;
$$;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Helper untuk cek apakah user saat ini adalah admin aktif
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND is_active = true
  );
$$;

-- Policies untuk profiles
DROP POLICY IF EXISTS "Pengguna melihat profil sendiri atau admin melihat semua" ON public.profiles;
CREATE POLICY "Pengguna melihat profil sendiri atau admin melihat semua"
  ON public.profiles FOR SELECT
  USING (id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Admin dapat mengelola semua profil" ON public.profiles;
CREATE POLICY "Admin dapat mengelola semua profil"
  ON public.profiles FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Policies untuk rooms
DROP POLICY IF EXISTS "Pengguna terautentikasi dapat melihat ruangan" ON public.rooms;
CREATE POLICY "Pengguna terautentikasi dapat melihat ruangan"
  ON public.rooms FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin dapat mengelola ruangan" ON public.rooms;
CREATE POLICY "Admin dapat mengelola ruangan"
  ON public.rooms FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Policies untuk bookings
-- Pengguna biasa bisa melihat semua booking aktif (untuk kalender ketersediaan) atau miliknya sendiri
DROP POLICY IF EXISTS "Pengguna melihat jadwal atau miliknya sendiri" ON public.bookings;
CREATE POLICY "Pengguna melihat jadwal atau miliknya sendiri"
  ON public.bookings FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Pengguna membuat pemesanan untuk dirinya sendiri" ON public.bookings;
CREATE POLICY "Pengguna membuat pemesanan untuk dirinya sendiri"
  ON public.bookings FOR INSERT
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Pengguna membatalkan pemesanan sendiri atau admin mengubah semua" ON public.bookings;
CREATE POLICY "Pengguna membatalkan pemesanan sendiri atau admin mengubah semua"
  ON public.bookings FOR UPDATE
  USING (
    public.is_admin()
    OR (user_id = auth.uid() AND status IN ('pending', 'approved'))
  )
  WITH CHECK (
    public.is_admin()
    OR (user_id = auth.uid() AND status = 'cancelled')
  );

DROP POLICY IF EXISTS "Admin dapat menghapus pemesanan" ON public.bookings;
CREATE POLICY "Admin dapat menghapus pemesanan"
  ON public.bookings FOR DELETE
  USING (public.is_admin());
