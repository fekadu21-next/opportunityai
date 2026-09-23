import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  GraduationCap,
  LogOut,
  User,
  Menu,
  X,
  ChevronDown,
  Sun,
  Moon,
  Globe,
  Check,
  ShieldCheck,
  Compass
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from './Button';
import { useTranslation } from 'react-i18next';

export const Navbar = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // State
  const [isOpen, setIsOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const langRef = useRef(null);
  const userRef = useRef(null);

  // Initialize theme
  useEffect(() => {
    if (
      localStorage.theme === 'dark' ||
      (!('theme' in localStorage) &&
        window.matchMedia('(prefers-color-scheme: dark)').matches)
    ) {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (langRef.current && !langRef.current.contains(event.target)) {
        setLangDropdownOpen(false);
      }
      if (userRef.current && !userRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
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

  const changeLanguage = (code) => {
    i18n.changeLanguage(code);
    localStorage.setItem('i18nextLng', code);
    setLangDropdownOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    setIsOpen(false);
    setUserDropdownOpen(false);
    navigate('/login');
  };

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + '/');

  // Updated link styling: pure white background contrast, medium bold slate text
  const linkStyles = (path) => `
    relative py-2 text-[15px] font-medium tracking-normal transition-colors duration-200 cursor-pointer flex items-center gap-1
    ${isActive(path)
      ? 'text-blue-600 dark:text-blue-400 font-semibold'
      : 'text-slate-700 hover:text-blue-600 dark:text-slate-200 dark:hover:text-white'
    }
  `;

  const mobileLinkStyles = (path) => `
    block px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
    ${isActive(path)
      ? 'bg-blue-50 text-blue-600 font-semibold dark:bg-blue-900/60 dark:text-blue-400'
      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/60 dark:hover:text-white'
    }
  `;

  // Navigation Dropdown Component
  const NavDropdown = ({ title, items, basePath }) => (
    <div className="relative group/nav">
      <button className={linkStyles(basePath)}>
        <span>{title}</span>
        <ChevronDown className="h-3.5 w-3.5 text-slate-400 group-hover/nav:rotate-180 transition-transform duration-200" />
      </button>

      <div className="absolute top-full left-1/2 -translate-x-1/2 pt-3 w-56 opacity-0 pointer-events-none group-hover/nav:opacity-100 group-hover/nav:pointer-events-auto transition-all duration-300 translate-y-2 group-hover/nav:translate-y-0">
        <div className="bg-white/85 dark:bg-slate-900/90 backdrop-blur-2xl border border-white/60 dark:border-slate-800 rounded-[1.25rem] shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] p-2 flex flex-col gap-1">
          {items.map((item, idx) => {
            const itemPath = `${basePath}/${item.path}`;
            const itemActive = location.pathname === itemPath;
            return (
              <Link
                key={idx}
                to={itemPath}
                className={`px-3.5 py-2.5 rounded-xl text-[13px] font-semibold flex items-center justify-between transition-all duration-200 ${itemActive
                    ? 'bg-blue-50/80 text-blue-700 dark:bg-blue-900/60 dark:text-blue-400 shadow-[0_2px_10px_-4px_rgba(59,130,246,0.2)]'
                    : 'text-slate-600 hover:bg-slate-50/90 dark:text-slate-300 dark:hover:bg-slate-800/60 hover:text-blue-700 dark:hover:text-blue-400'
                  }`}
              >
                <span>{item.label}</span>
                {itemActive && (
                  <Check className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );

  const availableLanguages = [
    { code: 'en', label: 'English', flag: '🇺🇸' },
    { code: 'am', label: 'አማርኛ', flag: '🇪🇹' }
  ];

  const currentLang =
    availableLanguages.find((l) => l.code === i18n.language) ||
    availableLanguages[0];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/40 dark:border-slate-800/80 bg-white/60 dark:bg-slate-950/60 backdrop-blur-xl transition-all duration-300">
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-10">
        <div className="flex h-20 items-center justify-between gap-6">
          {/* BRAND LOGO */}
          <div className="flex items-center">
            <Link
              to="/"
              className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-blue-600 dark:text-white group"
            >
              <div className="h-9 w-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                <GraduationCap className="h-5 w-5" />
              </div>
              <span className="text-slate-800 dark:text-white font-semibold">
                Opportunity<span className="text-blue-600 dark:text-blue-400 font-bold">AI</span>
              </span>
            </Link>
          </div>

          {/* DESKTOP NAVIGATION LINKS */}
          <div className="hidden lg:flex items-center gap-8 xl:gap-10">
            <Link to="/about" className={linkStyles('/about')}>
              {t('nav.about', 'About')}
            </Link>

            <NavDropdown
              title={t('nav.scholarships', 'Scholarships')}
              basePath="/scholarships"
              items={[
                {
                  label: t('nav.undergraduate', 'Undergraduate'),
                  path: 'undergraduate'
                },
                { label: t('nav.master', "Master's Degree"), path: 'master' },
                { label: t('nav.phd', 'PhD & Doctoral'), path: 'phd' }
              ]}
            />

            <NavDropdown
              title={t('nav.internships', 'Internships')}
              basePath="/internships"
              items={[
                { label: t('nav.national', 'National'), path: 'national' },
                {
                  label: t('nav.international', 'International'),
                  path: 'international'
                }
              ]}
            />

            <NavDropdown
              title={t('nav.jobs', 'Jobs')}
              basePath="/jobs"
              items={[
                { label: t('nav.national', 'National'), path: 'national' },
                {
                  label: t('nav.international', 'International'),
                  path: 'international'
                }
              ]}
            />
          </div>

          {/* RIGHT ACTIONS */}
          <div className="hidden md:flex items-center gap-4">
            {/* Language Dropdown Selector */}
            <div className="relative" ref={langRef}>
              <button
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                title="Select Language"
              >
                <Globe className="h-4 w-4 text-slate-700 dark:text-blue-400" />
                <span className="uppercase">{currentLang.code}</span>
                <ChevronDown
                  className={`h-3 w-3 text-slate-400 transition-transform ${langDropdownOpen ? 'rotate-180' : ''
                    }`}
                />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-2 w-36 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-1 z-50">
                  {availableLanguages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => changeLanguage(lang.code)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${i18n.language === lang.code
                          ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/60 dark:text-blue-400 font-semibold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{lang.flag}</span>
                        <span>{lang.label}</span>
                      </span>
                      {i18n.language === lang.code && (
                        <Check className="h-3.5 w-3.5" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Dark Mode Switch */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-slate-700 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
              title="Toggle Dark Mode"
            >
              {darkMode ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-slate-700" />
              )}
            </button>

            {/* User Account or Forest Green Pill Action Button */}
            {user ? (
              <div className="relative" ref={userRef}>
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-sm"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-white font-medium text-xs">
                    {user.name ? (
                      user.name.charAt(0).toUpperCase()
                    ) : (
                      <User className="h-3.5 w-3.5" />
                    )}
                  </div>
                  <span className="text-xs font-medium max-w-[100px] truncate">
                    {user.name}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-white/70 transition-transform ${userDropdownOpen ? 'rotate-180' : ''
                      }`}
                  />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-2 z-50">
                    <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
                      <p className="text-xs font-semibold text-[#1E293B] dark:text-white truncate">
                        {user.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {user.email || 'Student Account'}
                      </p>
                    </div>

                    <Link
                      to={
                        user.role?.name === 'Admin' ? '/admin' : '/dashboard'
                      }
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      {user.role?.name === 'Admin' ? (
                        <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      ) : (
                        <Compass className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      )}
                      <span>
                        {user.role?.name === 'Admin'
                          ? 'Admin Panel'
                          : 'Dashboard'}
                      </span>
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors mt-1"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>{t('nav.logout', 'Sign Out')}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-xs font-medium text-slate-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-white px-2"
                >
                  {t('nav.login', 'Sign In')}
                </Link>

                {/* BLUE PILL BUTTON MATCHING REFERENCE */}
                <Link to="/register">
                  <button className="h-10 px-6 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium tracking-wide transition-all shadow-sm">
                    {t('nav.signup', "Let's Start")}
                  </button>
                </Link>
              </div>
            )}
          </div>

          {/* MOBILE TOGGLE BUTTON */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-slate-700 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {darkMode ? (
                <Sun className="h-5 w-5 text-amber-400" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </button>

            <button
              onClick={() => setIsOpen(!isOpen)}
              type="button"
              className="p-2 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE MENU PANEL */}
      {isOpen && (
        <div className="md:hidden border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 space-y-4">
          <div className="space-y-1">
            <Link
              to="/about"
              onClick={() => setIsOpen(false)}
              className={mobileLinkStyles('/about')}
            >
              {t('nav.about', 'About')}
            </Link>

            <div className="pt-2">
              <span className="px-4 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {t('nav.scholarships', 'Scholarships')}
              </span>
              <div className="mt-1 space-y-1">
                <Link
                  to="/scholarships/undergraduate"
                  onClick={() => setIsOpen(false)}
                  className={mobileLinkStyles('/scholarships/undergraduate')}
                >
                  {t('nav.undergraduate', 'Undergraduate')}
                </Link>
                <Link
                  to="/scholarships/master"
                  onClick={() => setIsOpen(false)}
                  className={mobileLinkStyles('/scholarships/master')}
                >
                  {t('nav.master', "Master's Degree")}
                </Link>
                <Link
                  to="/scholarships/phd"
                  onClick={() => setIsOpen(false)}
                  className={mobileLinkStyles('/scholarships/phd')}
                >
                  {t('nav.phd', 'PhD Programs')}
                </Link>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Language</span>
            <div className="flex gap-2">
              {availableLanguages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => changeLanguage(lang.code)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${i18n.language === lang.code
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            {user ? (
              <div className="space-y-2">
                <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-900 rounded-xl">
                  <div className="h-8 w-8 rounded-full bg-blue-600 text-white font-medium flex items-center justify-center text-xs">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#1E293B] dark:text-white">
                      {user.name}
                    </p>
                    <p className="text-[10px] text-slate-500 capitalize">
                      {user.role?.name || 'Student'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 text-xs font-medium text-red-600 dark:text-red-400"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{t('nav.logout', 'Sign Out')}</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2 pt-2">
                <Link to="/register" onClick={() => setIsOpen(false)}>
                  <button className="w-full h-11 rounded-full bg-blue-600 text-white text-xs font-medium">
                    {t('nav.signup', "Let's Start")}
                  </button>
                </Link>
                <Link to="/login" onClick={() => setIsOpen(false)}>
                  <button className="w-full h-10 text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t('nav.login', 'Sign In')}
                  </button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;