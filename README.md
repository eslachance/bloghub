# BlogHub - Modern Blog Platform

A beautiful, full-featured blog platform built with React, TypeScript, tRPC, and Hono. Features include markdown editing with live preview, user authentication, comments, search, RSS feeds, and more.

## 🚀 Features

### Core Features
- **Modern Tech Stack**: React + TypeScript + Vite + Tailwind CSS
- **Type-Safe APIs**: tRPC for end-to-end type safety
- **Beautiful UI**: Responsive design with Tailwind CSS and Lucide React icons
- **Markdown Support**: Rich content editing with live preview
- **User Authentication**: Secure session-based auth with bcrypt
- **Comments System**: Full commenting with approval workflow
- **Search Functionality**: Powerful search across posts and content
- **RSS Feeds**: Automatic RSS feed generation
- **Tag System**: Organize content with tags
- **Admin Dashboard**: Manage posts and moderate comments

### Technical Features
- **Server**: Hono framework with tRPC integration
- **Database**: Enmap for fast, persistent data storage
- **Authentication**: Session-based with bcrypt password hashing
- **Content**: Markdown rendering with syntax highlighting
- **Responsive**: Mobile-first design
- **Performance**: Optimized with React Query for caching

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/eslachance/bloghub.git
   cd trpc-blog
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development servers**
   ```bash
   npm run dev
   ```

This will start both the server (port 3000) and client (port 5173) in development mode.

## 🏗️ Project Structure

```
trpc-blog/
├── server/                 # Backend server
│   ├── src/
│   │   ├── db.ts          # Database setup and types
│   │   ├── auth.ts        # Authentication utilities
│   │   ├── trpc.ts        # tRPC configuration
│   │   ├── routers/       # API route handlers
│   │   │   ├── auth.ts    # Authentication routes
│   │   │   ├── posts.ts   # Post management
│   │   │   ├── comments.ts # Comment system
│   │   │   └── rss.ts     # RSS feed generation
│   │   └── index.ts       # Server entry point
│   └── package.json
├── client/                 # Frontend application
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/        # Page components
│   │   ├── contexts/     # React contexts
│   │   └── main.tsx      # App entry point
│   └── package.json
└── package.json           # Root package.json
```

## 🚀 Usage

### First Time Setup

1. **Create an admin account**
   ```bash
   # The server will be running on http://localhost:3000
   # Use the createAdmin endpoint with admin key: "your-secret-admin-key"
   ```

2. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3000
   - RSS Feed: http://localhost:3000/rss

### Creating Content

1. **Register/Login**: Create an account or sign in
2. **Create Posts**: Use the markdown editor with live preview
3. **Add Tags**: Organize your content with tags
4. **Publish**: Choose to publish immediately or save as draft

### Admin Features

- **Moderate Comments**: Approve or delete comments
- **Manage Posts**: Edit, delete, and manage all posts
- **User Management**: View and manage user accounts

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the server directory:

```env
PORT=3000
NODE_ENV=development
```

### Database

The application uses Enmap for data storage. Data is automatically persisted to JSON files in the server directory.

### Authentication

- Session-based authentication with cookies
- Password hashing with bcrypt
- Session expiration after 7 days

## 📚 API Endpoints

### Authentication
- `POST /trpc/auth.register` - User registration
- `POST /trpc/auth.login` - User login
- `POST /trpc/auth.logout` - User logout
- `GET /trpc/auth.me` - Get current user

### Posts
- `GET /trpc/posts.getAll` - Get all posts (paginated)
- `GET /trpc/posts.getBySlug` - Get post by slug
- `POST /trpc/posts.create` - Create new post
- `PUT /trpc/posts.update` - Update post
- `DELETE /trpc/posts.delete` - Delete post
- `GET /trpc/posts.search` - Search posts
- `GET /trpc/posts.getTags` - Get all tags
- `GET /trpc/posts.getByTag` - Get posts by tag

### Comments
- `GET /trpc/comments.getByPost` - Get comments for post
- `POST /trpc/comments.create` - Create comment
- `PUT /trpc/comments.approve` - Approve comment (admin)
- `DELETE /trpc/comments.delete` - Delete comment (admin)

### RSS Feeds
- `GET /rss` - Main RSS feed
- `GET /rss/tag/:tag` - Tag-specific RSS feed

## 🎨 Customization

### Styling

The application uses Tailwind CSS. You can customize the design by modifying:

- `client/tailwind.config.js` - Tailwind configuration
- `client/src/index.css` - Global styles
- Component-specific classes in each component

### Icons

All icons are from Lucide React. Browse available icons at [lucide.dev](https://lucide.dev).

### Content

- **Markdown Support**: Full markdown syntax with live preview
- **Code Highlighting**: Automatic syntax highlighting for code blocks
- **Images**: Support for featured images and inline images

## 🚀 Deployment

### Production Build

```bash
npm run build
```

This creates optimized builds for both server and client.

### Deployment Options

1. **Vercel/Netlify**: Deploy the client build
2. **Railway/Render**: Deploy the server
3. **Docker**: Containerize the application

### Environment Setup

For production, set these environment variables:

```env
NODE_ENV=production
PORT=3000
```

## 🔒 Security

- **Password Hashing**: bcrypt with 12 salt rounds
- **Session Management**: Secure cookie-based sessions
- **Input Validation**: Zod schema validation
- **CORS**: Configured for development and production
- **Rate Limiting**: Implement rate limiting for production

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

If you encounter any issues:

1. Check the console for error messages
2. Verify all dependencies are installed
3. Ensure ports 3000 and 5173 are available
4. Check the database files are writable

## 🎯 Roadmap

- [ ] Email notifications
- [ ] Social media sharing
- [ ] Advanced search filters
- [ ] User profiles
- [ ] Post categories
- [ ] Analytics dashboard
- [ ] Multi-language support
- [ ] Dark mode theme

---

Built with ❤️ using React, TypeScript, tRPC, and Hono.
