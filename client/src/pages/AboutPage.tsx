import { BookOpen, Users, FileText, MessageCircle } from 'lucide-react'

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <BookOpen className="h-16 w-16 mx-auto text-primary-600 mb-6" />
        <h1 className="text-4xl font-bold text-gray-900 mb-4">About BlogHub</h1>
        <p className="text-xl text-gray-600">
          A modern platform for sharing stories and connecting with readers
        </p>
      </div>

      <div className="prose prose-lg max-w-none">
        <p>
          Welcome to BlogHub, a modern blog platform designed for writers, creators, and readers who 
          want to share their thoughts with the world. Our mission is to provide a beautiful, 
          intuitive, and powerful platform for content creation and discovery.
        </p>

        <h2>Our Mission</h2>
        <p>
          We believe that everyone has a story worth sharing. Whether you're a seasoned writer, 
          a passionate hobbyist, or someone with valuable insights to offer, BlogHub provides the 
          tools and community you need to reach your audience.
        </p>

        <h2>Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-8">
          <div className="card p-6">
            <div className="flex items-center space-x-3 mb-4">
              <FileText className="h-8 w-8 text-primary-600" />
              <h3 className="text-xl font-semibold">Rich Content Creation</h3>
            </div>
            <p className="text-gray-600">
              Write beautiful posts with our Markdown editor featuring live preview, 
              syntax highlighting, and powerful formatting options.
            </p>
          </div>

          <div className="card p-6">
            <div className="flex items-center space-x-3 mb-4">
              <Users className="h-8 w-8 text-primary-600" />
              <h3 className="text-xl font-semibold">Community Engagement</h3>
            </div>
            <p className="text-gray-600">
              Build meaningful connections through comments, likes, and discussions 
              with your readers and fellow writers.
            </p>
          </div>

          <div className="card p-6">
            <div className="flex items-center space-x-3 mb-4">
              <MessageCircle className="h-8 w-8 text-primary-600" />
              <h3 className="text-xl font-semibold">Discussion & Comments</h3>
            </div>
            <p className="text-gray-600">
              Foster meaningful conversations with a robust commenting system 
              that encourages thoughtful discussions.
            </p>
          </div>

          <div className="card p-6">
            <div className="flex items-center space-x-3 mb-4">
              <BookOpen className="h-8 w-8 text-primary-600" />
              <h3 className="text-xl font-semibold">Content Discovery</h3>
            </div>
            <p className="text-gray-600">
              Discover amazing content through our powerful search, 
              tagging system, and personalized recommendations.
            </p>
          </div>
        </div>

        <h2>Technology</h2>
        <p>
          BlogHub is built with modern technologies to ensure a fast, secure, and reliable experience:
        </p>
        <ul>
          <li><strong>Frontend:</strong> React with TypeScript, Vite, and Tailwind CSS</li>
          <li><strong>Backend:</strong> Hono server with tRPC for type-safe APIs</li>
          <li><strong>Database:</strong> Enmap for fast, persistent data storage</li>
          <li><strong>Authentication:</strong> Secure session-based authentication with bcrypt</li>
          <li><strong>Content:</strong> Markdown support with live preview</li>
        </ul>

        <h2>Privacy & Security</h2>
        <p>
          We take your privacy and security seriously. Your data is protected with industry-standard 
          encryption, and we never share your personal information with third parties without 
          your explicit consent.
        </p>

        <h2>Get Started</h2>
        <p>
          Ready to start sharing your stories? Join our community of writers and readers today. 
          Create your account, start writing, and connect with people who share your interests.
        </p>

        <div className="bg-primary-50 border border-primary-200 rounded-lg p-6 my-8">
          <h3 className="text-primary-900 font-semibold mb-2">Join Our Community</h3>
          <p className="text-primary-700 mb-4">
            Start writing, reading, and connecting with others today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <a
              href="/register"
              className="btn btn-primary"
            >
              Create Account
            </a>
            <a
              href="/search"
              className="btn btn-outline"
            >
              Explore Posts
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
