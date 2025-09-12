import Enmap from 'enmap';

export interface User {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  role: 'admin' | 'author' | 'user';
  createdAt: Date;
  updatedAt: Date;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  authorId: string;
  published: boolean;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  tags: string[];
  featuredImage?: string;
}

export interface Comment {
  id: string;
  postId: string;
  authorName: string;
  authorEmail: string;
  content: string;
  approved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Session {
  id: string;
  userId: string;
  expiresAt: Date;
  createdAt: Date;
}

export interface Page {
  id: string;
  title: string;
  slug: string;
  content: string;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface NavigationItem {
  id: string;
  name: string;
  type: 'builtin' | 'page' | 'post' | 'custom';
  target: string; // URL or identifier
  parentId?: string; // For hierarchical structure
  order: number;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Initialize database tables
export const users = new Enmap<User>({ name: 'users' });
export const posts = new Enmap<Post>({ name: 'posts' });
export const comments = new Enmap<Comment>({ name: 'comments' });
export const sessions = new Enmap<Session>({ name: 'sessions' });
export const pages = new Enmap<Page>({ name: 'pages' });
export const navigation = new Enmap<NavigationItem>({ name: 'navigation' });
