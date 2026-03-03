import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const accessSecret = new TextEncoder().encode(process.env.JWT_SECRET ?? "");

const roleRoutes = [
  { prefix: "/api/admin", allow: ["ADMIN"] },
  { prefix: "/api/seller", allow: ["SELLER", "ADMIN"] },
  { prefix: "/api/buyer", allow: ["BUYER", "SELLER", "ADMIN"] }
] as const;

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const currentRule = roleRoutes.find((route) => pathname.startsWith(route.prefix));

  if (!currentRule) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get("access_token")?.value;
  if (!accessToken) {
    return NextResponse.json({ message: "Não autenticado" }, { status: 401 });
  }

  try {
    const { payload } = await jwtVerify(accessToken, accessSecret);
    const role = payload.role;

    if (typeof role !== "string" || !currentRule.allow.includes(role as never)) {
      return NextResponse.json({ message: "Acesso negado" }, { status: 403 });
    }

    return NextResponse.next();
  } catch {
    return NextResponse.json({ message: "Token inválido" }, { status: 401 });
  }
}

export const config = {
  matcher: ["/api/admin/:path*", "/api/seller/:path*", "/api/buyer/:path*"]
};
