import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function verifyAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin" || !profile.is_active) return null;
  return user;
}

export async function POST(request: Request) {
  const admin = await verifyAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const { username, password, full_name, role, department, phone } =
      await request.json();

    if (!username || !password || !full_name) {
      return NextResponse.json(
        { error: "Username, password, dan nama lengkap wajib diisi." },
        { status: 400 }
      );
    }

    const cleanUsername = String(username).trim().toLowerCase();
    const internalEmail = cleanUsername.includes("@")
      ? cleanUsername
      : `${cleanUsername}@ppg-unp.local`;

    const adminClient = createAdminClient();
    const { data: createdUser, error: authError } =
      await adminClient.auth.admin.createUser({
        email: internalEmail,
        password,
        email_confirm: true,
      });

    if (authError || !createdUser.user) {
      return NextResponse.json(
        { error: authError?.message || "Gagal membuat akun." },
        { status: 400 }
      );
    }

    const { error: profileError } = await adminClient.from("profiles").insert({
      id: createdUser.user.id,
      username: cleanUsername,
      full_name: String(full_name).trim(),
      role: role === "admin" ? "admin" : "user",
      department: department?.trim() || "PPG Sekolah Pascasarjana UNP",
      phone: phone?.trim() || null,
      is_active: true,
    });

    if (profileError) {
      await adminClient.auth.admin.deleteUser(createdUser.user.id);
      return NextResponse.json(
        { error: profileError.message },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Create user error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const admin = await verifyAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const { id, full_name, role, department, phone, is_active, password } =
      await request.json();

    if (!id) {
      return NextResponse.json({ error: "ID pengguna wajib diisi." }, { status: 400 });
    }

    const adminClient = createAdminClient();

    if (password && String(password).trim().length >= 6) {
      await adminClient.auth.admin.updateUserById(id, {
        password: String(password).trim(),
      });
    }

    const updatePayload: Record<string, unknown> = {};
    if (full_name !== undefined) updatePayload.full_name = String(full_name).trim();
    if (role !== undefined) updatePayload.role = role === "admin" ? "admin" : "user";
    if (department !== undefined) updatePayload.department = department;
    if (phone !== undefined) updatePayload.phone = phone;
    if (is_active !== undefined) updatePayload.is_active = Boolean(is_active);

    const { error } = await adminClient
      .from("profiles")
      .update(updatePayload)
      .eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Update user error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const admin = await verifyAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID pengguna wajib diisi." }, { status: 400 });
  }

  if (id === admin.id) {
    return NextResponse.json(
      { error: "Anda tidak dapat menghapus akun Anda sendiri." },
      { status: 400 }
    );
  }

  const adminClient = createAdminClient();
  const { error } = await adminClient.auth.admin.deleteUser(id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ success: true });
}
