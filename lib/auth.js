import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDb } from './mongo';

const SECRET = process.env.JWT_SECRET || 'fallback-secret';

export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export function signToken(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: '30d' });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET);
  } catch {
    return null;
  }
}

export async function getUserFromRequest(request) {
  const auth = request.headers.get('authorization') || '';
  const token = auth.replace('Bearer ', '').trim();
  if (!token) return null;
  const decoded = verifyToken(token);
  if (!decoded?.id) return null;
  const db = await getDb();
  const user = await db.collection('users').findOne({ _id: decoded.id }, { projection: { passwordHash: 0 } });
  return user;
}

export function requireAuth(user) {
  if (!user) return { error: 'Unauthorized', status: 401 };
  return null;
}

export function requireAdmin(user) {
  if (!user) return { error: 'Unauthorized', status: 401 };
  if (user.role !== 'ADMIN') return { error: 'Forbidden', status: 403 };
  return null;
}
