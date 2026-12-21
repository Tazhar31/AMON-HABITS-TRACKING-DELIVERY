import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return <section className="empty-state min-h-[70vh]"><p className="text-6xl font-semibold text-navy-600">404</p><h1 className="mt-5 text-2xl font-semibold">Page not found</h1><p>The page you requested does not exist or may have moved.</p><Link className="primary-button mt-5" to="/"><ArrowLeft size={15} />Return to Dashboard</Link></section>
}
