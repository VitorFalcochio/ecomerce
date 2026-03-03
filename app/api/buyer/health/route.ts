import { NextRequest, NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireRole } from "@/modules/auth/services/rbac.service";
import { handleHttpError } from "@/shared/errors/http-error-handler";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireRole(request, [UserRole.BUYER, UserRole.SELLER, UserRole.ADMIN]);
    return NextResponse.json({ scope: "buyer", user: auth, ok: true });
  } catch (error) {
    return handleHttpError(error);
  }
}
