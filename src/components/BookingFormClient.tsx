"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Room } from "@/types/database";
import { getTodayJakarta } from "@/lib/utils";

interface BookingFormClientProps {
  rooms: Room[];
  defaultRoomId?: string;
}

export default function BookingFormClient({
  rooms,
  defaultRoomId,
}: BookingFormClientProps) {
  const router = useRouter();
  const [roomId, setRoomId] = useState(defaultRoomId || rooms[0]?.id || "");
  const [bookingDate, setBookingDate] = useState(getTodayJakarta());
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("10:00");
  const [purpose, setPurpose] = useState("");
  const [participants, setParticipants] = useState("20");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const selectedRoom = rooms.find((r) => r.id === roomId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error: rpcError } = await supabase.rpc(
        "create_booking_safe",
        {
          p_room_id: roomId,
          p_booking_date: bookingDate,
          p_start_time: startTime,
          p_end_time: endTime,
          p_purpose: purpose.trim(),
          p_participants: Number(participants),
          p_notes: notes.trim() || null,
        }
      );

      if (rpcError) {
        setError(rpcError.message);
        setLoading(false);
        return;
      }

      if (!data?.success) {
        setError(data?.error || "Gagal membuat pemesanan.");
        setLoading(false);
        return;
      }

      setSuccess(
        "Pemesanan berhasil dikirim dan berstatus Menunggu Persetujuan Admin."
      );
      setTimeout(() => {
        router.push("/pemesanan-saya");
        router.refresh();
      }, 1200);
    } catch {
      setError("Terjadi kesalahan saat menghubungi server.");
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-5 max-w-2xl"
    >
      {error && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Pilih Ruangan
        </label>
        <select
          required
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name} — {r.building} (Kapasitas {r.capacity} orang)
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Tanggal
          </label>
          <input
            type="date"
            required
            min={getTodayJakarta()}
            value={bookingDate}
            onChange={(e) => setBookingDate(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Jam Mulai (07.00 - 18.00)
          </label>
          <input
            type="time"
            required
            min="07:00"
            max="18:00"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Jam Selesai (07.00 - 18.00)
          </label>
          <input
            type="time"
            required
            min="07:00"
            max="18:00"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Keperluan / Nama Kegiatan
          </label>
          <input
            type="text"
            required
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            placeholder="Contoh: Perkuliahan PPG Prajabatan Gelombang 2"
            className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Jumlah Peserta
          </label>
          <input
            type="number"
            required
            min={1}
            max={selectedRoom?.capacity || 100}
            value={participants}
            onChange={(e) => setParticipants(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Catatan Tambahan (Opsional)
        </label>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Contoh: Membutuhkan tambahan mikrofon atau kabel HDMI"
          className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
      </div>

      <button
        type="submit"
        disabled={loading || rooms.length === 0}
        className="w-full sm:w-auto px-6 py-2.5 bg-blue-900 hover:bg-blue-800 disabled:bg-blue-400 text-white font-semibold rounded-lg text-sm flex items-center justify-center gap-2 cursor-pointer"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Memeriksa Jadwal & Menyimpan...
          </>
        ) : (
          "Ajukan Pemesanan"
        )}
      </button>
    </form>
  );
}
