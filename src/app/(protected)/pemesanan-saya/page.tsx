import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";
import MyBookingsClient from "@/components/MyBookingsClient";
import { Booking } from "@/types/database";

export default async function PemesananSayaPage() {
  const profile = await getCurrentProfile();
  const supabase = await createClient();

  const { data: bookings } = await supabase
    .from("bookings")
    .select("*, rooms(id, name, building, capacity)")
    .eq("user_id", profile.id)
    .order("booking_date", { ascending: false })
    .order("start_time", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pemesanan Saya</h1>
        <p className="text-sm text-slate-600 mt-1">
          Riwayat pemesanan ruangan Anda. Anda dapat membatalkan pemesanan
          sebelum jadwal dimulai.
        </p>
      </div>
      <MyBookingsClient bookings={(bookings || []) as Booking[]} />
    </div>
  );
}
