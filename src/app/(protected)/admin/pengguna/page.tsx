import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import AdminUsersClient from "@/components/AdminUsersClient";
import { Profile } from "@/types/database";

export default async function AdminPenggunaPage() {
  const admin = await requireAdmin();
  const supabase = await createClient();

  const { data: users } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Manajemen Pengguna
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Buat, ubah, nonaktifkan, atau hapus akun pengguna yang dapat mengakses
          sistem.
        </p>
      </div>
      <AdminUsersClient
        users={(users || []) as Profile[]}
        currentAdminId={admin.id}
      />
    </div>
  );
}
