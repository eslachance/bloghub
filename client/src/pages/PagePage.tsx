import { useParams, Link } from 'react-router-dom'
import { trpc } from '../trpc'
import { Calendar, Edit, ArrowLeft } from 'lucide-react'
import { format } from 'date-fns'
import { useAuth } from '../contexts/AuthContext'

export default function PagePage() {
  const { slug } = useParams<{ slug: string }>()
  const { user } = useAuth()
  
  const { data: page, isLoading, error } = trpc.pages.getBySlug.useQuery(
    { slug: slug! },
    { enabled: !!slug }
  )

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading page...</p>
      </div>
    )
  }

  if (error || !page) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Page Not Found</h1>
        <p className="text-gray-600">The page you're looking for doesn't exist or isn't published.</p>
        <Link to="/" className="btn btn-primary mt-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <Link to="/" className="flex items-center text-gray-500 hover:text-gray-700 transition-colors">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Link>
          
          {user && (
            <Link
              to={`/edit-page/${page.id}`}
              className="btn btn-secondary"
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit Page
            </Link>
          )}
        </div>
        
        <h1 className="text-4xl font-bold text-gray-900 mb-4">{page.title}</h1>
        
        <div className="flex items-center space-x-4 text-sm text-gray-500">
          <div className="flex items-center space-x-1">
            <Calendar className="h-4 w-4" />
            <span>Last updated: {format(new Date(page.updatedAt), 'MMM d, yyyy')}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="prose prose-lg max-w-none">
        <div 
          className="whitespace-pre-wrap text-gray-700 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: page.content.replace(/\n/g, '<br>') }}
        />
      </div>
    </div>
  )
}
