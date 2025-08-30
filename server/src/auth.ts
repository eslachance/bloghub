import bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { users, sessions, User } from './db.js';

export const SALT_ROUNDS = 12;
export const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateSessionId(): string {
  return randomBytes(32).toString('hex');
}

export function createSession(userId: string): string {
  const sessionId = generateSessionId();
  const expiresAt = new Date(Date.now() + SESSION_DURATION);
  
  sessions.set(sessionId, {
    id: sessionId,
    userId,
    expiresAt,
    createdAt: new Date()
  });
  
  return sessionId;
}

export function getSession(sessionId: string): any {
  const session = sessions.get(sessionId);
  if (!session) return null;
  
  if (session.expiresAt < new Date()) {
    sessions.delete(sessionId);
    return null;
  }
  
  return session;
}

export function getUserFromSession(sessionId: string): User | null {
  const session = getSession(sessionId);
  if (!session) return null;
  
  return users.get(session.userId) || null;
}

export function deleteSession(sessionId: string): void {
  sessions.delete(sessionId);
}

export function cleanupExpiredSessions(): void {
  const now = new Date();
  for (const [sessionId, session] of sessions.entries()) {
    if (session.expiresAt < now) {
      sessions.delete(sessionId);
    }
  }
}

// Clean up expired sessions every hour
setInterval(cleanupExpiredSessions, 60 * 60 * 1000);
