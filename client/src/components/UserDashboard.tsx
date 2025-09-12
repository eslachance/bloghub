import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { trpc } from '../trpc'
import { 
  Plus, 
  Edit, 
  Trash2, 
  Calendar, 
  Tag,
  FileText
} from 'lucide-react'
import { format } from 'date-fns'

export default function UserDashboard() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<'posts' | 'pages'>('posts')

  const { data: userPosts, refetch: refetchPosts } = trpc.posts.getUserPosts.useQuery(
    {
      page: 1,
      limit: 50,
    },
    {
      enabled: !!user,
    }
  )

  const { data: userPages } = trpc.pages.getUserPages.useQuery(undefined, {
    enabled: !!user,
  })

  const deletePostMutation = trpc.posts.delete.useMutation({
    onSuccess: () => refetchPosts(),
  })

  const deletePageMutation = trpc.pages.delete.useMutation({
    onSuccess: () => {
      window.location.reload()
    },
  })

  const handleDeletePost = async (postId: string) => {
    if (confirm('Are you sure you want to delete this post?')) {
      try {
        await deletePostMutation.mutateAsync({ id: postId })
      } catch (error) {
        console.error('Error deleting post:', error)
      }
    }
  }

  const handleDeletePage = async (pageId: string) => {
    if (confirm('Are you sure you want to delete this page?')) {
      try {
        await deletePageMutation.mutateAsync({ id: pageId })
      } catch (error) {
        console.error('Error deleting page:', error)
      }
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome back, {user?.username}!</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="card p-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <FileText className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">My Posts</p>
              <p className="text-xl font-semibold text-gray-900">{userPosts?.posts?.length || 0}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <FileText className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">My Pages</p>
              <p className="text-xl font-semibold text-gray-900">{userPages?.pages?.length || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="mb-8">
        <nav className="flex space-x-8 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('posts')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'posts'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            My Posts
          </button>
          <button
            onClick={() => setActiveTab('pages')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'pages'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            My Pages
          </button>
        </nav>
      </div>

      {/* Content */}
      {activeTab === 'posts' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">My Posts</h2>
            <Link to="/create-post" className="btn btn-primary">
              <Plus className="h-4 w-4 mr-2" />
              Create New Post
            </Link>
          </div>

          {userPosts?.posts && userPosts.posts.length > 0 ? (
            <div className="space-y-6">
              {userPosts.posts.map((post) => (
                <div key={post.id} className="card p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-3">
                        <h3 className="text-xl font-semibold text-gray-900">
                          <Link to={`/posts/${post.slug}`} className="hover:text-primary-600">
                            {post.title}
                          </Link>
                        </h3>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          post.published
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {post.published ? 'Published' : 'Draft'}
                        </span>
                      </div>
                      
                      <p className="text-gray-600 mb-4 line-clamp-2">
                        {post.excerpt}
                      </p>
                      
                      <div className="flex items-center space-x-6 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4" />
                          <span>
                            {post.publishedAt 
                              ? format(new Date(post.publishedAt), 'MMM d, yyyy')
                              : format(new Date(post.createdAt), 'MMM d, yyyy')
                            }
                          </span>
                        </div>
                        {post.tags.length > 0 && (
                          <div className="flex items-center space-x-1">
                            <Tag className="h-4 w-4" />
                            <span>{post.tags.slice(0, 3).join(', ')}</span>
                            {post.tags.length > 3 && (
                              <span className="text-gray-400">+{post.tags.length - 3}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-4">
                      <Link
                        to={`/edit-post/${post.id}`}
                        className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => handleDeletePost(post.id)}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-300 mb-4">
                <FileText className="h-16 w-16 mx-auto" />
              </div>
              <h3 className="text-xl font-medium text-gray-900 mb-2">No posts yet</h3>
              <p className="text-gray-600 mb-6">Start writing your first post!</p>
              <Link to="/create-post" className="btn btn-primary">
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Post
              </Link>
            </div>
          )}
        </div>
      )}

      {activeTab === 'pages' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">My Pages</h2>
            <Link to="/create-page" className="btn btn-primary">
              <Plus className="h-4 w-4 mr-2" />
              Create New Page
            </Link>
          </div>

          {userPages?.pages && userPages.pages.length > 0 ? (
            <div className="space-y-6">
              {userPages.pages.map((page) => (
                <div key={page.id} className="card p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-3">
                        <h3 className="text-xl font-semibold text-gray-900">
                          <Link to={`/pages/${page.slug}`} className="hover:text-primary-600">
                            {page.title}
                          </Link>
                        </h3>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          page.published
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {page.published ? 'Published' : 'Draft'}
                        </span>
                      </div>
                      
                      <p className="text-gray-600 mb-4 line-clamp-2">
                        {page.content.substring(0, 150)}...
                      </p>
                      
                      <div className="flex items-center space-x-6 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4" />
                          <span>
                            Last updated: {format(new Date(page.updatedAt), 'MMM d, yyyy')}
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <FileText className="h-4 w-4" />
                          <span>/{page.slug}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-4">
                      <Link
                        to={`/edit-page/${page.id}`}
                        className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => handleDeletePage(page.id)}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-300 mb-4">
                <FileText className="h-16 w-16 mx-auto" />
              </div>
              <h3 className="text-xl font-medium text-gray-900 mb-2">No pages yet</h3>
              <p className="text-gray-600 mb-6">Create your first page!</p>
              <Link to="/create-page" className="btn btn-primary">
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Page
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
