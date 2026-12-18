import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';

const COOKIE = 'studyspace_token';
export function signToken(userId: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET must contain at least 32 characters');
  return jwt.sign({ sub: userId }, secret, { expiresIn: '14d' });
}
export function setAuthCookie(res: Response, token: string) {
  res.cookie(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 14 * 86400000 });
}
export interface AuthedRequest extends Request { userId?: string }
export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const token = req.cookies?.[COOKIE];
  if (!token) return res.status(401).json({ error: 'Please sign in to continue.' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as jwt.JwtPayload;
    if (!payload.sub) throw new Error('Invalid token');
    req.userId = payload.sub;
    next();
  } catch { return res.status(401).json({ error: 'Your session has expired. Please sign in again.' }); }
}
