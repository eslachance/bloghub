import { z } from 'zod';
import { router, publicProcedure, protectedProcedure } from '../trpc.js';
import { users } from '../db.js';
import { hashPassword, verifyPassword, createSession, deleteSession } from '../auth.js';
import { randomUUID } from 'crypto';

export const authRouter = router({
  register: publicProcedure
    .input(z.object({
      username: z.string().min(3).max(50),
      email: z.string().email(),
      password: z.string().min(8),
    }))
    .mutation(async ({ input, ctx }) => {
      // Check if user already exists
      const existingUser = users.find(u => 
        u.username === input.username || u.email === input.email
      );
      
      if (existingUser) {
        throw new Error('Username or email already exists');
      }
      
      const passwordHash = await hashPassword(input.password);
      const userId = randomUUID();
      
      const user = {
        id: userId,
        username: input.username,
        email: input.email,
        passwordHash,
        role: 'user' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      users.set(userId, user);
      
      const sessionId = createSession(userId);
      
      return {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
        sessionId,
      };
    }),
    
  login: publicProcedure
    .input(z.object({
      username: z.string(),
      password: z.string(),
    }))
    .mutation(async ({ input }) => {
      const user = users.find(u => u.username === input.username);
      
      if (!user) {
        throw new Error('Invalid credentials');
      }
      
      const isValidPassword = await verifyPassword(input.password, user.passwordHash);
      
      if (!isValidPassword) {
        throw new Error('Invalid credentials');
      }
      
      const sessionId = createSession(user.id);
      
      return {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
        sessionId,
      };
    }),
    
  logout: protectedProcedure
    .mutation(async ({ ctx }) => {
      // Note: We'll need to get the session ID from the request context
      // This will be handled in the Hono middleware
      return { success: true };
    }),
    
  me: protectedProcedure
    .query(({ ctx }) => {
      return {
        id: ctx.user.id,
        username: ctx.user.username,
        email: ctx.user.email,
        role: ctx.user.role,
      };
    }),
    
  createAdmin: publicProcedure
    .input(z.object({
      username: z.string().min(3).max(50),
      email: z.string().email(),
      password: z.string().min(8),
      adminKey: z.string(),
    }))
    .mutation(async ({ input }) => {
      // Simple admin key check - in production, use environment variables
      if (input.adminKey !== 'your-secret-admin-key') {
        throw new Error('Invalid admin key');
      }
      
      const existingUser = users.find(u => 
        u.username === input.username || u.email === input.email
      );
      
      if (existingUser) {
        throw new Error('Username or email already exists');
      }
      
      const passwordHash = await hashPassword(input.password);
      const userId = randomUUID();
      
      const user = {
        id: userId,
        username: input.username,
        email: input.email,
        passwordHash,
        role: 'admin' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      users.set(userId, user);
      
      return {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      };
    }),
});
