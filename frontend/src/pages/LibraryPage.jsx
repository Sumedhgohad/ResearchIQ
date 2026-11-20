import { useState, useMemo, useEffect, useCallback } from 'react';
import { BookOpen, UploadCloud, RotateCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import PaperCard from '../components/papers/PaperCard';
import PaperFilter from '../components/papers/PaperFilter';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Alert from '../components/ui/Alert';
import { fetchUserPapers } from '../api/papers';
import { useAuth } from '../context/AuthContext';

export function LibraryPage() {
  const { isAuthenticated, isLoading: authLoading, logout } = useAuth();
  const [papers, setPapers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadBackendPapers = useCallback(async () => {
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const backendPapers = await fetchUserPapers();
      if (Array.isArray(backendPapers)) {
        const formatted = backendPapers.map((bp) => ({
          id: bp.id,
          title: bp.title,
          authors: bp.authors || 'Unknown Researcher',
          abstract: bp.abstract || 'No abstract provided for this manuscript.',
          publication_year:
            bp.publication_year ||
            (bp.upload_date ? new Date(bp.upload_date).getFullYear() : null),
          category: bp.category || 'Research Paper',
          doi: bp.doi || (bp.id ? `10.5555/local.${bp.id}` : null),
          file_url: bp.file_url,
          upload_date: bp.upload_date,
          owner_id: bp.owner_id,
        }));
        setPapers(formatted);
      } else {
        setPapers([]);
      }
    } catch (err) {
      // Check for expired or invalid authentication
      if (
        err.status === 401 ||
        err.status === 403 ||
        err.message?.toLowerCase().includes('not authenticated') ||
        err.message?.toLowerCase().includes('could not validate credentials')
      ) {
        logout();
        setError('Your session has expired. Please sign in again to access your library.');
      } else {
        setError(err.message || 'Unable to fetch research papers from repository.');
      }
      setPapers([]);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, logout]);

  // Wait for session authentication check on page load/refresh before querying papers
  useEffect(() => {
    if (authLoading) return;

    if (isAuthenticated) {
      loadBackendPapers();
    } else {
      setIsLoading(false);
      setPapers([]);
    }
  }, [authLoading, isAuthenticated, loadBackendPapers]);

  // Extract categories and years from real backend papers
  const categories = useMemo(() => {
    const set = new Set();
    papers.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set).sort();
  }, [papers]);

  const years = useMemo(() => {
    const set = new Set();
    papers.forEach((p) => {
      if (p.publication_year) set.add(p.publication_year);
    });
    return Array.from(set).sort((a, b) => b - a);
  }, [papers]);

  // Filtered papers
  const filteredPapers = useMemo(() => {
    return papers.filter((paper) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        paper.title?.toLowerCase().includes(q) ||
        paper.authors?.toLowerCase().includes(q) ||
        paper.abstract?.toLowerCase().includes(q) ||
        paper.category?.toLowerCase().includes(q);

      const matchesCategory =
        selectedCategory === 'ALL' || paper.category === selectedCategory;

      const matchesYear =
        selectedYear === 'ALL' || String(paper.publication_year) === String(selectedYear);

      return matchesSearch && matchesCategory && matchesYear;
    });
  }, [papers, searchQuery, selectedCategory, selectedYear]);

  const handleReset = () => {
    setSearchQuery('');
    setSelectedCategory('ALL');
    setSelectedYear('ALL');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-wider font-semibold text-slate-500 font-mono">
              Catalog
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Research Paper Library
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Browse and manage your research publications indexed in PostgreSQL and Google Cloud Storage.
          </p>
        </div>

        {isAuthenticated && (
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors shadow-sm self-start sm:self-auto"
          >
            <UploadCloud className="w-4 h-4" />
            Upload New Paper
          </Link>
        )}
      </div>

      {/* Main Content Area */}
      {authLoading || isLoading ? (
        <div className="py-16">
          <LoadingSpinner text="Retrieving research publications from repository..." />
        </div>
      ) : error ? (
        <div className="bg-white border border-slate-200 rounded-lg p-8 space-y-4">
          <Alert type="error" title="Library Retrieval Notice">
            {error}
          </Alert>
          <div className="flex items-center gap-3 pt-2">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={loadBackendPapers}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors"
              >
                <RotateCw className="w-3.5 h-3.5" />
                Retry
              </button>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors"
              >
                Sign In to ResearchIQ
              </Link>
            )}
          </div>
        </div>
      ) : !isAuthenticated ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800">
            Authentication Required
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Please sign in to view and manage your personal repository of research papers.
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors shadow-sm"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
            >
              Register Account
            </Link>
          </div>
        </div>
      ) : papers.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800">
            Your Research Library is Empty
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            You have not uploaded any research publications yet. Upload a manuscript to store it in Google Cloud Storage and index its metadata in PostgreSQL.
          </p>
          <Link
            to="/upload"
            className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors shadow-sm"
          >
            <UploadCloud className="w-4 h-4" />
            Upload Your First Paper
          </Link>
        </div>
      ) : (
        <>
          {/* Filter Bar */}
          <PaperFilter
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            selectedYear={selectedYear}
            onYearChange={setSelectedYear}
            categories={categories}
            years={years}
            totalResults={filteredPapers.length}
            onReset={handleReset}
          />

          {/* Results Grid */}
          {filteredPapers.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredPapers.map((paper) => (
                <PaperCard key={paper.id} paper={paper} />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-semibold text-slate-800">
                No matching publications found
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Try adjusting your search criteria, clearing the category filter, or resetting all search parameters.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-4 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default LibraryPage;
