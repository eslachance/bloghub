import { trpc } from '../trpc'
import { Tag, Hash } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function TagsPage() {
  const { data: tags, isLoading, error } = trpc.posts.getTags.useQuery()

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center space-x-2 px-4 py-2 bg-primary-100 text-primary-700 rounded-full mb-6">
            <Tag className="h-5 w-5" />
            <span className="font-medium">Tags</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            All Tags
          </h1>
          <p className="text-xl text-gray-600">
            Discover topics and categories
          </p>
        </div>
        
        <div className="animate-pulse">
          <div className="flex flex-wrap gap-4 justify-center">
            {[...Array(20)].map((_, i) => (
              <div key={i} className="h-8 bg-gray-200 rounded-full w-24"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto text-center py-12">
        <Tag className="h-16 w-16 mx-auto text-gray-300 mb-4" />
        <h3 className="text-xl font-medium text-gray-900 mb-2">Error loading tags</h3>
        <p className="text-gray-600 mb-6">
          {error.message || 'Something went wrong while loading the tags.'}
        </p>
        <button 
          onClick={() => window.location.reload()} 
          className="btn btn-primary"
        >
          Try Again
        </button>
      </div>
    )
  }

  if (!tags || tags.length === 0) {
    return (
      <div className="max-w-6xl mx-auto text-center py-12">
        <Tag className="h-16 w-16 mx-auto text-gray-300 mb-4" />
        <h3 className="text-xl font-medium text-gray-900 mb-2">No tags found</h3>
        <p className="text-gray-600 mb-6">
          No tags have been created yet. Start by creating some posts with tags!
        </p>
        <Link to="/create-post" className="btn btn-primary">
          Create Your First Post
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center space-x-2 px-4 py-2 bg-primary-100 text-primary-700 rounded-full mb-6">
          <Tag className="h-5 w-5" />
          <span className="font-medium">Tags</span>
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          All Tags
        </h1>
        <p className="text-xl text-gray-600">
          Discover {tags.length} topic{tags.length !== 1 ? 's' : ''} and categories
        </p>
      </div>

      {/* Tag Cloud */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <div className="flex flex-wrap gap-4 justify-center">
          {tags.map((tag) => (
            <Link
              key={tag}
              to={`/tags/${tag}`}
              className="group inline-flex items-center space-x-2 px-4 py-2 bg-gray-50 hover:bg-primary-50 text-gray-700 hover:text-primary-700 rounded-full transition-all duration-200 hover:scale-105 hover:shadow-md"
            >
              <Hash className="h-4 w-4" />
              <span className="font-medium">{tag}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Additional Info */}
      <div className="mt-12 text-center">
        <p className="text-gray-600 mb-4">
          Click on any tag to see all posts with that tag
        </p>
        <div className="flex items-center justify-center space-x-6 text-sm text-gray-500">
          <div className="flex items-center space-x-2">
            <Tag className="h-4 w-4" />
            <span>{tags.length} total tags</span>
          </div>
          <div className="flex items-center space-x-2">
            <Hash className="h-4 w-4" />
            <span>Click to explore</span>
          </div>
        </div>
      </div>
    </div>
  )
}

