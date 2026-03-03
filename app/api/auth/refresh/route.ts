import { NextRequest } from "next/server";
import { refreshSchema } from "@/modules/auth/schemas/auth.schema";
import { authService } from "@/modules/auth/services/auth.service";
import { handleHttpError } from "@/shared/errors/http-error-handler";
import { authSuccessResponse } from "@/modules/auth/utils/http";

export async function POST(request: NextRequest) {
  try {
    const refreshToken = request.cookies.get("refresh_token")?.value;
    const payload = refreshSchema.parse({ refreshToken });

    const result = await authService.refresh(payload, {
      userAgent: request.headers.get("user-agent") ?? undefined,
      ipAddress: request.headers.get("x-forwarded-for") ?? undefined
    });

    return authSuccessResponse(
      result.user,
      result.tokens.accessToken,
      result.tokens.refreshToken,
      result.tokens.refreshTokenExpiresAt
    );
  } catch (error) {
    return handleHttpError(error);
  }
}
