import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  Clock,
  DoorOpen,
  PlusCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";
import {
  formatDateID,
  formatTime,
  getTodayJakarta,
  STATUS_LABELS,
  STATUS_STYLES,
} from "@/lib/utils";
import { Booking } from "@/types/database";

export default async function DashboardPage() {
  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const today = getTodayJakarta();

  const [{ count: totalRooms }, { data: myBookings }, { data: todayBookings }] =
    await Promise.all([
      supabase
        .from("rooms")
        .select("*", { count: "exact", head: true })
        .eq("is_active", true),
      supabase
        .from("bookings")
        .select("*, rooms(id, name, building, capacity)")
        .eq("user_id", profile.id)
        .order("booking_date", { ascending: false })
        .order("start_time", { ascending: true })
        .limit(5),
      supabase
        .from("bookings")
        .select("*, rooms(id, name, building, capacity)")
        .eq("booking_date", today)
        .in("status", ["pending", "approved"])
        .order("start_time", { ascending: true }),
    ]);

  const bookingsList = (myBookings || []) as Booking[];
  const todayList = (todayBookings || []) as Booking[];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Selamat Datang, {profile.full_name}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Sistem Pemilihan Ruangan • PPG Sekolah Pascasarjana UNP
          </p>
        </div>
        <Link
          href="/pesan"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-900 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          Pesan Ruangan
        </Link>
      </div>

      {/* Ringkasan */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
            <DoorOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Ruangan Aktif</p>
            <p className="text-2xl font-bold text-slate-900">
              {totalRooms ?? 0}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">
              Jadwal Hari Ini
            </p>
            <p className="text-2xl font-bold text-slate-900">
              {todayList.length}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">
              Jam Operasional
            </p>
            <p className="text-lg font-bold text-slate-900">07.00 - 18.00 WIB</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Jadwal Hari Ini */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-700" />
              Pemakaian Ruangan Hari Ini
            </h2>
            <Link
              href="/kalender"
              className="text-xs font-medium text-blue-700 hover:underline"
            >
              Lihat Kalender
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {todayList.length === 0 ? (
              <p className="p-5 text-sm text-slate-500 text-center">
                Belum ada pemesanan ruangan untuk hari ini.
              </p>
            ) : (
              todayList.map((b) => (
                <div key={b.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-slate-900 truncate">
                      {b.rooms?.name} — {b.purpose}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {formatTime(b.start_time)} - {formatTime(b.end_time)} WIB
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border shrink-0 ${
                      STATUS_STYLES[b.status]
                    }`}
                  >
                    {STATUS_LABELS[b.status]}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Pemesanan Terbaru Saya */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">
              Pemesanan Terbaru Saya
            </h2>
            <Link
              href="/pemesanan-saya"
              className="text-xs font-medium text-blue-700 hover:underline"
            >
              Lihat Semua
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {bookingsList.length === 0 ? (
              <p className="p-5 text-sm text-slate-500 text-center">
                Anda belum memiliki riwayat pemesanan.
              </p>
            ) : (
              bookingsList.map((b) => (
                <div key={b.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-slate-900 truncate">
                      {b.rooms?.name} — {b.purpose}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {formatDateID(b.booking_date)} • {formatTime(b.start_time)}{" "}
                      - {formatTime(b.end_time)} WIB
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border shrink-0 ${
                      STATUS_STYLES[b.status]
                    }`}
                  >
                    {STATUS_LABELS[b.status]}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
