import { router } from '../trpc.js';
import { authRouter } from './auth.js';
import { postsRouter } from './posts.js';
import { commentsRouter } from './comments.js';
import { rssRouter } from './rss.js';
import { pagesRouter } from './pages.js';
import { navigationRouter } from './navigation.js';

export const appRouter = router({
  auth: authRouter,
  posts: postsRouter,
  comments: commentsRouter,
  rss: rssRouter,
  pages: pagesRouter,
  navigation: navigationRouter,
});

export type AppRouter = typeof appRouter;
