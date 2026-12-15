import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import AdminRoomsClient from "@/components/AdminRoomsClient";
import { Room } from "@/types/database";

export default async function AdminRuanganPage() {
  await requireAdmin();
  const supabase = await createClient();
  const { data: rooms } = await supabase
    .from("rooms")
    .select("*")
    .order("name", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Manajemen Ruangan</h1>
        <p className="text-sm text-slate-600 mt-1">
          Tambah, ubah, nonaktifkan, atau hapus data ruangan PPG UNP.
        </p>
      </div>
      <AdminRoomsClient rooms={(rooms || []) as Room[]} />
    </div>
  );
}
