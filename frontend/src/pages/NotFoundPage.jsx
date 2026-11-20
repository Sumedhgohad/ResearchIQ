import { Link } from 'react-router-dom';
import { BookOpen, ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 mb-4">
        <BookOpen className="w-6 h-6" />
      </div>
      <h1 className="text-3xl font-bold text-slate-900 mb-2">404 - Document Not Found</h1>
      <p className="text-sm text-slate-600 max-w-md mb-6">
        The requested URL does not correspond to an active research repository page or index route.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Return to Overview
      </Link>
    </div>
  );
}

export default NotFoundPage;
