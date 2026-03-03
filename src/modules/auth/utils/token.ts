import { createHash, randomBytes } from "crypto";
import { SignJWT, jwtVerify } from "jose";
import type { AuthenticatedUser } from "@/modules/auth/domain/auth.types";
import { env } from "@/shared/config/env";

const accessSecret = new TextEncoder().encode(env.JWT_SECRET);
const refreshSecret = new TextEncoder().encode(env.JWT_REFRESH_SECRET);

export async function signAccessToken(user: AuthenticatedUser) {
  return new SignJWT({ role: user.role, email: user.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.sub)
    .setIssuedAt()
    .setExpirationTime(env.JWT_ACCESS_EXPIRES_IN)
    .sign(accessSecret);
}

export async function verifyAccessToken(token: string) {
  const { payload } = await jwtVerify(token, accessSecret);
  return payload;
}

export async function signRefreshToken(userId: string) {
  const rawToken = randomBytes(48).toString("hex");
  const tokenHash = hashToken(rawToken);

  const jwt = await new SignJWT({ tokenHash })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${env.JWT_REFRESH_EXPIRES_IN_DAYS}d`)
    .sign(refreshSecret);

  return { token: jwt, tokenHash };
}

export async function verifyRefreshToken(token: string) {
  const { payload } = await jwtVerify(token, refreshSecret);
  return payload;
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
