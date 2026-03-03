import { NextRequest } from "next/server";
import { authService } from "@/modules/auth/services/auth.service";
import { handleHttpError } from "@/shared/errors/http-error-handler";
import { clearAuthCookies } from "@/modules/auth/utils/http";

export async function POST(request: NextRequest) {
  try {
    const refreshToken = request.cookies.get("refresh_token")?.value;
    await authService.logout(refreshToken);
    return clearAuthCookies();
  } catch (error) {
    return handleHttpError(error);
  }
}
