"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { XCircle, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Booking } from "@/types/database";
import {
  formatDateID,
  formatTime,
  isBookingInPast,
  STATUS_LABELS,
  STATUS_STYLES,
} from "@/lib/utils";

export default function MyBookingsClient({
  bookings,
}: {
  bookings: Booking[];
}) {
  const router = useRouter();
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleCancel(bookingId: string) {
    setError(null);
    setCancellingId(bookingId);
    const supabase = createClient();

    const { error: updateError } = await supabase
      .from("bookings")
      .update({ status: "cancelled" })
      .eq("id", bookingId);

    if (updateError) {
      setError(updateError.message);
      setCancellingId(null);
      return;
    }

    setCancellingId(null);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
          Anda belum memiliki riwayat pemesanan ruangan.
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => {
            const canCancel =
              (b.status === "pending" || b.status === "approved") &&
              !isBookingInPast(b.booking_date, b.start_time);

            return (
              <div
                key={b.id}
                className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">
                      {b.rooms?.name}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                        STATUS_STYLES[b.status]
                      }`}
                    >
                      {STATUS_LABELS[b.status]}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-800">
                    {b.purpose}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatDateID(b.booking_date)} • {formatTime(b.start_time)}{" "}
                    - {formatTime(b.end_time)} WIB • {b.participants} peserta
                  </p>
                  {b.notes && (
                    <p className="text-xs text-slate-500">Catatan: {b.notes}</p>
                  )}
                  {b.admin_note && (
                    <p className="text-xs text-blue-700">
                      Catatan Admin: {b.admin_note}
                    </p>
                  )}
                </div>

                {canCancel && (
                  <button
                    onClick={() => handleCancel(b.id)}
                    disabled={cancellingId === b.id}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors cursor-pointer shrink-0"
                  >
                    {cancellingId === b.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5" />
                    )}
                    Batalkan Pemesanan
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
