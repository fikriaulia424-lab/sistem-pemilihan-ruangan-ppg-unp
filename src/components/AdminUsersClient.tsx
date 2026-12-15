"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Power, Trash2, Loader2 } from "lucide-react";
import { Profile, UserRole } from "@/types/database";

export default function AdminUsersClient({
  users,
  currentAdminId,
}: {
  users: Profile[];
  currentAdminId: string;
}) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<Profile | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<UserRole>("user");
  const [department, setDepartment] = useState("PPG Sekolah Pascasarjana UNP");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function openNew() {
    setEditingUser(null);
    setUsername("");
    setPassword("");
    setFullName("");
    setRole("user");
    setDepartment("PPG Sekolah Pascasarjana UNP");
    setPhone("");
    setError(null);
    setShowForm(true);
  }

  function openEdit(u: Profile) {
    setEditingUser(u);
    setUsername(u.username);
    setPassword("");
    setFullName(u.full_name);
    setRole(u.role);
    setDepartment(u.department || "");
    setPhone(u.phone || "");
    setError(null);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch("/api/admin/users", {
      method: editingUser ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        editingUser
          ? {
              id: editingUser.id,
              full_name: fullName,
              role,
              department,
              phone,
              password: password || undefined,
            }
          : {
              username,
              password,
              full_name: fullName,
              role,
              department,
              phone,
            }
      ),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Gagal menyimpan pengguna.");
      setLoading(false);
      return;
    }

    setLoading(false);
    setShowForm(false);
    router.refresh();
  }

  async function toggleActive(u: Profile) {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: u.id, is_active: !u.is_active }),
    });
    router.refresh();
  }

  async function handleDelete(u: Profile) {
    if (!confirm(`Hapus akun ${u.full_name} (@${u.username})?`)) return;
    await fetch(`/api/admin/users?id=${u.id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <button
        onClick={openNew}
        className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-900 hover:bg-blue-800 text-white text-sm font-semibold rounded-lg cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        Tambah Pengguna
      </button>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4 max-w-2xl"
        >
          <h2 className="font-bold text-slate-900">
            {editingUser ? "Edit Pengguna" : "Buat Akun Pengguna Baru"}
          </h2>
          {error && (
            <p className="text-sm text-rose-600 bg-rose-50 p-2.5 rounded-lg">
              {error}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Username
              </label>
              <input
                required
                disabled={Boolean(editingUser)}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Contoh: dosen_budi"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {editingUser ? "Password Baru (Opsional)" : "Password"}
              </label>
              <input
                type="password"
                required={!editingUser}
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Nama Lengkap
              </label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Hak Akses (Role)
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
              >
                <option value="user">Pengguna Biasa</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Unit / Prodi
              </label>
              <input
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                No. HP (Opsional)
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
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
              <th className="px-4 py-3">Nama Lengkap</th>
              <th className="px-4 py-3">Username</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-semibold text-slate-900">
                  {u.full_name}
                </td>
                <td className="px-4 py-3 text-slate-600">@{u.username}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 text-xs font-medium">
                    {u.role === "admin" ? "Admin" : "Pengguna"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      u.is_active
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {u.is_active ? "Aktif" : "Nonaktif"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    onClick={() => openEdit(u)}
                    className="p-1.5 rounded hover:bg-slate-100 text-blue-700 cursor-pointer"
                    title="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  {u.id !== currentAdminId && (
                    <>
                      <button
                        onClick={() => toggleActive(u)}
                        className="p-1.5 rounded hover:bg-slate-100 text-amber-700 cursor-pointer"
                        title={u.is_active ? "Nonaktifkan" : "Aktifkan"}
                      >
                        <Power className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(u)}
                        className="p-1.5 rounded hover:bg-slate-100 text-rose-700 cursor-pointer"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
