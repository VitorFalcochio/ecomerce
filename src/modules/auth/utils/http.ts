import type { User } from "@prisma/client";
import { NextResponse } from "next/server";

export function authSuccessResponse(user: User, accessToken: string, refreshToken: string, refreshTokenExpiresAt: Date) {
  const response = NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });

  response.cookies.set("access_token", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 15
  });

  response.cookies.set("refresh_token", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: refreshTokenExpiresAt
  });

  return response;
}

export function clearAuthCookies() {
  const response = NextResponse.json({ message: "Logout efetuado com sucesso" });
  response.cookies.set("access_token", "", { path: "/", maxAge: 0 });
  response.cookies.set("refresh_token", "", { path: "/", maxAge: 0 });
  return response;
}
