import type { UserRole } from "@prisma/client";

export interface AuthenticatedUser {
  sub: string;
  role: UserRole;
  email: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  refreshTokenExpiresAt: Date;
}
