import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { trpc } from '../main'
import { Calendar, User, Tag, MessageCircle, Send } from 'lucide-react'
import { format } from 'date-fns'
import ReactMarkdown from 'react-markdown'

export default function PostPage() {
  const { slug } = useParams<{ slug: string }>()
  const [commentName, setCommentName] = useState('')
  const [commentEmail, setCommentEmail] = useState('')
  const [commentContent, setCommentContent] = useState('')
  const [isSubmittingComment, setIsSubmittingComment] = useState(false)

  const { data: post, isLoading } = trpc.posts.getBySlug.useQuery(
    { slug: slug! },
    { enabled: !!slug }
  )

  const { data: comments, refetch: refetchComments } = trpc.comments.getByPost.useQuery(
    { postId: post?.id || '', approved: true },
    { enabled: !!post?.id }
  )

  const createCommentMutation = trpc.comments.create.useMutation({
    onSuccess: () => {
      setCommentName('')
      setCommentEmail('')
      setCommentContent('')
      refetchComments()
    },
  })

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!post) return

    setIsSubmittingComment(true)
    try {
      await createCommentMutation.mutateAsync({
        postId: post.id,
        authorName: commentName,
        authorEmail: commentEmail,
        content: commentContent,
      })
    } catch (error) {
      console.error('Error submitting comment:', error)
    } finally {
      setIsSubmittingComment(false)
    }
  }

  if (isLoading) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
        <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-2/3"></div>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Post Not Found</h1>
        <p className="text-gray-600">The post you're looking for doesn't exist.</p>
      </div>
    )
  }

  return (
    <article className="max-w-4xl mx-auto">
      {/* Post Header */}
      <header className="mb-8">
        {post.featuredImage && (
          <img
            src={post.featuredImage}
            alt={post.title}
            className="w-full h-64 md:h-96 object-cover rounded-lg mb-6"
          />
        )}
        
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
          {post.title}
        </h1>
        
        <div className="flex items-center space-x-6 text-gray-600 mb-6">
          <div className="flex items-center space-x-2">
            <User className="h-5 w-5" />
            <span>{post.author?.username || 'Unknown'}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Calendar className="h-5 w-5" />
            <span>
              {post.publishedAt ? format(new Date(post.publishedAt), 'MMMM d, yyyy') : 'Draft'}
            </span>
          </div>
        </div>

        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <a
                key={tag}
                href={`/tags/${tag}`}
                className="inline-flex items-center space-x-1 px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm hover:bg-primary-200 transition-colors"
              >
                <Tag className="h-3 w-3" />
                <span>{tag}</span>
              </a>
            ))}
          </div>
        )}
      </header>

      {/* Post Content */}
      <div className="prose prose-lg max-w-none mb-12">
        <ReactMarkdown>{post.content}</ReactMarkdown>
      </div>

      {/* Comments Section */}
      <section className="border-t border-gray-200 pt-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
          <MessageCircle className="h-6 w-6" />
          <span>Comments ({comments?.length || 0})</span>
        </h2>

        {/* Comment Form */}
        <div className="card p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Leave a Comment</h3>
          <form onSubmit={handleSubmitComment} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="commentName" className="block text-sm font-medium text-gray-700 mb-1">
                  Name *
                </label>
                <input
                  id="commentName"
                  type="text"
                  required
                  value={commentName}
                  onChange={(e) => setCommentName(e.target.value)}
                  className="input"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label htmlFor="commentEmail" className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  id="commentEmail"
                  type="email"
                  required
                  value={commentEmail}
                  onChange={(e) => setCommentEmail(e.target.value)}
                  className="input"
                  placeholder="your@email.com"
                />
              </div>
            </div>
            <div>
              <label htmlFor="commentContent" className="block text-sm font-medium text-gray-700 mb-1">
                Comment *
              </label>
              <textarea
                id="commentContent"
                required
                value={commentContent}
                onChange={(e) => setCommentContent(e.target.value)}
                className="input h-32 resize-none"
                placeholder="Share your thoughts..."
              />
            </div>
            <button
              type="submit"
              disabled={isSubmittingComment}
              className="btn btn-primary"
            >
              <Send className="h-4 w-4 mr-2" />
              {isSubmittingComment ? 'Submitting...' : 'Post Comment'}
            </button>
          </form>
        </div>

        {/* Comments List */}
        {comments && comments.length > 0 ? (
          <div className="space-y-6">
            {comments.map((comment) => (
              <div key={comment.id} className="card p-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-primary-700 font-medium text-sm">
                        {comment.authorName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-900">{comment.authorName}</span>
                      <span className="text-gray-500 text-sm ml-2">
                        {format(new Date(comment.createdAt), 'MMM d, yyyy')}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-gray-700 leading-relaxed">{comment.content}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <MessageCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>No comments yet. Be the first to share your thoughts!</p>
          </div>
        )}
      </section>
    </article>
  )
}
