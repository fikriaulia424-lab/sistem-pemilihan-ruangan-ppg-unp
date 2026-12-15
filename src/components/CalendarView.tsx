"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { Booking, Room } from "@/types/database";
import {
  formatTime,
  getTodayJakarta,
  STATUS_LABELS,
  STATUS_STYLES,
} from "@/lib/utils";

interface CalendarViewProps {
  rooms: Room[];
  bookings: Booking[];
}

type ViewMode = "harian" | "mingguan" | "bulanan";

export default function CalendarView({ rooms, bookings }: CalendarViewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("harian");
  const [selectedDate, setSelectedDate] = useState<string>(getTodayJakarta());
  const [selectedRoomId, setSelectedRoomId] = useState<string>("all");

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (selectedRoomId !== "all" && b.room_id !== selectedRoomId) return false;
      return b.status === "pending" || b.status === "approved";
    });
  }, [bookings, selectedRoomId]);

  function shiftDate(days: number) {
    const d = new Date(selectedDate + "T00:00:00");
    d.setDate(d.getDate() + days);
    setSelectedDate(d.toISOString().slice(0, 10));
  }

  function shiftMonth(months: number) {
    const d = new Date(selectedDate + "T00:00:00");
    d.setMonth(d.getMonth() + months);
    setSelectedDate(d.toISOString().slice(0, 10));
  }

  const weekDates = useMemo(() => {
    const base = new Date(selectedDate + "T00:00:00");
    const day = base.getDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;
    const monday = new Date(base);
    monday.setDate(base.getDate() + diffToMonday);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d.toISOString().slice(0, 10);
    });
  }, [selectedDate]);

  const monthGrid = useMemo(() => {
    const base = new Date(selectedDate + "T00:00:00");
    const year = base.getFullYear();
    const month = base.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
    const cells: (string | null)[] = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= lastDay.getDate(); d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      cells.push(dateStr);
    }
    return cells;
  }, [selectedDate]);

  const headerLabel = useMemo(() => {
    const d = new Date(selectedDate + "T00:00:00");
    if (viewMode === "bulanan") {
      return new Intl.DateTimeFormat("id-ID", {
        month: "long",
        year: "numeric",
      }).format(d);
    }
    if (viewMode === "mingguan") {
      return `Minggu ${weekDates[0]} s/d ${weekDates[6]}`;
    }
    return new Intl.DateTimeFormat("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(d);
  }, [selectedDate, viewMode, weekDates]);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(["harian", "mingguan", "bulanan"] as ViewMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium capitalize transition-colors cursor-pointer ${
                viewMode === mode
                  ? "bg-blue-900 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedRoomId}
            onChange={(e) => setSelectedRoomId(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="all">Semua Ruangan</option>
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.capacity} orang)
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() =>
                viewMode === "bulanan"
                  ? shiftMonth(-1)
                  : shiftDate(viewMode === "mingguan" ? -7 : -1)
              }
              className="p-2 rounded-lg border border-slate-300 hover:bg-slate-100 cursor-pointer"
              aria-label="Sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSelectedDate(getTodayJakarta())}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium hover:bg-slate-100 cursor-pointer"
            >
              Hari Ini
            </button>
            <button
              onClick={() =>
                viewMode === "bulanan"
                  ? shiftMonth(1)
                  : shiftDate(viewMode === "mingguan" ? 7 : 1)
              }
              className="p-2 rounded-lg border border-slate-300 hover:bg-slate-100 cursor-pointer"
              aria-label="Berikutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 px-1">
        <CalendarIcon className="w-4 h-4 text-blue-700" />
        <span className="capitalize">{headerLabel}</span>
      </div>

      {/* Tampilan Harian */}
      {viewMode === "harian" && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm divide-y divide-slate-100">
          {filteredBookings.filter((b) => b.booking_date === selectedDate)
            .length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">
              Tidak ada pemesanan pada tanggal ini. Semua ruangan tersedia (07.00
              - 18.00 WIB).
            </p>
          ) : (
            filteredBookings
              .filter((b) => b.booking_date === selectedDate)
              .map((b) => (
                <div
                  key={b.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-blue-900">
                        {b.rooms?.name}
                      </span>
                      <span className="text-xs text-slate-500">
                        • {formatTime(b.start_time)} - {formatTime(b.end_time)}{" "}
                        WIB
                      </span>
                    </div>
                    <p className="text-sm text-slate-800 mt-1">{b.purpose}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Pemesan: {b.profiles?.full_name || "Pengguna"} ({b.participants}{" "}
                      peserta)
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border self-start sm:self-center ${
                      STATUS_STYLES[b.status]
                    }`}
                  >
                    {STATUS_LABELS[b.status]}
                  </span>
                </div>
              ))
          )}
        </div>
      )}

      {/* Tampilan Mingguan */}
      {viewMode === "mingguan" && (
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
          {weekDates.map((dateStr) => {
            const dayBookings = filteredBookings.filter(
              (b) => b.booking_date === dateStr
            );
            const isToday = dateStr === getTodayJakarta();
            return (
              <div
                key={dateStr}
                className={`bg-white rounded-xl border p-3 min-h-[160px] ${
                  isToday ? "border-blue-600 ring-1 ring-blue-600" : "border-slate-200"
                }`}
              >
                <p className="text-xs font-bold text-slate-700 mb-2">
                  {new Intl.DateTimeFormat("id-ID", {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                  }).format(new Date(dateStr + "T00:00:00"))}
                </p>
                <div className="space-y-1.5">
                  {dayBookings.length === 0 ? (
                    <p className="text-[11px] text-slate-400">Kosong</p>
                  ) : (
                    dayBookings.map((b) => (
                      <div
                        key={b.id}
                        className={`p-2 rounded-lg text-[11px] border ${
                          STATUS_STYLES[b.status]
                        }`}
                      >
                        <p className="font-bold truncate">{b.rooms?.name}</p>
                        <p>
                          {formatTime(b.start_time)}-{formatTime(b.end_time)}
                        </p>
                        <p className="truncate">{b.purpose}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tampilan Bulanan */}
      {viewMode === "bulanan" && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-500 mb-2">
            {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {monthGrid.map((dateStr, idx) => {
              if (!dateStr) {
                return <div key={`empty-${idx}`} className="min-h-[80px] bg-slate-50/50 rounded-lg" />;
              }
              const dayBookings = filteredBookings.filter(
                (b) => b.booking_date === dateStr
              );
              const isToday = dateStr === getTodayJakarta();
              return (
                <button
                  key={dateStr}
                  onClick={() => {
                    setSelectedDate(dateStr);
                    setViewMode("harian");
                  }}
                  className={`min-h-[80px] p-1.5 rounded-lg border text-left transition-colors hover:bg-blue-50/50 cursor-pointer ${
                    isToday ? "border-blue-600 bg-blue-50/30" : "border-slate-200"
                  }`}
                >
                  <span className="text-xs font-semibold text-slate-700">
                    {Number(dateStr.slice(-2))}
                  </span>
                  <div className="mt-1 space-y-1">
                    {dayBookings.slice(0, 2).map((b) => (
                      <div
                        key={b.id}
                        className="text-[10px] px-1 py-0.5 rounded bg-blue-100 text-blue-900 truncate"
                      >
                        {b.rooms?.name} {formatTime(b.start_time)}
                      </div>
                    ))}
                    {dayBookings.length > 2 && (
                      <div className="text-[10px] text-slate-500 font-medium">
                        +{dayBookings.length - 2} lainnya
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
