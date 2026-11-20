import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  UploadCloud,
  HardDrive,
  Cpu,
  BookOpen,
  Calendar,
  Clock,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  PlusCircle,
  Layers,
  Sparkles,
  Info
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchUserPapers } from '../api/papers';
import Badge from '../components/ui/Badge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Alert from '../components/ui/Alert';
import { MOCK_PAPERS } from '../data/mockPapers';

export function DashboardPage() {
  const { user } = useAuth();
  const [userPapers, setUserPapers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    async function loadPapers() {
      setIsLoading(true);
      try {
        const papers = await fetchUserPapers();
        setUserPapers(papers);
        setLoadError(null);
      } catch (err) {
        // Fallback to sample user papers if backend is offline or empty
        const sampleOwned = MOCK_PAPERS.filter((p) => p.owner_id === 1);
        setUserPapers(sampleOwned);
        setLoadError(err.message);
      } finally {
        setIsLoading(false);
      }
    }

    loadPapers();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header & Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-wider font-semibold text-slate-500 font-mono">
              Researcher Portal
            </span>
            <Badge variant="primary">Active Workspace</Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Welcome, {user?.email?.split('@')[0]}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Institutional Account: <span className="font-mono text-slate-800">{user?.email}</span>
            {user?.id && <span className="ml-2 text-slate-400 font-mono">(UID #{user.id})</span>}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md shadow-sm transition-colors"
          >
            <UploadCloud className="w-4 h-4" />
            Upload Publication
          </Link>
          <Link
            to="/library"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            Browse Library
          </Link>
        </div>
      </div>

      {loadError && (
        <Alert type="info">
          Backend notice: {loadError}. Displaying cached research workspace papers.
        </Alert>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Your Publications</span>
            <FileText className="w-4 h-4 text-slate-600" />
          </div>
          <p className="text-3xl font-bold text-slate-900 font-mono">
            {isLoading ? '...' : userPapers.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">Uploaded & registered papers</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Repository</span>
            <BookOpen className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-3xl font-bold text-slate-900 font-mono">
            {MOCK_PAPERS.length + (userPapers.length > 0 ? userPapers.length : 0)}
          </p>
          <p className="text-xs text-slate-500 mt-1">Indexed in centralized catalog</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Storage Target</span>
            <HardDrive className="w-4 h-4 text-sky-600" />
          </div>
          <p className="text-base font-bold text-slate-900 font-mono truncate" title="researchiq-papers-2026">
            GCS Bucket
          </p>
          <p className="text-xs text-slate-500 mt-1 font-mono truncate">
            researchiq-papers-2026
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Authentication</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-base font-bold text-emerald-700 font-mono">
            JWT Active
          </p>
          <p className="text-xs text-slate-500 mt-1">HMAC-SHA256 Encrypted Session</p>
        </div>
      </div>

      {/* Main Grid: User Papers + Research Assistant Placeholder */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: User Publications */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-slate-700" />
              Your Uploaded Publications
            </h2>
            <Link
              to="/upload"
              className="text-xs font-semibold text-blue-700 hover:text-blue-900 inline-flex items-center gap-1"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Add Paper
            </Link>
          </div>

          {isLoading ? (
            <LoadingSpinner text="Retrieving publication records..." />
          ) : userPapers.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
              <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-800">
                No publications uploaded yet
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                You haven't uploaded any PDF research papers to Google Cloud Storage under this account yet.
              </p>
              <Link
                to="/upload"
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                Upload Your First Paper
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {userPapers.map((paper) => (
                <div
                  key={paper.id}
                  className="bg-white border border-slate-200 rounded-lg p-4 hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 max-w-xl">
                    <div className="flex items-center gap-2">
                      {paper.publication_year && (
                        <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                          {paper.publication_year}
                        </span>
                      )}
                      <span className="text-[11px] font-mono text-slate-400 truncate max-w-[250px]">
                        {paper.file_url || 'gs://researchiq-papers-2026/...'}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                      <Link to={`/papers/${paper.id}`} className="hover:text-blue-700">
                        {paper.title}
                      </Link>
                    </h3>
                    {paper.authors && (
                      <p className="text-xs text-slate-600 truncate">{paper.authors}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                    <Link
                      to={`/papers/${paper.id}`}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Col: Research Assistant Coming Soon Card */}
        <div className="space-y-6">
          <div className="bg-slate-900 text-white rounded-lg p-6 border border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-semibold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/30">
                Coming Soon
              </span>
              <span className="text-[11px] font-mono text-slate-400">Phase 2</span>
            </div>

            <h3 className="text-lg font-bold text-white mb-2">
              ResearchIQ AI Assistant
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Direct semantic Q&A and cross-document synthesis powered by the Google Gemini API.
              Ask complex academic queries against your indexed repository.
            </p>

            <div className="space-y-2.5 pt-3 border-t border-slate-800 text-xs text-slate-300 font-mono">
              <div className="flex items-center justify-between">
                <span>LLM Engine:</span>
                <span className="text-slate-400">Google Gemini 1.5</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Vector Store:</span>
                <span className="text-slate-400">ChromaDB Embedding</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Text Extraction:</span>
                <span className="text-slate-400">PyPDF / LangChain</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Status:</span>
                <span className="text-amber-400">Pipeline In Development</span>
              </div>
            </div>

            <div className="mt-5 p-3 rounded bg-slate-800/80 border border-slate-700 text-xs text-slate-400 flex items-start gap-2">
              <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <span>
                Chat and automated synthesis interfaces will be enabled once the vector pipeline is deployed.
              </span>
            </div>
          </div>

          {/* Quick System Reference */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Deployment Parameters
            </h4>
            <div className="space-y-2 text-xs text-slate-600 font-mono">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span>FastAPI Prefix:</span>
                <span className="text-slate-900">/api/v1</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span>Database:</span>
                <span className="text-slate-900">PostgreSQL</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span>GCS Bucket:</span>
                <span className="text-slate-900">researchiq-papers-2026</span>
              </div>
              <div className="flex justify-between py-1">
                <span>Max File Size:</span>
                <span className="text-slate-900">50 MB</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
