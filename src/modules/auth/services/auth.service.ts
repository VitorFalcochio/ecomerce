import { UserRole } from "@prisma/client";
import type { AuthTokens } from "@/modules/auth/domain/auth.types";
import type { LoginInput, RefreshInput, RegisterInput } from "@/modules/auth/schemas/auth.schema";
import { authRepository } from "@/modules/auth/repositories/auth.repository";
import { hashPassword, verifyPassword } from "@/modules/auth/utils/password";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "@/modules/auth/utils/token";
import { AppError } from "@/shared/errors/app-error";
import { env } from "@/shared/config/env";
import { eventBus } from "@/shared/events/event-bus";
import { logger } from "@/shared/logger";

export class AuthService {
  async register(input: RegisterInput, meta?: { userAgent?: string; ipAddress?: string }) {
    const existing = await authRepository.findUserByEmail(input.email);
    if (existing) {
      throw new AppError("E-mail já cadastrado", 409);
    }

    const role = input.role === UserRole.ADMIN ? UserRole.BUYER : (input.role ?? UserRole.BUYER);
    const passwordHash = await hashPassword(input.password);

    const user = await authRepository.createUser({
      name: input.name,
      email: input.email,
      passwordHash,
      role
    });

    const tokens = await this.issueTokens(user.id, user.role, user.email, meta);

    await eventBus.publish({
      eventName: "auth.user.registered",
      occurredAt: new Date(),
      payload: { userId: user.id, role: user.role }
    });

    return { user, tokens };
  }

  async login(input: LoginInput, meta?: { userAgent?: string; ipAddress?: string }) {
    const user = await authRepository.findUserByEmail(input.email);
    if (!user || !user.isActive) {
      throw new AppError("Credenciais inválidas", 401);
    }

    const validPassword = await verifyPassword(input.password, user.passwordHash);
    if (!validPassword) {
      throw new AppError("Credenciais inválidas", 401);
    }

    await authRepository.updateLastLogin(user.id);
    const tokens = await this.issueTokens(user.id, user.role, user.email, meta);

    logger.log("info", "User authenticated", { userId: user.id, role: user.role });

    return { user, tokens };
  }

  async refresh(input: RefreshInput, meta?: { userAgent?: string; ipAddress?: string }) {
    const payload = await verifyRefreshToken(input.refreshToken).catch(() => {
      throw new AppError("Refresh token inválido", 401);
    });

    if (!payload.sub || typeof payload.tokenHash !== "string") {
      throw new AppError("Refresh token inválido", 401);
    }

    const storedToken = await authRepository.findRefreshTokenByHash(payload.tokenHash);
    if (!storedToken || storedToken.userId !== payload.sub) {
      throw new AppError("Refresh token inválido", 401);
    }

    if (storedToken.revokedAt || storedToken.expiresAt <= new Date()) {
      throw new AppError("Refresh token expirado ou revogado", 401);
    }

    await authRepository.revokeRefreshToken(storedToken.id);

    const user = await authRepository.findUserById(payload.sub);
    if (!user || !user.isActive) {
      throw new AppError("Usuário inválido", 401);
    }

    const tokens = await this.issueTokens(user.id, user.role, user.email, meta);
    return { user, tokens };
  }

  async logout(refreshToken?: string) {
    if (!refreshToken) {
      return;
    }

    const payload = await verifyRefreshToken(refreshToken).catch(() => null);
    if (!payload || typeof payload.tokenHash !== "string") {
      return;
    }

    const storedToken = await authRepository.findRefreshTokenByHash(payload.tokenHash);
    if (!storedToken || storedToken.revokedAt) {
      return;
    }

    await authRepository.revokeRefreshToken(storedToken.id);
  }

  private async issueTokens(
    userId: string,
    role: UserRole,
    email: string,
    meta?: { userAgent?: string; ipAddress?: string }
  ): Promise<AuthTokens> {
    const accessToken = await signAccessToken({ sub: userId, role, email });
    const refresh = await signRefreshToken(userId);
    const refreshTokenExpiresAt = new Date(Date.now() + env.JWT_REFRESH_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000);

    await authRepository.createRefreshToken({
      userId,
      tokenHash: refresh.tokenHash,
      expiresAt: refreshTokenExpiresAt,
      userAgent: meta?.userAgent,
      ipAddress: meta?.ipAddress
    });

    return {
      accessToken,
      refreshToken: refresh.token,
      refreshTokenExpiresAt
    };
  }
}

export const authService = new AuthService();
