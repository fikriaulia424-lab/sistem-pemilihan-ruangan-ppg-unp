import Link from "next/link";
import { ClipboardList, DoorOpen, FileBarChart2, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";

export default async function AdminDashboardPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [
    { count: pendingCount },
    { count: roomsCount },
    { count: usersCount },
    { count: bookingsCount },
  ] = await Promise.all([
    supabase
      .from("bookings")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase.from("rooms").select("*", { count: "exact", head: true }),
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("bookings").select("*", { count: "exact", head: true }),
  ]);

  const cards = [
    {
      title: "Menunggu Persetujuan",
      value: pendingCount ?? 0,
      href: "/admin/pemesanan",
      icon: ClipboardList,
      color: "bg-amber-50 text-amber-700",
    },
    {
      title: "Total Ruangan",
      value: roomsCount ?? 0,
      href: "/admin/ruangan",
      icon: DoorOpen,
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Total Pengguna",
      value: usersCount ?? 0,
      href: "/admin/pengguna",
      icon: Users,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      title: "Total Pemesanan",
      value: bookingsCount ?? 0,
      href: "/admin/laporan",
      icon: FileBarChart2,
      color: "bg-purple-50 text-purple-700",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Admin</h1>
        <p className="text-sm text-slate-600 mt-1">
          Kelola ruangan, akun pengguna, persetujuan pemesanan, dan laporan.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.title}
              href={c.href}
              className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:border-blue-400 transition-colors flex items-center gap-4"
            >
              <div
                className={`w-12 h-12 rounded-lg flex items-center justify-center ${c.color}`}
              >
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">{c.title}</p>
                <p className="text-2xl font-bold text-slate-900">{c.value}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
