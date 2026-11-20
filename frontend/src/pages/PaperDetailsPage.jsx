import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Users,
  HardDrive,
  Copy,
  Check,
  Download,
  FileText,
  Share2,
  ExternalLink,
  ShieldCheck,
  Cloud,
  Sparkles,
  Send,
  Loader2
} from 'lucide-react';
import Badge from '../components/ui/Badge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Alert from '../components/ui/Alert';
import { fetchPaperById } from '../api/papers';
import { askPaperQuestion } from '../api/rag';
import { MOCK_PAPERS } from '../data/mockPapers';

export function PaperDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [paper, setPaper] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copiedBibtex, setCopiedBibtex] = useState(false);

  // Ask AI state
  const [question, setQuestion] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [askError, setAskError] = useState(null);
  const [aiResult, setAiResult] = useState(null);

  useEffect(() => {
    async function loadPaper() {
      setIsLoading(true);
      setError(null);
      setAiResult(null);
      setAskError(null);
      setQuestion('');

      // Try backend API first
      try {
        const backendPaper = await fetchPaperById(id);
        setPaper({
          id: backendPaper.id,
          title: backendPaper.title,
          authors: backendPaper.authors || 'Unknown Researcher',
          abstract: backendPaper.abstract || 'No abstract provided for this manuscript.',
          publication_year:
            backendPaper.publication_year ||
            (backendPaper.upload_date ? new Date(backendPaper.upload_date).getFullYear() : null),
          category: backendPaper.category || 'Uploaded Research',
          doi: backendPaper.doi || `10.5555/local.${backendPaper.id}`,
          file_url: backendPaper.file_url,
          upload_date: backendPaper.upload_date,
          owner_id: backendPaper.owner_id,
        });
        setIsLoading(false);
        return;
      } catch (err) {
        // Fall back to mock papers if present (e.g. presentation demo mode)
        const mockMatch = MOCK_PAPERS.find((p) => String(p.id) === String(id));
        if (mockMatch) {
          setPaper(mockMatch);
        } else {
          setError(err.message || 'Paper not found in repository.');
        }
      } finally {
        setIsLoading(false);
      }
    }

    loadPaper();
  }, [id]);

  const generateBibtex = () => {
    if (!paper) return '';
    const firstAuthorLastName = paper.authors ? paper.authors.split(' ')[1] || 'Author' : 'Author';
    const cleanKey = `${firstAuthorLastName.toLowerCase().replace(/[^a-z]/g, '')}${paper.publication_year || 2024}`;

    return `@article{${cleanKey},
  title = {${paper.title}},
  author = {${paper.authors || 'Unknown'}},
  year = {${paper.publication_year || 2024}},
  journal = {ResearchIQ Repository},
  doi = {${paper.doi || '10.5555/researchiq.' + paper.id}},
  url = {${paper.file_url || 'gs://researchiq-papers-2026/paper.pdf'}}
}`;
  };

  const handleCopyBibtex = () => {
    const bib = generateBibtex();
    navigator.clipboard.writeText(bib);
    setCopiedBibtex(true);
    setTimeout(() => setCopiedBibtex(false), 2500);
  };

  const handleAskQuestion = async (e) => {
    e.preventDefault();
    const cleanQ = question.trim();
    if (!cleanQ) {
      setAskError('Please enter a question before submitting.');
      return;
    }

    setAskError(null);
    setIsAsking(true);

    try {
      const result = await askPaperQuestion({
        paperId: paper.id,
        question: cleanQ,
      });
      setAiResult(result);
    } catch (err) {
      setAskError(err.message || 'Failed to retrieve answer from AI service.');
    } finally {
      setIsAsking(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading paper metadata and storage manifest..." />;
  }

  if (error || !paper) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <Alert type="error" title="Paper Retrieval Error" className="mb-6">
          {error || 'Unable to locate paper record with ID ' + id}
        </Alert>
        <Link
          to="/library"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Return to Research Library
        </Link>
      </div>
    );
  }

  const isCloudPath = paper.file_url && paper.file_url.startsWith('gs://');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Navigation bar back button */}
      <div>
        <Link
          to="/library"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Research Library
        </Link>
      </div>

      {/* Main Paper Header Card */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {paper.category && <Badge variant="primary">{paper.category}</Badge>}
          {paper.publication_year && (
            <Badge variant="default">
              <Calendar className="w-3 h-3 mr-1 inline" />
              Published {paper.publication_year}
            </Badge>
          )}
          {isCloudPath ? (
            <Badge variant="cloud">
              <Cloud className="w-3 h-3 mr-1 inline text-sky-600" />
              Google Cloud Storage
            </Badge>
          ) : (
            <Badge variant="outline">Local Document</Badge>
          )}
        </div>

        <h1 className="text-xl sm:text-3xl font-bold text-slate-900 leading-tight">
          {paper.title}
        </h1>

        {paper.authors && (
          <div className="flex items-center gap-2 text-sm text-slate-700 pt-1">
            <Users className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="font-medium">{paper.authors}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-2 border-t border-slate-100 font-mono">
          {paper.doi && <span>DOI: {paper.doi}</span>}
          {paper.upload_date && (
            <span>Indexed: {new Date(paper.upload_date).toLocaleDateString()}</span>
          )}
          <span>Record ID: #{paper.id}</span>
        </div>
      </div>

      {/* Abstract Section */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-sm space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Abstract
        </h2>
        <p className="text-base text-slate-700 leading-relaxed font-serif">
          {paper.abstract}
        </p>
      </div>

      {/* Ask AI Section */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-slate-700" />
              Ask AI
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Ask questions grounded strictly in this research paper's indexed content.
            </p>
          </div>
        </div>

        <form onSubmit={handleAskQuestion} className="space-y-3">
          <div>
            <label htmlFor="rag-question" className="sr-only">
              Ask a question about this paper
            </label>
            <div className="relative flex items-center">
              <input
                id="rag-question"
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g. What were the primary findings or methodology used in this study?"
                disabled={isAsking}
                className="w-full px-4 py-2.5 pr-20 text-sm bg-slate-50 border border-slate-300 rounded-md focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 transition-colors disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isAsking || !question.trim()}
                className="absolute right-1.5 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed rounded transition-colors"
              >
                {isAsking ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Ask</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {askError && (
          <Alert type="error" className="text-xs">
            {askError}
          </Alert>
        )}

        {aiResult && (
          <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-md space-y-4">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                AI-Generated Answer
              </span>
              <p className="text-sm text-slate-800 leading-relaxed font-sans whitespace-pre-line">
                {aiResult.answer}
              </p>
            </div>

            {aiResult.sources && aiResult.sources.length > 0 && (
              <div className="pt-3 border-t border-slate-200 space-y-2">
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Source References ({aiResult.sources.length} retrieved)
                </span>
                <div className="space-y-2">
                  {aiResult.sources.map((src, idx) => (
                    <div
                      key={src.chunk_id || idx}
                      className="p-3 bg-white border border-slate-200 rounded text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                        <span className="font-semibold text-slate-700">
                          Reference {idx + 1}
                          {src.page ? ` (Page ${src.page})` : ''}
                        </span>
                        {src.relevance_score !== undefined && (
                          <span>
                            Relevance: {Math.round(src.relevance_score * 100)}%
                          </span>
                        )}
                      </div>
                      <p className="text-slate-600 font-serif text-xs leading-relaxed italic line-clamp-3">
                        "{src.text}"
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Technical Metadata & Storage Specs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Storage Details */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-slate-600" />
            Cloud Storage Manifest
          </h3>

          <div className="space-y-2.5 text-xs font-mono">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded text-slate-700 break-all">
              <span className="block text-[11px] text-slate-400 mb-1">GCS Object URI:</span>
              {paper.file_url || 'gs://researchiq-papers-2026/manuscript.pdf'}
            </div>

            <div className="grid grid-cols-2 gap-2 text-slate-600">
              <div className="p-2.5 bg-slate-50 border border-slate-100 rounded">
                <span className="block text-[10px] text-slate-400">FORMAT</span>
                <span className="font-semibold text-slate-800">PDF Document</span>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-100 rounded">
                <span className="block text-[10px] text-slate-400">STORAGE TIER</span>
                <span className="font-semibold text-slate-800">Standard Regional</span>
              </div>
            </div>
          </div>

          <div className="pt-2 flex gap-3">
            <a
              href="#download"
              onClick={(e) => {
                e.preventDefault();
                alert(`File download initiated for: ${paper.file_url || 'PDF manuscript'}`);
              }}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download PDF
            </a>
          </div>
        </div>

        {/* BibTeX Citation */}
        <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-slate-600" />
              BibTeX Citation
            </h3>
            <button
              type="button"
              onClick={handleCopyBibtex}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded transition-colors"
            >
              {copiedBibtex ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Citation
                </>
              )}
            </button>
          </div>

          <pre className="p-3 bg-slate-900 text-slate-200 text-xs font-mono rounded overflow-x-auto leading-relaxed">
            {generateBibtex()}
          </pre>
          <p className="text-[11px] text-slate-500">
            Standard BibTeX format compatible with Overleaf, LaTeX, and Zotero.
          </p>
        </div>
      </div>
    </div>
  );
}

export default PaperDetailsPage;
