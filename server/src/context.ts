import type { FetchCreateContextFnOptions } from '@trpc/server/adapters/fetch';
import { getUserFromSession } from './auth.js';
import type { User } from './db.js';

export const createContext = async (opts: FetchCreateContextFnOptions) => {
  let user: User | null = null;

  const cookies = opts.req.headers.get('cookie');
  if (!cookies) return { user: null };
  
  const sessionId = cookies.split(';')
    .find(c => c.trim().startsWith('session='))
    ?.split('=')[1];
  
  if (!sessionId) return { user: null };
  
  user = getUserFromSession(sessionId);
  return { user };
};

export type Context = Awaited<ReturnType<typeof createContext>>;
