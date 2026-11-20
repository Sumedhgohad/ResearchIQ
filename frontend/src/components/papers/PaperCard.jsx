import { Link } from 'react-router-dom';
import { FileText, Calendar, Users, ArrowRight, Cloud, ExternalLink } from 'lucide-react';
import Badge from '../ui/Badge';

export function PaperCard({ paper }) {
  const isCloudStored = paper.file_url && paper.file_url.startsWith('gs://');

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-5 hover:border-slate-300 hover:shadow-sm transition-all flex flex-col justify-between">
      <div>
        {/* Top Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            {paper.category && (
              <Badge variant="primary">{paper.category}</Badge>
            )}
            {paper.publication_year && (
              <Badge variant="default">
                <Calendar className="w-3 h-3 mr-1 inline" />
                {paper.publication_year}
              </Badge>
            )}
          </div>
          {isCloudStored && (
            <Badge variant="cloud">
              <Cloud className="w-3 h-3 mr-1 inline text-sky-600" />
              GCS Object
            </Badge>
          )}
        </div>

        {/* Title */}
        <h3 className="text-base font-semibold text-slate-900 leading-snug mb-2 hover:text-blue-700 transition-colors">
          <Link to={`/papers/${paper.id}`}>{paper.title}</Link>
        </h3>

        {/* Authors */}
        {paper.authors && (
          <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-3">
            <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{paper.authors}</span>
          </div>
        )}

        {/* Abstract snippet */}
        {paper.abstract && (
          <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed mb-4">
            {paper.abstract}
          </p>
        )}
      </div>

      {/* Card Footer */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span className="font-mono text-[11px] truncate max-w-[180px]" title={paper.file_url}>
          {paper.doi ? `DOI: ${paper.doi}` : paper.file_url ? 'PDF Attached' : 'Metadata Only'}
        </span>
        <Link
          to={`/papers/${paper.id}`}
          className="inline-flex items-center gap-1 font-semibold text-slate-900 hover:text-blue-700 transition-colors"
        >
          View Paper
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

export default PaperCard;
