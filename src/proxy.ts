import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Нэвтрэх хуудас, auth API болон статик файлуудыг нээлттэй орхино
  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/_next") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  const authCookie = req.cookies.get("erp_auth");

  if (authCookie?.value !== "authenticated") {
    // Хэрэв API руу гаднаас хандвал 401 алдаа буцаана
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Нэвтрэх шаардлагатай" }, { status: 401 });
    }
    // Энгийн хуудас руу орвол /login руу шилжүүлнэ
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
