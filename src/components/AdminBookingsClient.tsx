"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X, Ban, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Booking, BookingStatus } from "@/types/database";
import {
  formatDateID,
  formatTime,
  STATUS_LABELS,
  STATUS_STYLES,
} from "@/lib/utils";

export default function AdminBookingsClient({
  bookings,
  adminId,
}: {
  bookings: Booking[];
  adminId: string;
}) {
  const router = useRouter();
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const filtered = bookings.filter((b) =>
    filterStatus === "all" ? true : b.status === filterStatus
  );

  async function updateStatus(id: string, status: BookingStatus) {
    setLoadingId(id);
    const supabase = createClient();
    await supabase
      .from("bookings")
      .update({
        status,
        reviewed_by: adminId,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", id);
    setLoadingId(null);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(["all", "pending", "approved", "rejected", "cancelled"] as const).map(
          (st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                filterStatus === st
                  ? "bg-blue-900 text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
              }`}
            >
              {st === "all" ? "Semua Status" : STATUS_LABELS[st]}
            </button>
          )
        )}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
            Tidak ada data pemesanan.
          </div>
        ) : (
          filtered.map((b) => (
            <div
              key={b.id}
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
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
                  Pemesan: {b.profiles?.full_name} (@{b.profiles?.username}) •{" "}
                  {formatDateID(b.booking_date)} • {formatTime(b.start_time)} -{" "}
                  {formatTime(b.end_time)} WIB • {b.participants} peserta
                </p>
                {b.notes && (
                  <p className="text-xs text-slate-500">Catatan: {b.notes}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {b.status === "pending" && (
                  <>
                    <button
                      onClick={() => updateStatus(b.id, "approved")}
                      disabled={loadingId === b.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      {loadingId === b.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Check className="w-3.5 h-3.5" />
                      )}
                      Setujui
                    </button>
                    <button
                      onClick={() => updateStatus(b.id, "rejected")}
                      disabled={loadingId === b.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      Tolak
                    </button>
                  </>
                )}
                {(b.status === "pending" || b.status === "approved") && (
                  <button
                    onClick={() => updateStatus(b.id, "cancelled")}
                    disabled={loadingId === b.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    Batalkan
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
