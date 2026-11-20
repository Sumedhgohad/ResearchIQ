import { Link } from 'react-router-dom';
import { BookOpen, Search, HardDrive, Shield, Sparkles, ArrowRight, CheckCircle2, Layers, Cpu } from 'lucide-react';
import Badge from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';

export function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="space-y-16 py-10">
      {/* Hero Section */}
      <section className="max-w-4xl mx-auto text-center px-4">
        <div className="inline-flex items-center gap-2 mb-4">
          <Badge variant="cloud" className="px-3 py-1 text-xs uppercase tracking-wider font-mono">
            Cloud Computing Architecture
          </Badge>
          <span className="text-xs text-slate-400 font-mono">v0.1.0</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-bold text-slate-900 tracking-tight leading-tight mb-5">
          Centralized Knowledge Repository for Academic Research Papers
        </h1>

        <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed mb-8">
          A secure, cloud-backed platform to upload, index, and explore scientific publications.
          Engineered with FastAPI, Google Cloud Storage, PostgreSQL, and scalable microservices.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/library"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md shadow-sm transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            Explore Research Library
          </Link>
          {isAuthenticated ? (
            <Link
              to="/upload"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
            >
              Upload Publication
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
            >
              Researcher Sign In
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="border-t border-slate-200 pt-12">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              System Architecture & Core Capabilities
            </h2>
            <p className="text-sm text-slate-600">
              Designed around rigorous cloud engineering standards for academic persistence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
              <div className="w-10 h-10 rounded bg-blue-50 border border-blue-100 text-blue-700 flex items-center justify-center mb-4">
                <HardDrive className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-900 mb-2">
                Cloud Object Storage
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Direct integration with Google Cloud Storage bucket <code className="text-xs bg-slate-100 px-1 py-0.5 rounded font-mono">researchiq-papers-2026</code>. High durability, immutable PDF storage, and non-blocking streaming uploads.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
              <div className="w-10 h-10 rounded bg-slate-100 border border-slate-200 text-slate-800 flex items-center justify-center mb-4">
                <Search className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-900 mb-2">
                Structured Metadata Indexing
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Fast multi-field searching across paper titles, author rosters, abstracts, and publication years, backed by PostgreSQL relational schema and indexing.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
              <div className="w-10 h-10 rounded bg-emerald-50 border border-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-900 mb-2">
                JWT Scoped Authorization
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Stateless cryptographic token security using HMAC-SHA256. User ownership validation ensures researchers maintain complete governance over their publications.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Research Assistant Teaser / Coming Soon */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="bg-slate-900 text-white rounded-xl p-8 sm:p-10 border border-slate-800">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded text-xs font-semibold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  Upcoming Module
                </span>
                <span className="text-xs text-slate-400 font-mono">Phase 2 Development</span>
              </div>
              <h3 className="text-2xl font-bold tracking-tight text-white">
                ResearchIQ AI Assistant & Vector RAG Pipeline
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Automated document text extraction, dense vector embeddings with ChromaDB,
                and grounded scientific question-answering powered by the Google Gemini API.
                Coming soon to your research workspace.
              </p>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row gap-3">
              <span className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-300 bg-slate-800/80 border border-slate-700 rounded-md">
                <Cpu className="w-3.5 h-3.5 text-blue-400" />
                Gemini LLM Integration
              </span>
              <span className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-300 bg-slate-800/80 border border-slate-700 rounded-md">
                <Layers className="w-3.5 h-3.5 text-emerald-400" />
                ChromaDB Vector Store
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats Banner */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-white border border-slate-200 rounded-lg text-center">
          <div>
            <p className="text-2xl font-bold text-slate-900 font-mono">8+</p>
            <p className="text-xs text-slate-500 uppercase tracking-wider mt-1">Indexed Papers</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900 font-mono">100%</p>
            <p className="text-xs text-slate-500 uppercase tracking-wider mt-1">PDF Integrity</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900 font-mono">GCS</p>
            <p className="text-xs text-slate-500 uppercase tracking-wider mt-1">Cloud Bucket</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900 font-mono">JWT</p>
            <p className="text-xs text-slate-500 uppercase tracking-wider mt-1">Secure Auth</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LandingPage;
