import { z } from 'zod';
import { router, publicProcedure } from '../trpc.js';
import { posts, users } from '../db.js';
import RSS from 'rss';

export const rssRouter = router({
  generateFeed: publicProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).default(20),
    }))
    .query(async ({ input }) => {
      const publishedPosts = posts.filter(p => p.published)
        .sort((a, b) => new Date(b.publishedAt!).getTime() - new Date(a.publishedAt!).getTime())
        .slice(0, input.limit);
      
      const feed = new RSS({
        title: 'My Blog',
        description: 'A modern blog platform',
        feed_url: 'http://localhost:3000/rss',
        site_url: 'http://localhost:3000',
        image_url: 'http://localhost:3000/logo.png',
        managingEditor: 'admin@example.com',
        webMaster: 'admin@example.com',
        copyright: '2024 My Blog',
        language: 'en',
        pubDate: new Date().toUTCString(),
        ttl: 60,
      });
      
      publishedPosts.forEach(post => {
        const author = users.get(post.authorId);
        feed.item({
          title: post.title,
          description: post.excerpt,
          url: `http://localhost:3000/posts/${post.slug}`,
          guid: post.id,
          categories: post.tags,
          author: author?.username || 'Unknown',
          date: post.publishedAt?.toUTCString() || new Date().toUTCString(),
        });
      });
      
      return feed.xml({ indent: true });
    }),
    
  generateTagFeed: publicProcedure
    .input(z.object({
      tag: z.string(),
      limit: z.number().min(1).max(100).default(20),
    }))
    .query(async ({ input }) => {
      const tagPosts = posts.filter(p => 
        p.published && p.tags.includes(input.tag)
      ).sort((a, b) => 
        new Date(b.publishedAt!).getTime() - new Date(a.publishedAt!).getTime()
      ).slice(0, input.limit);
      
      const feed = new RSS({
        title: `My Blog - ${input.tag}`,
        description: `Posts tagged with ${input.tag}`,
        feed_url: `http://localhost:3000/rss/tag/${input.tag}`,
        site_url: `http://localhost:3000/tags/${input.tag}`,
        image_url: 'http://localhost:3000/logo.png',
        managingEditor: 'admin@example.com',
        webMaster: 'admin@example.com',
        copyright: '2024 My Blog',
        language: 'en',
        pubDate: new Date().toUTCString(),
        ttl: 60,
      });
      
      tagPosts.forEach(post => {
        const author = users.get(post.authorId);
        feed.item({
          title: post.title,
          description: post.excerpt,
          url: `http://localhost:3000/posts/${post.slug}`,
          guid: post.id,
          categories: post.tags,
          author: author?.username || 'Unknown',
          date: post.publishedAt?.toUTCString() || new Date().toUTCString(),
        });
      });
      
      return feed.xml({ indent: true });
    }),
});
