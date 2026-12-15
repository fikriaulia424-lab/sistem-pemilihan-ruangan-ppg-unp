"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Building, Search, Users, CheckCircle2 } from "lucide-react";
import { Room } from "@/types/database";

export default function RoomListClient({ rooms }: { rooms: Room[] }) {
  const [search, setSearch] = useState("");
  const [minCapacity, setMinCapacity] = useState<string>("");

  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.building.toLowerCase().includes(q) ||
        r.facilities.some((f) => f.toLowerCase().includes(q));
      const cap = minCapacity ? Number(minCapacity) : 0;
      const matchCap = r.capacity >= cap;
      return matchSearch && matchCap;
    });
  }, [rooms, search, minCapacity]);

  return (
    <div className="space-y-5">
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama ruangan, gedung, atau fasilitas..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
        <select
          value={minCapacity}
          onChange={(e) => setMinCapacity(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
        >
          <option value="">Semua Kapasitas</option>
          <option value="10">Minimal 10 orang</option>
          <option value="20">Minimal 20 orang</option>
          <option value="30">Minimal 30 orang</option>
          <option value="50">Minimal 50 orang</option>
        </select>
      </div>

      {filteredRooms.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
          Tidak ada ruangan yang sesuai dengan filter pencarian.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredRooms.map((room) => (
            <div
              key={room.id}
              className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col"
            >
              {room.image_url ? (
                <img
                  src={room.image_url}
                  alt={room.name}
                  className="w-full h-40 object-cover"
                />
              ) : (
                <div className="w-full h-32 bg-gradient-to-br from-blue-900 to-slate-800 flex items-center justify-center text-white">
                  <span className="text-xl font-bold tracking-wider">
                    {room.name}
                  </span>
                </div>
              )}

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-bold text-slate-900">
                    {room.name}
                  </h3>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                    <CheckCircle2 className="w-3 h-3" />
                    Aktif
                  </span>
                </div>

                <div className="mt-2 space-y-1 text-xs text-slate-600">
                  <p className="flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-slate-400" />
                    {room.building}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    Kapasitas: {room.capacity} orang
                  </p>
                </div>

                {room.facilities.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {room.facilities.map((fac) => (
                      <span
                        key={fac}
                        className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px]"
                      >
                        {fac}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-5 pt-3 border-t border-slate-100">
                  <Link
                    href={`/pesan?room=${room.id}`}
                    className="block w-full text-center py-2 px-4 bg-blue-900 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg transition-colors"
                  >
                    Pesan Ruangan Ini
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
