import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import AdminReportClient from "@/components/AdminReportClient";
import { Booking } from "@/types/database";

export default async function AdminLaporanPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data: bookings, error } = await supabase
    .from("bookings")
    .select(
      "*, rooms(id, name, building, capacity), profiles:profiles!bookings_user_id_fkey(id, username, full_name, department)"
    )
    .order("booking_date", { ascending: false })
    .order("start_time", { ascending: true });

  if (error) {
    console.error("Gagal memuat laporan pemesanan:", error);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Laporan Pemesanan Ruangan
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Filter riwayat pemesanan ruangan dan ekspor ke format CSV.
        </p>
      </div>
      <AdminReportClient bookings={(bookings || []) as Booking[]} />
    </div>
  );
}
