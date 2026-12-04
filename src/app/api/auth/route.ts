import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { password } = await req.json();
    const correctPassword = process.env.ADMIN_PASSWORD || "admin123";

    if (password !== correctPassword) {
      return NextResponse.json(
        { error: "Нууц үг буруу байна!" },
        { status: 401 }
      );
    }

    const res = NextResponse.json({ success: true });
    // 7 хоногийн турш нэвтэрсэн хэвээр хадгалах аюулгүй Cookie
    res.cookies.set("erp_auth", "authenticated", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return res;
  } catch {
    return NextResponse.json({ error: "Алдаа гарлаа" }, { status: 500 });
  }
}

// Системээс гарах (Logout)
export async function DELETE() {
  const res = NextResponse.json({ success: true });
  res.cookies.delete("erp_auth");
  return res;
}
