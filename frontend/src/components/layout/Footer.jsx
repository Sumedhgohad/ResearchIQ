import { BookOpen, Shield, Server, HardDrive } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Column 1: Info */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
              <div className="w-6 h-6 rounded bg-slate-900 flex items-center justify-center text-white">
                <BookOpen className="w-3.5 h-3.5" />
              </div>
              <span>ResearchIQ</span>
            </div>
            <p className="text-sm text-slate-600 max-w-md leading-relaxed">
              Centralized Research Paper Knowledge System designed for academic institutions,
              faculty researchers, and student scholars. Providing indexed paper storage,
              cloud persistence, and future semantic search.
            </p>
            <div className="flex items-center gap-4 text-xs text-slate-500 pt-2 font-mono">
              <span className="flex items-center gap-1">
                <Server className="w-3.5 h-3.5 text-slate-400" /> FastAPI Core
              </span>
              <span className="flex items-center gap-1">
                <HardDrive className="w-3.5 h-3.5 text-slate-400" /> Google Cloud Storage
              </span>
              <span className="flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-slate-400" /> JWT Scoped
              </span>
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Navigation
            </h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/" className="hover:text-slate-900 transition-colors">
                  Overview
                </Link>
              </li>
              <li>
                <Link to="/library" className="hover:text-slate-900 transition-colors">
                  Research Library
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-slate-900 transition-colors">
                  Researcher Dashboard
                </Link>
              </li>
              <li>
                <Link to="/upload" className="hover:text-slate-900 transition-colors">
                  Upload Publication
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Course / Project Info */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Course Specification
            </h3>
            <div className="text-sm text-slate-600 space-y-1.5">
              <p className="font-medium text-slate-800">Cloud Computing Course Project</p>
              <p className="text-xs text-slate-500">Tier: Scalable Microservices Architecture</p>
              <p className="text-xs text-slate-500">Storage: Object Storage & Relational DB</p>
              <div className="pt-2">
                <span className="inline-block px-2 py-0.5 rounded text-[11px] font-mono bg-slate-100 text-slate-700 border border-slate-200">
                  Release v0.1.0-beta
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} ResearchIQ. Built for academic research workflows.</p>
          <p className="mt-2 sm:mt-0 font-mono text-[11px] text-slate-400">
            Node / React 19 / Vite / Tailwind
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
