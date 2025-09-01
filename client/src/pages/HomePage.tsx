import { useState } from 'react'
import { Link } from 'react-router-dom'
import { trpc } from '../trpc'
import { Calendar, User, Tag, ArrowRight, BookOpen } from 'lucide-react'
import { format } from 'date-fns'

export default function HomePage() {
  const [page, setPage] = useState(1)
  
  const { data: postsData, isLoading } = trpc.posts.getAll.useQuery({
    page,
    limit: 6,
    published: true,
  })
  
  const { data: tags } = trpc.posts.getTags.useQuery()

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="text-center py-16 bg-linear-to-r from-primary-600 to-primary-700 rounded-2xl text-white">
        <div className="max-w-3xl mx-auto px-4">
          <BookOpen className="h-16 w-16 mx-auto mb-6 text-primary-200" />
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Welcome to BlogHub
          </h1>
          <p className="text-xl md:text-2xl text-primary-100 mb-8">
            Discover amazing stories, share your thoughts, and connect with writers from around the world.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/search"
              className="btn bg-white text-primary-600 hover:bg-gray-100 px-8 py-3 text-lg"
            >
              Explore Posts
            </Link>
            <Link
              to="/register"
              className="btn border-2 border-white text-white hover:bg-white hover:text-primary-600 px-8 py-3 text-lg"
            >
              Start Writing
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Posts */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Latest Posts</h2>
          <Link
            to="/search"
            className="flex items-center space-x-2 text-primary-600 hover:text-primary-700 font-medium"
          >
            <span>View All</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {postsData?.posts && postsData.posts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {postsData.posts.map((post) => (
              <article key={post.id} className="card overflow-hidden hover:shadow-lg transition-shadow">
                {post.featuredImage && (
                  <img
                    src={post.featuredImage}
                    alt={post.title}
                    className="w-full h-48 object-cover"
                  />
                )}
                <div className="p-6">
                  <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3">
                    <div className="flex items-center space-x-1">
                      <User className="h-4 w-4" />
                      <span>{post.author?.username || 'Unknown'}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {post.publishedAt ? format(new Date(post.publishedAt), 'MMM d, yyyy') : 'Draft'}
                      </span>
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3 line-clamp-2">
                    <Link to={`/posts/${post.slug}`} className="hover:text-primary-600">
                      {post.title}
                    </Link>
                  </h3>
                  <p className="text-gray-600 mb-4 line-clamp-3">
                    {post.excerpt}
                  </p>
                  {post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {post.tags.slice(0, 3).map((tag) => (
                        <Link
                          key={tag}
                          to={`/tags/${tag}`}
                          className="inline-flex items-center space-x-1 px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded-full hover:bg-primary-200 transition-colors"
                        >
                          <Tag className="h-3 w-3" />
                          <span>{tag}</span>
                        </Link>
                      ))}
                      {post.tags.length > 3 && (
                        <span className="text-xs text-gray-500">
                          +{post.tags.length - 3} more
                        </span>
                      )}
                    </div>
                  )}
                  <Link
                    to={`/posts/${post.slug}`}
                    className="inline-flex items-center space-x-1 text-primary-600 hover:text-primary-700 font-medium"
                  >
                    <span>Read More</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <BookOpen className="h-16 w-16 mx-auto text-gray-300 mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">No posts yet</h3>
            <p className="text-gray-600 mb-6">Be the first to share your story!</p>
            <Link to="/create-post" className="btn btn-primary">
              Create Your First Post
            </Link>
          </div>
        )}

        {/* Pagination */}
        {postsData && postsData.total > 10 && (
          <div className="flex justify-center mt-8">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="btn btn-outline disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="px-4 py-2 text-gray-700">
                Page {page} of {Math.ceil(postsData.total / 10)}
              </span>
              <button
                onClick={() => setPage(Math.min(Math.ceil(postsData.total / 10), page + 1))}
                disabled={page === Math.ceil(postsData.total / 10)}
                className="btn btn-outline disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Popular Tags */}
      {tags && tags.length > 0 && (
        <section>
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Popular Tags</h2>
          <div className="flex flex-wrap gap-3">
            {tags.slice(0, 20).map((tag) => (
              <Link
                key={tag}
                to={`/tags/${tag}`}
                className="inline-flex items-center space-x-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-full hover:bg-primary-100 hover:text-primary-700 transition-colors"
              >
                <Tag className="h-4 w-4" />
                <span>{tag}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
