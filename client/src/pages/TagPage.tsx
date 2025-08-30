import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { trpc } from '../trpc'
import { Calendar, User, Tag, ArrowRight } from 'lucide-react'
import { format } from 'date-fns'

export default function TagPage() {
  const { tag } = useParams<{ tag: string }>()
  const [page, setPage] = useState(1)

  const { data: postsData, isLoading } = trpc.posts.getByTag.useQuery(
    {
      tag: tag!,
      page,
      limit: 10,
    },
    { enabled: !!tag }
  )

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
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center space-x-2 px-4 py-2 bg-primary-100 text-primary-700 rounded-full mb-6">
          <Tag className="h-5 w-5" />
          <span className="font-medium">Tag</span>
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Posts tagged with "{tag}"
        </h1>
        {postsData && (
          <p className="text-xl text-gray-600">
            {postsData.total} post{postsData.total !== 1 ? 's' : ''} found
          </p>
        )}
      </div>

      {/* Posts Grid */}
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
                  <a href={`/posts/${post.slug}`} className="hover:text-primary-600">
                    {post.title}
                  </a>
                </h3>
                <p className="text-gray-600 mb-4 line-clamp-3">
                  {post.excerpt}
                </p>
                {post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {post.tags.slice(0, 3).map((postTag) => (
                      <a
                        key={postTag}
                        href={`/tags/${postTag}`}
                        className={`inline-flex items-center space-x-1 px-2 py-1 text-xs rounded-full transition-colors ${
                          postTag === tag
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-primary-100 hover:text-primary-700'
                        }`}
                      >
                        <Tag className="h-3 w-3" />
                        <span>{postTag}</span>
                      </a>
                    ))}
                    {post.tags.length > 3 && (
                      <span className="text-xs text-gray-500">
                        +{post.tags.length - 3} more
                      </span>
                    )}
                  </div>
                )}
                <a
                  href={`/posts/${post.slug}`}
                  className="inline-flex items-center space-x-1 text-primary-600 hover:text-primary-700 font-medium"
                >
                  <span>Read More</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Tag className="h-16 w-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">No posts found</h3>
          <p className="text-gray-600 mb-6">
            No posts have been tagged with "{tag}" yet.
          </p>
          <a href="/" className="btn btn-primary">
            Browse All Posts
          </a>
        </div>
      )}

      {/* Pagination */}
      {postsData && postsData.totalPages > 1 && (
        <div className="flex justify-center mt-12">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="btn btn-outline disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-gray-700">
              Page {page} of {postsData.totalPages}
            </span>
            <button
              onClick={() => setPage(Math.min(postsData.totalPages, page + 1))}
              disabled={page === postsData.totalPages}
              className="btn btn-outline disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
