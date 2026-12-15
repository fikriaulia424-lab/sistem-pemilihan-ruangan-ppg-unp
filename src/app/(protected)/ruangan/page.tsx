import { createClient } from "@/lib/supabase/server";
import RoomListClient from "@/components/RoomListClient";
import { Room } from "@/types/database";

export default async function RuanganPage() {
  const supabase = await createClient();
  const { data: rooms } = await supabase
    .from("rooms")
    .select("*")
    .eq("is_active", true)
    .order("name", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Daftar Ruangan</h1>
        <p className="text-sm text-slate-600 mt-1">
          Pilih ruangan yang tersedia di PPG Sekolah Pascasarjana UNP.
        </p>
      </div>
      <RoomListClient rooms={(rooms || []) as Room[]} />
    </div>
  );
}
