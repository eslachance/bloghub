import { z } from 'zod';
import { router, protectedProcedure, adminProcedure } from '../trpc.js';
import { navigation, pages, posts } from '../db.js';
import { randomUUID } from 'crypto';

const navigationItemSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  type: z.enum(['builtin', 'page', 'post', 'custom']),
  target: z.string().min(1, 'Target is required'),
  parentId: z.string().optional(),
  order: z.number().int().min(0),
  published: z.boolean().default(true),
});

export const navigationRouter = router({
  // Get all navigation items (hierarchical)
  getAll: protectedProcedure.query(() => {
    const allItems = Array.from(navigation.values());
    
    // Build hierarchical structure
    const buildTree = (parentId?: string): any[] => {
      return allItems
        .filter(item => item.parentId === parentId)
        .sort((a, b) => a.order - b.order)
        .map(item => ({
          ...item,
          children: buildTree(item.id),
        }));
    };
    
    return buildTree();
  }),

  // Get published navigation items for public use
  getPublic: protectedProcedure.query(() => {
    const allItems = Array.from(navigation.values())
      .filter(item => item.published)
      .sort((a, b) => a.order - b.order);
    
    // Build hierarchical structure
    const buildTree = (parentId?: string): any[] => {
      return allItems
        .filter(item => item.parentId === parentId)
        .sort((a, b) => a.order - b.order)
        .map(item => ({
          ...item,
          children: buildTree(item.id),
        }));
    };
    
    return buildTree();
  }),

  // Create new navigation item
  create: adminProcedure
    .input(navigationItemSchema)
    .mutation(({ input }) => {
      const id = randomUUID();
      const now = new Date();
      
      const newItem: any = {
        id,
        ...input,
        createdAt: now,
        updatedAt: now,
      };
      
      navigation.set(id, newItem);
      return newItem;
    }),

  // Update navigation item
  update: adminProcedure
    .input(z.object({
      id: z.string(),
      ...navigationItemSchema.partial(),
    }))
    .mutation(({ input }) => {
      const { id, ...updates } = input;
      const existing = navigation.get(id);
      
      if (!existing) {
        throw new Error('Navigation item not found');
      }
      
      const updatedItem = {
        ...existing,
        ...updates,
        updatedAt: new Date(),
      };
      
      navigation.set(id, updatedItem);
      return updatedItem;
    }),

  // Delete navigation item
  delete: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ input }) => {
      const { id } = input;
      const existing = navigation.get(id);
      
      if (!existing) {
        throw new Error('Navigation item not found');
      }
      
      // Check if item has children
      const hasChildren = Array.from(navigation.values()).some(item => item.parentId === id);
      if (hasChildren) {
        throw new Error('Cannot delete navigation item with children. Remove children first.');
      }
      
      navigation.delete(id);
      return { success: true };
    }),

  // Reorder navigation items
  reorder: adminProcedure
    .input(z.object({
      items: z.array(z.object({
        id: z.string(),
        order: z.number(),
        parentId: z.string().optional(),
      })),
    }))
    .mutation(({ input }) => {
      const { items } = input;
      
      items.forEach(({ id, order, parentId }) => {
        const existing = navigation.get(id);
        if (existing) {
          navigation.set(id, {
            ...existing,
            order,
            parentId,
            updatedAt: new Date(),
          });
        }
      });
      
      return { success: true };
    }),

  // Get available targets for navigation items
  getTargets: adminProcedure.query(() => {
    const builtinPages = [
      { type: 'builtin', id: 'home', title: 'Home', target: '/' },
      { type: 'builtin', id: 'search', title: 'Search', target: '/search' },
      { type: 'builtin', id: 'tags', title: 'Tags', target: '/tags' },
      { type: 'builtin', id: 'about', title: 'About', target: '/about' },
      { type: 'builtin', id: 'contact', title: 'Contact', target: '/contact' },
    ];
    
    const customPages = Array.from(pages.values())
      .filter((page: any) => page.published)
      .map((page: any) => ({
        type: 'page' as const,
        id: page.id,
        title: page.title,
        target: `/pages/${page.slug}`,
      }));
    
    const blogPosts = Array.from(posts.values())
      .filter((post: any) => post.published)
      .map((post: any) => ({
        type: 'post' as const,
        id: post.id,
        title: post.title,
        target: `/posts/${post.slug}`,
      }));
    
    return {
      builtin: builtinPages,
      pages: customPages,
      posts: blogPosts,
    };
  }),
});
