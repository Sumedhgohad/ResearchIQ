import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  HardDrive,
  Info,
  Calendar,
  Users
} from 'lucide-react';
import FileUploadZone from '../components/upload/FileUploadZone';
import Alert from '../components/ui/Alert';
import { uploadPaper } from '../api/papers';
import { useAuth } from '../context/AuthContext';

export function UploadPaperPage() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [authors, setAuthors] = useState('');
  const [publicationYear, setPublicationYear] = useState(new Date().getFullYear());
  const [abstract, setAbstract] = useState('');
  const [file, setFile] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadStep, setUploadStep] = useState('');
  const [successResult, setSuccessResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessResult(null);

    if (!file) {
      setErrorMessage('Please select a PDF document to upload.');
      return;
    }

    if (!title.trim()) {
      setErrorMessage('Please provide a paper title.');
      return;
    }

    setIsSubmitting(true);
    setUploadStep('Verifying PDF headers & packaging payload...');

    try {
      setUploadStep('Streaming PDF payload to FastAPI backend & Google Cloud Storage...');
      const response = await uploadPaper({
        title: title.trim(),
        authors: authors.trim() || null,
        abstract: abstract.trim() || null,
        publicationYear: publicationYear ? parseInt(publicationYear, 10) : null,
        file,
      });

      setSuccessResult(response);
    } catch (err) {
      // Backend error (could be GCS credentials or offline backend)
      setErrorMessage(
        err.message || 'Upload failed. Please ensure the backend and Google Cloud Storage are configured.'
      );
    } finally {
      setIsSubmitting(false);
      setUploadStep('');
    }
  };

  const handleReset = () => {
    setTitle('');
    setAuthors('');
    setPublicationYear(new Date().getFullYear());
    setAbstract('');
    setFile(null);
    setSuccessResult(null);
    setErrorMessage(null);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-slate-200">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs uppercase tracking-wider font-semibold text-slate-500 font-mono">
            Manuscript Ingestion
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Upload Research Paper
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          Submit academic manuscripts directly to the Google Cloud Storage pipeline for metadata indexing.
        </p>
      </div>

      {/* Success Notification */}
      {successResult && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-6 space-y-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-base font-bold text-emerald-950">
                Paper Successfully Uploaded and Indexed
              </h3>
              <p className="text-xs text-emerald-800 mt-1">
                The manuscript has been persisted in Google Cloud Storage and registered in PostgreSQL.
              </p>
            </div>
          </div>

          <div className="bg-white/80 p-4 rounded border border-emerald-200/80 text-xs font-mono space-y-1.5 text-slate-700">
            <div>
              <span className="text-slate-400">Title:</span> {successResult.title}
            </div>
            <div>
              <span className="text-slate-400">GCS Object:</span> {successResult.file_url}
            </div>
            <div>
              <span className="text-slate-400">Record ID:</span> #{successResult.id}
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Link
              to={`/papers/${successResult.id}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors"
            >
              View Paper Record
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleReset}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
            >
              Upload Another Manuscript
            </button>
          </div>
        </div>
      )}

      {/* Error Notification */}
      {errorMessage && (
        <Alert type="error" title="Upload Operation Notice" className="mb-4">
          <p>{errorMessage}</p>
          <div className="mt-2 text-xs text-rose-800/80 font-mono">
            Note: The backend enforces real Google Cloud Storage authentication. Ensure GCP credentials have write permissions to bucket <code className="bg-rose-100 px-1 py-0.5 rounded">researchiq-papers-2026</code>.
          </div>
        </Alert>
      )}

      {/* Upload Form */}
      {!successResult && (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* File Upload Zone */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm space-y-2">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              1. Manuscript Document (PDF) <span className="text-rose-600">*</span>
            </label>
            <FileUploadZone
              file={file}
              onFileSelect={setFile}
              onFileRemove={() => setFile(null)}
              disabled={isSubmitting}
            />
          </div>

          {/* Paper Metadata Fields */}
          <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm space-y-4">
            <h2 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
              2. Paper Metadata & Indexing Information
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Paper Title <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Distributed Consensus in Cloud-Native Kubernetes Clusters"
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 focus:bg-white text-slate-900"
                disabled={isSubmitting}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Authors
                </label>
                <input
                  type="text"
                  value={authors}
                  onChange={(e) => setAuthors(e.target.value)}
                  placeholder="e.g. Dr. Jane Smith, John Doe"
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 focus:bg-white text-slate-900"
                  disabled={isSubmitting}
                />
                <span className="text-[11px] text-slate-400 mt-0.5 block">
                  Comma-separated list of author names
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Publication Year
                </label>
                <input
                  type="number"
                  min={1950}
                  max={2030}
                  value={publicationYear}
                  onChange={(e) => setPublicationYear(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 focus:bg-white text-slate-900"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Abstract Summary
              </label>
              <textarea
                rows={4}
                value={abstract}
                onChange={(e) => setAbstract(e.target.value)}
                placeholder="Provide the abstract or executive summary of the publication..."
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-slate-900 focus:border-slate-900 focus:bg-white text-slate-900 resize-y"
                disabled={isSubmitting}
              />
            </div>
          </div>

          {/* Submission Action */}
          <div className="flex items-center justify-between pt-2">
            <Link
              to="/dashboard"
              className="text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Cancel and return to Dashboard
            </Link>

            <button
              type="submit"
              disabled={isSubmitting || !file}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-md shadow-sm transition-colors"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{uploadStep || 'Uploading to Cloud Storage...'}</span>
                </>
              ) : (
                <>
                  <UploadCloud className="w-4 h-4" />
                  <span>Upload & Index Manuscript</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default UploadPaperPage;
