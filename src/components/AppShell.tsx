"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  Calendar,
  ClipboardList,
  DoorOpen,
  FileBarChart2,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { Profile } from "@/types/database";

interface AppShellProps {
  profile: Profile;
  children: React.ReactNode;
}

export default function AppShell({ profile, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const userNav = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/kalender", label: "Kalender Ketersediaan", icon: Calendar },
    { href: "/ruangan", label: "Daftar Ruangan", icon: DoorOpen },
    { href: "/pesan", label: "Pesan Ruangan", icon: PlusCircle },
    { href: "/pemesanan-saya", label: "Pemesanan Saya", icon: ClipboardList },
  ];

  const adminNav = [
    { href: "/admin", label: "Dashboard Admin", icon: ShieldCheck },
    { href: "/admin/pemesanan", label: "Semua Pemesanan", icon: ClipboardList },
    { href: "/admin/ruangan", label: "Manajemen Ruangan", icon: DoorOpen },
    { href: "/admin/pengguna", label: "Manajemen Pengguna", icon: Users },
    { href: "/admin/laporan", label: "Laporan & Ekspor CSV", icon: FileBarChart2 },
  ];

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const NavLinks = () => (
    <div className="flex flex-col h-full">
      <div className="px-4 py-5 border-b border-blue-800/60 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-amber-400/20 border border-amber-400/40 flex items-center justify-center shrink-0">
          <Building2 className="w-6 h-6 text-amber-300" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-white truncate">
            Pemilihan Ruangan
          </p>
          <p className="text-xs text-blue-200 truncate">PPG Pascasarjana UNP</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div>
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-blue-300 mb-2">
            Menu Utama
          </p>
          <div className="space-y-1">
            {userNav.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? "bg-white text-blue-950 shadow-sm"
                      : "text-blue-100 hover:bg-blue-800/60"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {profile.role === "admin" && (
          <div>
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-amber-300 mb-2">
              Menu Administrator
            </p>
            <div className="space-y-1">
              {adminNav.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? "bg-amber-400 text-slate-950 shadow-sm"
                        : "text-blue-100 hover:bg-blue-800/60"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      <div className="p-3 border-t border-blue-800/60">
        <div className="px-3 py-2 mb-2 rounded-lg bg-blue-950/50">
          <p className="text-sm font-semibold text-white truncate">
            {profile.full_name}
          </p>
          <p className="text-xs text-blue-200 truncate">
            @{profile.username} •{" "}
            {profile.role === "admin" ? "Administrator" : "Pengguna"}
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-rose-200 hover:bg-rose-500/20 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-blue-900">
        <NavLinks />
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-30 h-14 bg-blue-900 text-white flex items-center justify-between px-4 shadow-md">
        <div className="flex items-center gap-2.5">
          <Building2 className="w-5 h-5 text-amber-300" />
          <span className="font-bold text-sm">PPG UNP • Ruangan</span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg hover:bg-blue-800"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-blue-900 h-full z-50">
            <NavLinks />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 lg:pl-64 pt-14 lg:pt-0 min-w-0">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
