import type { UserRole } from "@prisma/client";
import { NextRequest } from "next/server";
import { verifyAccessToken } from "@/modules/auth/utils/token";
import { AppError } from "@/shared/errors/app-error";

export async function getAuthContext(request: NextRequest) {
  const accessToken = request.cookies.get("access_token")?.value;
  if (!accessToken) {
    throw new AppError("Não autenticado", 401);
  }

  const payload = await verifyAccessToken(accessToken).catch(() => {
    throw new AppError("Token inválido", 401);
  });

  if (!payload.sub || typeof payload.role !== "string") {
    throw new AppError("Token inválido", 401);
  }

  return {
    userId: payload.sub,
    role: payload.role as UserRole,
    email: typeof payload.email === "string" ? payload.email : ""
  };
}

export async function requireRole(request: NextRequest, roles: UserRole[]) {
  const auth = await getAuthContext(request);

  if (!roles.includes(auth.role)) {
    throw new AppError("Acesso negado", 403);
  }

  return auth;
}
