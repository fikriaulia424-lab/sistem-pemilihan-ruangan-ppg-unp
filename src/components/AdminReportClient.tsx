"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Booking } from "@/types/database";
import {
  formatShortDateID,
  formatTime,
  STATUS_LABELS,
  STATUS_STYLES,
} from "@/lib/utils";

export default function AdminReportClient({
  bookings,
}: {
  bookings: Booking[];
}) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (startDate && b.booking_date < startDate) return false;
      if (endDate && b.booking_date > endDate) return false;
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      return true;
    });
  }, [bookings, startDate, endDate, statusFilter]);

  function exportCSV() {
    const headers = [
      "Tanggal",
      "Ruangan",
      "Jam Mulai",
      "Jam Selesai",
      "Pemesan",
      "Username",
      "Keperluan",
      "Peserta",
      "Status",
    ];

    const rows = filtered.map((b) => [
      b.booking_date,
      b.rooms?.name || "",
      formatTime(b.start_time),
      formatTime(b.end_time),
      b.profiles?.full_name || "",
      b.profiles?.username || "",
      `"${(b.purpose || "").replace(/"/g, '""')}"`,
      String(b.participants),
      STATUS_LABELS[b.status],
    ]);

    const csvContent =
      "\uFEFF" +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-pemesanan-ruangan-ppg-unp.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Dari Tanggal
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Sampai Tanggal
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
            >
              <option value="all">Semua Status</option>
              <option value="pending">Menunggu Persetujuan</option>
              <option value="approved">Disetujui</option>
              <option value="rejected">Ditolak</option>
              <option value="cancelled">Dibatalkan</option>
            </select>
          </div>
        </div>

        <button
          onClick={exportCSV}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-lg cursor-pointer shrink-0"
        >
          <Download className="w-4 h-4" />
          Ekspor ke CSV ({filtered.length})
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Tanggal</th>
              <th className="px-4 py-3">Ruangan</th>
              <th className="px-4 py-3">Waktu</th>
              <th className="px-4 py-3">Pemesan</th>
              <th className="px-4 py-3">Keperluan</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Tidak ada data pemesanan untuk filter ini.
                </td>
              </tr>
            ) : (
              filtered.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatShortDateID(b.booking_date)}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {b.rooms?.name}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                    {formatTime(b.start_time)} - {formatTime(b.end_time)}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {b.profiles?.full_name}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{b.purpose}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium border ${
                        STATUS_STYLES[b.status]
                      }`}
                    >
                      {STATUS_LABELS[b.status]}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
