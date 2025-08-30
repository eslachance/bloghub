import { z } from 'zod';
import { router, publicProcedure, protectedProcedure, adminProcedure } from '../trpc.js';
import { comments, posts } from '../db.js';
import { randomUUID } from 'crypto';

export const commentsRouter = router({
  getByPost: publicProcedure
    .input(z.object({
      postId: z.string(),
      approved: z.boolean().default(true),
    }))
    .query(async ({ input }) => {
      const postComments = comments.filter(c => 
        c.postId === input.postId && c.approved === input.approved
      );

      console.log('postComments: ', typeof postComments, postComments);
      
      return postComments.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }),
    
  create: publicProcedure
    .input(z.object({
      postId: z.string(),
      authorName: z.string().min(1),
      authorEmail: z.string().email(),
      content: z.string().min(1).max(1000),
    }))
    .mutation(async ({ input }) => {
      const post = posts.get(input.postId);
      if (!post || !post.published) {
        throw new Error('Post not found or not published');
      }
      
      const commentId = randomUUID();
      const comment = {
        id: commentId,
        postId: input.postId,
        authorName: input.authorName,
        authorEmail: input.authorEmail,
        content: input.content,
        approved: false, // Comments need approval by default
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      comments.set(commentId, comment);
      
      return comment;
    }),
    
  approve: adminProcedure
    .input(z.object({
      id: z.string(),
    }))
    .mutation(async ({ input }) => {
      const comment = comments.get(input.id);
      if (!comment) {
        throw new Error('Comment not found');
      }
      
      comment.approved = true;
      comment.updatedAt = new Date();
      comments.set(input.id, comment);
      
      return comment;
    }),
    
  delete: adminProcedure
    .input(z.object({
      id: z.string(),
    }))
    .mutation(async ({ input }) => {
      const comment = comments.get(input.id);
      if (!comment) {
        throw new Error('Comment not found');
      }
      
      comments.delete(input.id);
      return { success: true };
    }),
    
  getPending: adminProcedure
    .query(async () => {
      const pendingComments = comments.filter(c => !c.approved);
      return pendingComments.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }),
    
  update: adminProcedure
    .input(z.object({
      id: z.string(),
      content: z.string().min(1).max(1000),
    }))
    .mutation(async ({ input }) => {
      const comment = comments.get(input.id);
      if (!comment) {
        throw new Error('Comment not found');
      }
      
      comment.content = input.content;
      comment.updatedAt = new Date();
      comments.set(input.id, comment);
      
      return comment;
    }),
});
