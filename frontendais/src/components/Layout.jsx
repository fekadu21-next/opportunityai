import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { Navbar } from './Navbar';
import { useAuth } from '../context/AuthContext';

export const Layout = () => {
  const { user } = useAuth();
  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900 antialiased">
      {/* Dynamic Global Navbar */}
      <Navbar />
      
      {/* Main Content Area */}
      <main className="flex-1 flex flex-col w-full animate-in fade-in duration-300">
        <Outlet />
      </main>
      
      {/* Premium Dark Onyx Footer (High-Contrast Professional Separation) */}
      <footer className="border-t border-slate-800 bg-slate-950 text-slate-400">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="xl:grid xl:grid-cols-3 xl:gap-8">
            
            {/* Brand Information */}
            <div className="space-y-4 xl:col-span-1">
              <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-white">
                <GraduationCap className="h-7 w-7 text-blue-500 stroke-[2.5]" />
                <span>Opportunity<span className="text-blue-500">AI</span></span>
              </Link>
              <p className="text-sm text-slate-400 max-w-xs leading-relaxed">
                Empowering students and recent graduates through precision AI-driven mapping across global pathways.
              </p>
              <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <a href="https://twitter.com" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-blue-400 transition-colors">
                  Twitter
                </a>
                <span>•</span>
                <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-blue-400 transition-colors">
                  LinkedIn
                </a>
              </div>
            </div>

            {/* Navigation Grid */}
            <div className="mt-8 grid grid-cols-2 gap-8 xl:col-span-2 xl:mt-0 sm:grid-cols-3">
              
              {/* Column 1: Platform Routing */}
              <div>
                <h3 className="text-xs font-bold tracking-widest text-slate-500 uppercase">Platform</h3>
                <ul className="mt-4 space-y-2.5">
                  <li>
                    <Link to="/" className="text-sm text-slate-300 hover:text-white transition-colors">Home</Link>
                  </li>
                  <li>
                    <Link to="/about" className="text-sm text-slate-300 hover:text-white transition-colors">About Mission</Link>
                  </li>
                  {user && user.role?.name !== 'Admin' && (
                    <>
                      <li>
                        <Link to="/search" className="text-sm text-slate-300 hover:text-white transition-colors">AI Search Engine</Link>
                      </li>
                      <li>
                        <Link to="/recommendations" className="text-sm text-slate-300 hover:text-white transition-colors">Smart Matches</Link>
                      </li>
                    </>
                  )}
                </ul>
              </div>

              {/* Column 2: Core Vertical Categories */}
              <div>
                <h3 className="text-xs font-bold tracking-widest text-slate-500 uppercase">Explore</h3>
                <ul className="mt-4 space-y-2.5">
                  <li>
                    <Link to="/scholarships/undergraduate" className="text-sm text-slate-300 hover:text-white transition-colors flex items-center gap-2">
                      <span className="h-1 w-1 rounded-full bg-blue-500" /> Scholarships
                    </Link>
                  </li>
                  <li>
                    <Link to="/internships/national" className="text-sm text-slate-300 hover:text-white transition-colors flex items-center gap-2">
                      <span className="h-1 w-1 rounded-full bg-indigo-500" /> Internships
                    </Link>
                  </li>
                  <li>
                    <Link to="/jobs/national" className="text-sm text-slate-300 hover:text-white transition-colors flex items-center gap-2">
                      <span className="h-1 w-1 rounded-full bg-teal-500" /> Graduate Jobs
                    </Link>
                  </li>
                  <li>
                    <Link to="/training/national" className="text-sm text-slate-300 hover:text-white transition-colors flex items-center gap-2">
                      <span className="h-1 w-1 rounded-full bg-purple-500" /> Training Programs
                    </Link>
                  </li>
                  <li>
                    <Link to="/competitions/international" className="text-sm text-slate-300 hover:text-white transition-colors flex items-center gap-2">
                      <span className="h-1 w-1 rounded-full bg-amber-500" /> Competitions & Hackathons
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Column 3: Legal / Compliance */}
              <div>
                <h3 className="text-xs font-bold tracking-widest text-slate-500 uppercase">Legal</h3>
                <ul className="mt-4 space-y-2.5">
                  <li>
                    <a href="#privacy" className="text-sm text-slate-300 hover:text-white transition-colors">Privacy Policy</a>
                  </li>
                  <li>
                    <a href="#terms" className="text-sm text-slate-300 hover:text-white transition-colors">Terms of Service</a>
                  </li>
                  <li>
                    <a href="#security" className="text-sm text-slate-300 hover:text-white transition-colors">Security Guardrails</a>
                  </li>
                </ul>
              </div>

            </div>
          </div>

          {/* Copyright Bottom Bar */}
          <div className="mt-12 border-t border-slate-900 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-slate-500">
              &copy; {currentYear} OpportunityAI. Designed and engineered for scalable opportunity deployment.
            </p>
            
            {/* Live Status Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-medium text-slate-400">
              <span className="flex h-1.5 w-1.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
              </span>
              <span className="tracking-wide text-slate-400">System State: <span className="text-emerald-400 font-medium">Operational</span></span>
            </div>
          </div>

        </div>
      </footer>
    </div>
  );
};