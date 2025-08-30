import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { trpcServer } from '@hono/trpc-server';
import { appRouter } from './routers/index.js';
import { deleteSession } from './auth.js';
import { createContext } from './context.js';

const app = new Hono();

// Middleware
app.use('*', logger());
app.use('*', cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
}));

// tRPC endpoint
app.use('/trpc/*', trpcServer({
  router: appRouter,
  createContext,
}));

// Logout endpoint (handles session deletion)
app.post('/logout', async (c) => {
  const cookies = c.req.header('cookie');
  if (cookies) {
    const sessionId = cookies.split(';')
      .find(c => c.trim().startsWith('session='))
      ?.split('=')[1];
    
    if (sessionId) {
      deleteSession(sessionId);
    }
  }
  
  return c.json({ success: true }, 200, {
    'Set-Cookie': 'session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax'
  });
});

// RSS feed endpoints
app.get('/rss', async (c) => {
  const caller = appRouter.createCaller({ user: null });
  const feed = await caller.rss.generateFeed({ limit: 20 });
  
  return new Response(feed, {
    headers: {
      'Content-Type': 'application/rss+xml',
    },
  });
});

app.get('/rss/tag/:tag', async (c) => {
  const tag = c.req.param('tag');
  const caller = appRouter.createCaller({ user: null });
  const feed = await caller.rss.generateTagFeed({ tag, limit: 20 });
  
  return new Response(feed, {
    headers: {
      'Content-Type': 'application/rss+xml',
    },
  });
});

// Health check
app.get('/health', (c) => c.json({ status: 'ok' }));

const port = process.env.PORT ? parseInt(process.env.PORT) : 3000;

console.log(`🚀 Server running on http://localhost:${port}`);

serve({
  fetch: app.fetch,
  port,
});
