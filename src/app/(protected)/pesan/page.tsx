import { createClient } from "@/lib/supabase/server";
import BookingFormClient from "@/components/BookingFormClient";
import { Room } from "@/types/database";

export default async function PesanPage({
  searchParams,
}: {
  searchParams: Promise<{ room?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: rooms } = await supabase
    .from("rooms")
    .select("*")
    .eq("is_active", true)
    .order("name", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pesan Ruangan</h1>
        <p className="text-sm text-slate-600 mt-1">
          Jam operasional ruangan: 07.00 - 18.00 WIB. Sistem otomatis menolak
          jadwal yang bentrok.
        </p>
      </div>
      <BookingFormClient
        rooms={(rooms || []) as Room[]}
        defaultRoomId={params.room}
      />
    </div>
  );
}
