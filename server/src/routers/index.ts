import { router } from '../trpc.js';
import { authRouter } from './auth.js';
import { postsRouter } from './posts.js';
import { commentsRouter } from './comments.js';
import { rssRouter } from './rss.js';
import { pagesRouter } from './pages.js';

export const appRouter = router({
  auth: authRouter,
  posts: postsRouter,
  comments: commentsRouter,
  rss: rssRouter,
  pages: pagesRouter,
});

export type AppRouter = typeof appRouter;
