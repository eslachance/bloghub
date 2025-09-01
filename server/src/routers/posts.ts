import { z } from 'zod';
import { router, publicProcedure, protectedProcedure } from '../trpc.js';
import { posts, users, type Post } from '../db.js';
import { randomUUID } from 'crypto';

export const postsRouter = router({
  getAll: publicProcedure
    .input(z.object({
      page: z.number().min(1).default(1),
      limit: z.number().min(1).max(50).default(10),
      published: z.boolean().optional(),
    }))
    .query(async ({ input }) => {
      let allPosts = posts.values();
      
      // If published is specified, filter by it
      if (input.published !== undefined) {
        allPosts = allPosts.filter(p => p.published === input.published);
      }
      
      return {
        posts: allPosts.map(post => ({
          ...post,
          author: users.get(post.authorId),
        })),
        total: allPosts.length,
      };
    }),
    
  getUserPosts: protectedProcedure
    .input(z.object({
      page: z.number().min(1).default(1),
      limit: z.number().min(1).max(50).default(10),
      published: z.boolean().optional(),
    }))
    .query(async ({ input, ctx }) => {
            // Convert to array first, then filter
      const allPosts = posts.values();
      let userPosts = allPosts.filter((p: Post) => p.authorId === ctx.user.id);
      
      // If published is specified, filter by it
      if (input.published !== undefined) {
        userPosts = userPosts.filter((p: Post) => p.published === input.published);
      }
      
      return {
        posts: userPosts.map((post: Post) => ({
          ...post,
          author: ctx.user,
        })),
        total: userPosts.length,
      };
    }),
    
  getBySlug: publicProcedure
    .input(z.object({
      slug: z.string(),
    }))
    .query(async ({ input }) => {
      const post = posts.find(p => p.slug === input.slug && p.published);
      if (!post) return null;
      
      return {
        ...post,
        author: users.get(post.authorId),
      };
    }),

  getById: publicProcedure
    .input(z.object({
      id: z.string(),
    }))
    .query(async ({ input }) => {
      const post = posts.get(input.id);
      return post;
    }),
    
  search: publicProcedure
    .input(z.object({
      query: z.string(),
      page: z.number().min(1).default(1),
      limit: z.number().min(1).max(50).default(10),
    }))
    .query(async ({ input }) => {
      const searchTerm = input.query.toLowerCase();
      const allPosts = posts.filter(p => p.published);
      
      const matchingPosts = allPosts.filter(post => 
        post.title.toLowerCase().includes(searchTerm) ||
        post.content.toLowerCase().includes(searchTerm) ||
        post.tags.some(tag => tag.toLowerCase().includes(searchTerm))
      );
      
      const start = (input.page - 1) * input.limit;
      const end = start + input.limit;
      const paginatedPosts = matchingPosts.slice(start, end);
      
      return {
        posts: paginatedPosts.map(post => ({
          ...post,
          author: users.get(post.authorId),
        })),
        total: matchingPosts.length,
        page: input.page,
        totalPages: Math.ceil(matchingPosts.length / input.limit),
      };
    }),
    
  create: protectedProcedure
    .input(z.object({
      title: z.string().min(1),
      content: z.string().min(1),
      excerpt: z.string().optional(),
      tags: z.array(z.string()).default([]),
      featuredImage: z.string().optional(),
      slug: z.string().optional(),
      published: z.boolean().default(false),
    }))
    .mutation(async ({ input, ctx }) => {
      // Use custom slug if provided, otherwise generate from title
      let slug = input.slug;
      if (!slug) {
        slug = input.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');
      } else {
        // Clean the custom slug
        slug = slug
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');
      }
      
      // Ensure unique slug
      let finalSlug = slug;
      let counter = 1;
      while (posts.find(p => p.slug === finalSlug)) {
        finalSlug = `${slug}-${counter}`;
        counter++;
      }
      
      const postId = randomUUID();
      const excerpt = input.excerpt || input.content.substring(0, 200) + '...';
      
      const post = {
        id: postId,
        title: input.title,
        slug: finalSlug,
        content: input.content,
        excerpt,
        authorId: ctx.user.id,
        published: input.published,
        publishedAt: input.published ? new Date() : undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
        tags: input.tags,
        featuredImage: input.featuredImage,
      };
      
      posts.set(postId, post);
      
      return {
        ...post,
        author: ctx.user,
      };
    }),
    
  update: protectedProcedure
    .input(z.object({
      id: z.string(),
      title: z.string().min(1).optional(),
      content: z.string().min(1).optional(),
      excerpt: z.string().optional(),
      tags: z.array(z.string()).optional(),
      featuredImage: z.string().optional(),
      slug: z.string().optional(),
      published: z.boolean().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const post = posts.get(input.id);
      if (!post) {
        throw new Error('Post not found');
      }
      
      if (post.authorId !== ctx.user.id && ctx.user.role !== 'admin') {
        throw new Error('You can only edit your own posts');
      }
      
      let updatedSlug = post.slug;
      if (input.slug !== undefined) {
        // Clean the custom slug
        updatedSlug = input.slug
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');
        
        // Ensure unique slug (excluding current post)
        let finalSlug = updatedSlug;
        let counter = 1;
        while (posts.find(p => p.slug === finalSlug && p.id !== input.id)) {
          finalSlug = `${updatedSlug}-${counter}`;
          counter++;
        }
        updatedSlug = finalSlug;
      }
      
      const updatedPost = {
        ...post,
        ...input,
        slug: updatedSlug,
        updatedAt: new Date(),
        publishedAt: input.published && !post.published ? new Date() : post.publishedAt,
      };
      
      posts.set(input.id, updatedPost);
      
      return {
        ...updatedPost,
        author: users.get(updatedPost.authorId),
      };
    }),
    
  delete: protectedProcedure
    .input(z.object({
      id: z.string(),
    }))
    .mutation(async ({ input, ctx }) => {
      const post = posts.get(input.id);
      if (!post) {
        throw new Error('Post not found');
      }
      
      if (post.authorId !== ctx.user.id && ctx.user.role !== 'admin') {
        throw new Error('You can only delete your own posts');
      }
      
      posts.delete(input.id);
      return { success: true };
    }),
    
  getTags: publicProcedure
    .query(async () => {
      const allTags = new Set<string>();
      posts.values().forEach(post => {
        post.tags.forEach(tag => allTags.add(tag));
      });
      
      return Array.from(allTags).sort();
    }),
    
  getByTag: publicProcedure
    .input(z.object({
      tag: z.string(),
      page: z.number().min(1).default(1),
      limit: z.number().min(1).max(50).default(10),
    }))
    .query(async ({ input }) => {
      const allPosts = posts.filter(p => 
        p.published && p.tags.includes(input.tag)
      );
      
      const start = (input.page - 1) * input.limit;
      const end = start + input.limit;
      const paginatedPosts = allPosts.slice(start, end);
      
      return {
        posts: paginatedPosts.map(post => ({
          ...post,
          author: users.get(post.authorId),
        })),
        total: allPosts.length,
        page: input.page,
        totalPages: Math.ceil(allPosts.length / input.limit),
      };
    }),
});
