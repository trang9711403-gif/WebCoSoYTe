import bcrypt from 'bcryptjs';
import jwt, { Secret } from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { config, jwtDurations } from '../../config';
import prisma from '../../prisma/client';
import { UnauthorizedError } from '../../utils/errors';

function refreshTokenExpiresAt(): Date {
  return new Date(Date.now() + jwtDurations.refreshSeconds * 1000);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signAccessToken(user: { id: string; email: string; role: string }) {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    config.jwt.accessSecret as Secret,
    { expiresIn: jwtDurations.accessSeconds }
  );
}

export function signRefreshToken(user: { id: string; email: string; role: string }) {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role, jti: uuidv4() },
    config.jwt.refreshSecret as Secret,
    { expiresIn: jwtDurations.refreshSeconds }
  );
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { scopes: { include: { district: true, ward: true } } },
  });

  if (!user || user.status !== 'active') {
    throw new UnauthorizedError('Invalid email or password');
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  const expiresAt = refreshTokenExpiresAt();

  await prisma.refreshToken.create({
    data: { userId: user.id, token: refreshToken, expiresAt },
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      phone: user.phone,
      scopes: user.scopes.map((s) => ({
        districtId: s.districtId,
        districtName: s.district.name,
        wardId: s.wardId,
        wardName: s.ward?.name ?? null,
      })),
    },
  };
}

export async function refresh(refreshToken: string) {
  try {
    const payload = jwt.verify(refreshToken, config.jwt.refreshSecret) as {
      sub: string;
      email: string;
      role: string;
    };

    const stored = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedError('Invalid refresh token');
    }

    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user || user.status !== 'active') {
      throw new UnauthorizedError('User not found');
    }

    await prisma.refreshToken.delete({ where: { token: refreshToken } });

    const newAccessToken = signAccessToken(user);
    const newRefreshToken = signRefreshToken(user);
    const expiresAt = refreshTokenExpiresAt();

    await prisma.refreshToken.create({
      data: { userId: user.id, token: newRefreshToken, expiresAt },
    });

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  } catch {
    throw new UnauthorizedError('Invalid refresh token');
  }
}

export async function logout(refreshToken: string) {
  await prisma.refreshToken.deleteMany({ where: { token: refreshToken } });
}

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { scopes: { include: { district: true, ward: true } } },
  });

  if (!user) throw new UnauthorizedError('User not found');

  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    phone: user.phone,
    status: user.status,
    scopes: user.scopes.map((s) => ({
      districtId: s.districtId,
      districtName: s.district.name,
      wardId: s.wardId,
      wardName: s.ward?.name ?? null,
    })),
  };
}

export { uuidv4 };
