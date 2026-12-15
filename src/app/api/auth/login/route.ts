import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username dan password wajib diisi." },
        { status: 400 }
      );
    }

    const cleanUsername = String(username).trim().toLowerCase();
    let loginEmail = cleanUsername;

    // Jika input bukan format email, cari email berdasarkan username di tabel profiles
    if (!cleanUsername.includes("@")) {
      const adminClient = createAdminClient();
      const { data: profile, error: profileError } = await adminClient
        .from("profiles")
        .select("id, is_active")
        .eq("username", cleanUsername)
        .single();

      if (profileError || !profile) {
        return NextResponse.json(
          { error: "Username atau password salah." },
          { status: 401 }
        );
      }

      if (!profile.is_active) {
        return NextResponse.json(
          { error: "Akun Anda sedang dinonaktifkan. Hubungi Administrator." },
          { status: 403 }
        );
      }

      const { data: authUser, error: authUserError } =
        await adminClient.auth.admin.getUserById(profile.id);

      if (authUserError || !authUser.user?.email) {
        return NextResponse.json(
          { error: "Username atau password salah." },
          { status: 401 }
        );
      }

      loginEmail = authUser.user.email;
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password,
    });

    if (error || !data.user) {
      return NextResponse.json(
        { error: "Username atau password salah." },
        { status: 401 }
      );
    }

    // Pastikan profil aktif
    const { data: userProfile } = await supabase
      .from("profiles")
      .select("is_active, role")
      .eq("id", data.user.id)
      .single();

    if (!userProfile || !userProfile.is_active) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: "Akun Anda tidak aktif atau belum terdaftar di sistem." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      role: userProfile.role,
    });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server. Pastikan konfigurasi Supabase sudah benar." },
      { status: 500 }
    );
  }
}
