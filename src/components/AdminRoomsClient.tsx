"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Power, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Room } from "@/types/database";

export default function AdminRoomsClient({ rooms }: { rooms: Room[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [building, setBuilding] = useState("Gedung Sekolah Pascasarjana Lt. 2");
  const [capacity, setCapacity] = useState("32");
  const [facilitiesText, setFacilitiesText] = useState("Proyektor LCD, AC, Papan Tulis, Wi-Fi");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openNew() {
    setEditingId(null);
    setName("");
    setBuilding("Gedung Sekolah Pascasarjana Lt. 2");
    setCapacity("32");
    setFacilitiesText("Proyektor LCD, AC, Papan Tulis, Wi-Fi");
    setImageUrl("");
    setError(null);
    setShowForm(true);
  }

  function openEdit(r: Room) {
    setEditingId(r.id);
    setName(r.name);
    setBuilding(r.building);
    setCapacity(String(r.capacity));
    setFacilitiesText(r.facilities.join(", "));
    setImageUrl(r.image_url || "");
    setError(null);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const payload = {
      name: name.trim(),
      building: building.trim(),
      capacity: Number(capacity),
      facilities: facilitiesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      image_url: imageUrl.trim() || null,
    };

    const { error: dbError } = editingId
      ? await supabase.from("rooms").update(payload).eq("id", editingId)
      : await supabase.from("rooms").insert(payload);

    if (dbError) {
      setError(dbError.message);
      setLoading(false);
      return;
    }

    setLoading(false);
    setShowForm(false);
    router.refresh();
  }

  async function toggleActive(r: Room) {
    const supabase = createClient();
    await supabase
      .from("rooms")
      .update({ is_active: !r.is_active })
      .eq("id", r.id);
    router.refresh();
  }

  async function handleDelete(r: Room) {
    if (!confirm(`Hapus ruangan ${r.name}? Semua riwayat pemesanan ruangan ini juga akan terhapus.`)) {
      return;
    }
    const supabase = createClient();
    await supabase.from("rooms").delete().eq("id", r.id);
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <button
        onClick={openNew}
        className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-900 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        Tambah Ruangan
      </button>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4 max-w-2xl"
        >
          <h2 className="font-bold text-slate-900">
            {editingId ? "Edit Ruangan" : "Tambah Ruangan Baru"}
          </h2>
          {error && (
            <p className="text-sm text-rose-600 bg-rose-50 p-2.5 rounded-lg">
              {error}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nama Ruangan
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: PPS02101"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Kapasitas (Orang)
              </label>
              <input
                type="number"
                required
                min={1}
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Lokasi / Gedung
            </label>
            <input
              required
              value={building}
              onChange={(e) => setBuilding(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Fasilitas (pisahkan dengan koma)
            </label>
            <input
              value={facilitiesText}
              onChange={(e) => setFacilitiesText(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              URL Foto Ruangan (Opsional)
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-900 text-white text-sm font-semibold rounded-lg flex items-center gap-2 cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Simpan
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 border border-slate-300 text-slate-700 text-sm font-semibold rounded-lg cursor-pointer"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Lokasi</th>
              <th className="px-4 py-3">Kapasitas</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rooms.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 font-semibold text-slate-900">
                  {r.name}
                </td>
                <td className="px-4 py-3 text-slate-600">{r.building}</td>
                <td className="px-4 py-3 text-slate-600">{r.capacity} orang</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      r.is_active
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {r.is_active ? "Aktif" : "Nonaktif"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    onClick={() => openEdit(r)}
                    className="p-1.5 rounded hover:bg-slate-100 text-blue-700 cursor-pointer"
                    title="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => toggleActive(r)}
                    className="p-1.5 rounded hover:bg-slate-100 text-amber-700 cursor-pointer"
                    title={r.is_active ? "Nonaktifkan" : "Aktifkan"}
                  >
                    <Power className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(r)}
                    className="p-1.5 rounded hover:bg-slate-100 text-rose-700 cursor-pointer"
                    title="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
