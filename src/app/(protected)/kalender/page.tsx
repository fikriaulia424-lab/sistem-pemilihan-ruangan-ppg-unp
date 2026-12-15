import { createClient } from "@/lib/supabase/server";
import CalendarView from "@/components/CalendarView";
import { Booking, Room } from "@/types/database";

export default async function KalenderPage() {
  const supabase = await createClient();

  const [{ data: rooms, error: roomsError }, { data: bookings, error: bookingsError }] = await Promise.all([
    supabase
      .from("rooms")
      .select("*")
      .eq("is_active", true)
      .order("name", { ascending: true }),
    supabase
      .from("bookings")
      .select("*, rooms(id, name, building, capacity), profiles:profiles!bookings_user_id_fkey(id, username, full_name, department)")
      .in("status", ["pending", "approved"])
      .order("booking_date", { ascending: true })
      .order("start_time", { ascending: true }),
  ]);

  if (roomsError) {
    console.error("Gagal memuat daftar ruangan kalender:", roomsError);
  }
  if (bookingsError) {
    console.error("Gagal memuat jadwal kalender:", bookingsError);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Kalender Ketersediaan Ruangan
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Pantau jadwal ruangan yang sudah terisi (jam operasional 07.00 -
          18.00 WIB).
        </p>
      </div>

      <CalendarView
        rooms={(rooms || []) as Room[]}
        bookings={(bookings || []) as Booking[]}
      />
    </div>
  );
}
