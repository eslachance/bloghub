import { z } from 'zod';
import { router, publicProcedure, protectedProcedure } from '../trpc.js';
import { pages } from '../db.js';
import { randomUUID } from 'crypto';

export const pagesRouter = router({
  getAll: publicProcedure
    .input(z.object({
      published: z.boolean().optional(),
    }))
    .query(async ({ input }) => {
      let allPages = pages.values();
      
      // If published is specified, filter by it
      if (input.published !== undefined) {
        allPages = allPages.filter(p => p.published === input.published);
      }
      
      return {
        pages: allPages,
        total: allPages.length,
      };
    }),
    
  getUserPages: protectedProcedure
    .query(async () => {
      // For now, all users can see all pages in the dashboard
      // In the future, you might want to add page ownership
      const allPages = pages.values();
      
      return {
        pages: allPages,
        total: allPages.length,
      };
    }),
    
  getBySlug: publicProcedure
    .input(z.object({
      slug: z.string(),
    }))
    .query(async ({ input }) => {
      const page = pages.find(p => p.slug === input.slug && p.published);
      if (!page) return null;
      
      return page;
    }),

  getById: publicProcedure
    .input(z.object({
      id: z.string(),
    }))
    .query(async ({ input }) => {
      const page = pages.get(input.id);
      return page;
    }),
    
  create: protectedProcedure
    .input(z.object({
      title: z.string().min(1),
      content: z.string().min(1),
      slug: z.string().optional(),
      published: z.boolean().default(false),
    }))
    .mutation(async ({ input }) => {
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
      while (pages.find(p => p.slug === finalSlug)) {
        finalSlug = `${slug}-${counter}`;
        counter++;
      }
      
      const pageId = randomUUID();
      
      const page = {
        id: pageId,
        title: input.title,
        slug: finalSlug,
        content: input.content,
        published: input.published,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      pages.set(pageId, page);
      
      return page;
    }),
    
  update: protectedProcedure
    .input(z.object({
      id: z.string(),
      title: z.string().min(1).optional(),
      content: z.string().min(1).optional(),
      slug: z.string().optional(),
      published: z.boolean().optional(),
    }))
    .mutation(async ({ input }) => {
      const page = pages.get(input.id);
      if (!page) {
        throw new Error('Page not found');
      }
      
      let updatedSlug = page.slug;
      if (input.slug !== undefined) {
        // Clean the custom slug
        updatedSlug = input.slug
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');
        
        // Ensure unique slug (excluding current page)
        let finalSlug = updatedSlug;
        let counter = 1;
        while (pages.find(p => p.slug === finalSlug && p.id !== input.id)) {
          finalSlug = `${updatedSlug}-${counter}`;
          counter++;
        }
        updatedSlug = finalSlug;
      }
      
      const updatedPage = {
        ...page,
        ...input,
        slug: updatedSlug,
        updatedAt: new Date(),
      };
      
      pages.set(input.id, updatedPage);
      
      return updatedPage;
    }),
    
  delete: protectedProcedure
    .input(z.object({
      id: z.string(),
    }))
    .mutation(async ({ input }) => {
      const page = pages.get(input.id);
      if (!page) {
        throw new Error('Page not found');
      }
      
      pages.delete(input.id);
      return { success: true };
    }),
});
