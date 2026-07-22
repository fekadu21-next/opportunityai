import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { GraduationCap, LogOut, User, Menu, X, Compass, Search, Briefcase, ChevronDown, Sun, Moon, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from './Button';
import { useTranslation } from 'react-i18next';

export const Navbar = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    // Initial theme setup
    if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    if (darkMode) {
      document.documentElement.classList.remove('dark');
      localStorage.theme = 'light';
      setDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.theme = 'dark';
      setDarkMode(true);
    }
  };

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'am' : 'en';
    i18n.changeLanguage(newLang);
    localStorage.setItem('i18nextLng', newLang);
  };

  const handleLogout = async () => {
    await logout();
    setIsOpen(false);
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  // Helper styles for navigation links
  const linkStyles = (path) => `
    text-sm font-medium transition-colors duration-200 cursor-pointer
    ${isActive(path)
      ? 'text-blue-600 font-semibold dark:text-blue-400'
      : 'text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400'}
  `;

  const mobileLinkStyles = (path) => `
    block px-3 py-2 rounded-md text-base font-medium transition-colors duration-200
    ${isActive(path)
      ? 'bg-blue-50 text-blue-600 font-semibold dark:bg-slate-800 dark:text-blue-400'
      : 'text-slate-600 hover:bg-slate-50 hover:text-blue-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-blue-400'}
  `;

  const Dropdown = ({ title, items, basePath }) => (
    <div className="relative group/nav">
      <button className={`flex items-center gap-1.5 py-2 ${linkStyles(basePath)}`}>
        {title} <ChevronDown className="h-4 w-4 text-slate-400 group-hover/nav:rotate-180 transition-transform duration-200" />
      </button>
      <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2 w-48 opacity-0 pointer-events-none group-hover/nav:opacity-100 group-hover/nav:pointer-events-auto transition-all duration-200">
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 rounded-xl shadow-xl p-2 flex flex-col gap-1">
          {items.map((item, idx) => (
            <Link
              key={idx}
              to={`${basePath}/${item.path}`}
              className="px-3 py-2 text-sm font-medium text-slate-700 hover:text-blue-600 hover:bg-blue-50 dark:text-slate-300 dark:hover:text-blue-400 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md transition-colors duration-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">

          {/* Left Section: Logo & Public/Primary Links */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-blue-600 dark:text-blue-500">
              <GraduationCap className="h-8 w-8 stroke-[2.5]" />
              <span>Opportunity<span className="text-slate-900 dark:text-white">AI</span></span>
            </Link>

            {/* Desktop Public Navigation */}
            <div className="hidden md:flex gap-6 items-center">
              <Link to="/about" className={linkStyles('/about')}>{t('nav.about')}</Link>

              <Dropdown
                title={t('nav.scholarships')}
                basePath="/scholarships"
                items={[
                  { label: t('nav.undergraduate'), path: 'undergraduate' },
                  { label: t('nav.master'), path: 'master' },
                  { label: t('nav.phd'), path: 'phd' }
                ]}
              />
              <Dropdown
                title={t('nav.internships')}
                basePath="/internships"
                items={[
                  { label: t('nav.national'), path: 'national' },
                  { label: t('nav.international'), path: 'international' }
                ]}
              />
              <Dropdown
                title={t('nav.jobs')}
                basePath="/jobs"
                items={[
                  { label: t('nav.national'), path: 'national' },
                  { label: t('nav.international'), path: 'international' }
                ]}
              />
            </div>
          </div>

          {/* Right Section: Desktop Action Items & Profile */}
          <div className="hidden md:flex items-center gap-4">

            {/* Toggles */}
            <div className="flex items-center gap-2 border-r border-slate-200 dark:border-slate-700 pr-4 mr-2">
              <button onClick={toggleLanguage} className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors flex items-center gap-1" title="Toggle Language">
                <Globe className="h-5 w-5" />
                <span className="text-xs font-bold uppercase">{i18n.language}</span>
              </button>
              <button onClick={toggleTheme} className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors" title="Toggle Theme">
                {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
            </div>

            {user ? (
              <>
                {/* Profile Badge displaying current user's name */}
                <Link
                  to={user.role?.name === 'Admin' ? '/admin' : '/dashboard'}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shadow-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400">
                    <User className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200 max-w-[120px] truncate">
                    {user.name}
                  </span>
                </Link>

                {/* Action-oriented Logout */}
                <Button variant="secondary" onClick={handleLogout} className="!px-3 !py-2 h-9 flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-red-600 hover:bg-red-50 hover:border-red-200 dark:hover:bg-red-900/20 dark:hover:border-red-800 transition-all">
                  <LogOut className="h-4 w-4" />
                  <span className="text-sm font-medium">{t('nav.logout')}</span>
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="secondary" className="h-9 text-sm font-medium">{t('nav.login')}</Button>
                </Link>
                <Link to="/register">
                  <Button className="h-9 text-sm font-medium shadow-sm shadow-blue-500/10">{t('nav.signup')}</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="flex md:hidden items-center gap-2">
            <button onClick={toggleLanguage} className="p-2 rounded-full text-slate-500 dark:text-slate-400">
              <Globe className="h-5 w-5" />
            </button>
            <button onClick={toggleTheme} className="p-2 rounded-full text-slate-500 dark:text-slate-400">
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              type="button"
              className="inline-flex items-center justify-center rounded-md p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 focus:outline-none"
            >
              {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {isOpen && (
        <div className="md:hidden border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900" id="mobile-menu">
          <div className="space-y-1 px-2 pb-3 pt-2">
            <Link to="/about" onClick={() => setIsOpen(false)} className={mobileLinkStyles('/about')}>{t('nav.about')}</Link>
            <div className="pl-4 border-l-2 border-slate-100 dark:border-slate-800 my-2 py-1 space-y-1">
              <p className="text-xs font-bold text-slate-400 uppercase">{t('nav.scholarships')}</p>
              <Link to="/scholarships/undergraduate" onClick={() => setIsOpen(false)} className={mobileLinkStyles('/scholarships/undergraduate')}>{t('nav.undergraduate')}</Link>
              <Link to="/scholarships/master" onClick={() => setIsOpen(false)} className={mobileLinkStyles('/scholarships/master')}>{t('nav.master')}</Link>
              <Link to="/scholarships/phd" onClick={() => setIsOpen(false)} className={mobileLinkStyles('/scholarships/phd')}>{t('nav.phd')}</Link>
            </div>

            <div className="my-2 border-t border-slate-100 dark:border-slate-800" />

            {user ? (
              <div className="space-y-2 px-3 pt-2">
                <Link to={user.role?.name === 'Admin' ? '/admin' : '/dashboard'} onClick={() => setIsOpen(false)} className="block">
                  <div className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400">
                      <User className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{user.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{user.role?.name || 'Student'}</p>
                    </div>
                  </div>
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-md border border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-900/20 px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  {t('nav.logout')}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 p-3">
                <Link to="/login" onClick={() => setIsOpen(false)}>
                  <Button variant="secondary" className="w-full justify-center">{t('nav.login')}</Button>
                </Link>
                <Link to="/register" onClick={() => setIsOpen(false)}>
                  <Button className="w-full justify-center">{t('nav.signup')}</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};