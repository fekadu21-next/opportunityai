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
  Compass,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';

export const Navbar = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const langRef = useRef(null);
  const userRef = useRef(null);

  // Initialize theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia(
      '(prefers-color-scheme: dark)'
    ).matches;

    const shouldUseDark =
      savedTheme === 'dark' ||
      (savedTheme === null && prefersDark);

    setDarkMode(shouldUseDark);
    document.documentElement.classList.toggle('dark', shouldUseDark);
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        langRef.current &&
        !langRef.current.contains(event.target)
      ) {
        setLangDropdownOpen(false);
      }

      if (
        userRef.current &&
        !userRef.current.contains(event.target)
      ) {
        setUserDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Close mobile menu after route navigation
  useEffect(() => {
    setIsOpen(false);
    setUserDropdownOpen(false);
    setLangDropdownOpen(false);
  }, [location.pathname]);

  // Dark mode
  const toggleTheme = () => {
    const nextTheme = !darkMode;

    setDarkMode(nextTheme);
    document.documentElement.classList.toggle('dark', nextTheme);
    localStorage.setItem('theme', nextTheme ? 'dark' : 'light');
  };

  // Language selection
  const changeLanguage = (code) => {
    i18n.changeLanguage(code);
    localStorage.setItem('i18nextLng', code);
    setLangDropdownOpen(false);
  };

  // Logout
  const handleLogout = async () => {
    try {
      await logout();
      setIsOpen(false);
      setUserDropdownOpen(false);
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  // Active navigation link
  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }

    return (
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`)
    );
  };

  // Scroll to homepage sections
  const handleHowItWorks = (event) => {
    if (location.pathname === '/') {
      const element = document.getElementById('how-it-works');

      if (element) {
        event.preventDefault();
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const handleExploreCategories = (event) => {
    if (location.pathname === '/') {
      const element =
        document.getElementById('explore-domains') ||
        document.getElementById('categories');

      if (element) {
        event.preventDefault();
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  // Desktop navigation styles
  const linkStyles = (path) => `
    relative inline-flex items-center gap-1.5
    whitespace-nowrap py-2 text-[13px] xl:text-sm
    font-semibold tracking-[-0.01em]
    transition-all duration-200
    after:absolute after:bottom-0 after:left-0
    after:h-[2px] after:rounded-full
    after:bg-gradient-to-r after:from-blue-600 after:to-violet-500
    after:transition-all after:duration-300
    ${isActive(path)
      ? 'text-blue-700 dark:text-blue-400 after:w-full'
      : 'text-slate-600 hover:text-blue-700 dark:text-slate-300 dark:hover:text-blue-400 after:w-0 hover:after:w-full'
    }
  `;

  // Mobile navigation styles
  const mobileLinkStyles = (path) => `
    group flex items-center justify-between
    rounded-xl px-4 py-3
    text-sm font-semibold
    transition-all duration-200
    ${isActive(path)
      ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-100 dark:bg-blue-950/60 dark:text-blue-400 dark:ring-blue-900/50'
      : 'text-slate-700 hover:bg-slate-50 hover:text-blue-700 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-blue-400'
    }
  `;

  const availableLanguages = [
    { code: 'en', label: 'English', flag: '🇺🇸' },
    { code: 'am', label: 'አማርኛ', flag: '🇪🇹' },
  ];

  const currentLang =
    availableLanguages.find(
      (language) => language.code === i18n.language
    ) || availableLanguages[0];

  // Shared navigation links
  const navigationLinks = [
    {
      label: t('nav.about', 'About'),
      to: '/about',
      activePath: '/about',
    },
    {
      label: t('nav.howItWorks', 'How It Works'),
      to: '/#how-it-works',
      activePath: '/#how-it-works',
      onClick: handleHowItWorks,
    },
    {
      label: t('nav.exploreCategories', 'Explore by Categories'),
      to: '/#explore-domains',
      activePath: '/#explore-domains',
      onClick: handleExploreCategories,
    },
    {
      label: t('nav.contact', 'Contact'),
      to: '/contact',
      activePath: '/contact',
    },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-slate-200/70 bg-white/90 shadow-[0_4px_24px_-18px_rgba(15,23,42,0.25)] backdrop-blur-2xl transition-colors duration-300 dark:border-slate-800/80 dark:bg-slate-950/90">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="flex h-[76px] items-center justify-between gap-4 xl:h-[82px]">

          {/* LEFT: BRAND AND NAVIGATION */}
          <div className="flex min-w-0 items-center gap-7 xl:gap-12">

            {/* PROFESSIONAL OPPORTUNITYAI BRAND */}
            <Link
              to="/"
              aria-label="OpportunityAI home"
              className="group flex shrink-0 items-center gap-2.5"
            >
              <div className="relative flex h-10 w-10 items-center justify-center rounded-[14px] bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white shadow-[0_6px_18px_-5px_rgba(79,70,229,0.55)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_10px_25px_-5px_rgba(79,70,229,0.6)] sm:h-11 sm:w-11">
                <div className="absolute inset-[1px] rounded-[13px] border border-white/20" />

                <GraduationCap
                  className="relative z-10 h-[23px] w-[23px] transition-transform duration-300 group-hover:scale-110"
                  strokeWidth={2.1}
                />

                <Sparkles className="absolute -right-1 -top-1 h-3.5 w-3.5 fill-amber-300 text-amber-300" />
              </div>

              <span className="flex items-baseline whitespace-nowrap text-[20px] font-extrabold tracking-[-0.065em] sm:text-[22px]">
                <span className="text-slate-900 transition-colors duration-300 group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-300">
                  Opportunity
                </span>

                <span className="ml-[3px] bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text font-black italic tracking-[-0.07em] text-transparent">
                  AI
                </span>
              </span>
            </Link>

            {/* DESKTOP NAVIGATION */}
            <div className="hidden items-center gap-6 lg:flex xl:gap-8 2xl:gap-10">
              {navigationLinks.map((item) => (
                <Link
                  key={item.activePath}
                  to={item.to}
                  onClick={item.onClick}
                  className={linkStyles(item.activePath)}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* RIGHT: ACTIONS */}
          <div className="hidden shrink-0 items-center gap-3 md:flex lg:gap-4">

            {/* LANGUAGE SELECTOR */}
            <div className="relative" ref={langRef}>
              <button
                type="button"
                onClick={() =>
                  setLangDropdownOpen((previous) => !previous)
                }
                aria-label="Select language"
                aria-expanded={langDropdownOpen}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/70 px-3 py-2 text-xs font-bold text-slate-600 transition-all duration-200 hover:border-blue-200 hover:bg-blue-50/80 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-blue-800 dark:hover:bg-slate-800 dark:hover:text-blue-400"
              >
                <Globe className="h-4 w-4 text-blue-600 dark:text-blue-400" />

                <span className="uppercase tracking-wide">
                  {currentLang.code}
                </span>

                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${langDropdownOpen ? 'rotate-180' : ''
                    }`}
                />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 top-full z-50 mt-3 w-44 overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 p-1.5 shadow-[0_18px_50px_-15px_rgba(15,23,42,0.25)] backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/95">
                  {availableLanguages.map((language) => (
                    <button
                      key={language.code}
                      type="button"
                      onClick={() => changeLanguage(language.code)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors ${i18n.language === language.code
                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-400'
                        : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span>{language.flag}</span>
                        <span>{language.label}</span>
                      </span>

                      {i18n.language === language.code && (
                        <Check className="h-4 w-4" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* THEME SWITCH */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                darkMode ? 'Switch to light mode' : 'Switch to dark mode'
              }
              className="flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-all duration-200 hover:bg-amber-50 hover:text-amber-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-amber-400"
            >
              {darkMode ? (
                <Sun className="h-[18px] w-[18px] text-amber-400" />
              ) : (
                <Moon className="h-[18px] w-[18px]" />
              )}
            </button>

            {/* USER ACCOUNT */}
            {user ? (
              <div className="relative" ref={userRef}>
                <button
                  type="button"
                  onClick={() =>
                    setUserDropdownOpen((previous) => !previous)
                  }
                  aria-expanded={userDropdownOpen}
                  className="flex items-center gap-2.5 rounded-full border border-blue-500/20 bg-gradient-to-r from-blue-600 to-indigo-600 py-1.5 pl-1.5 pr-3.5 text-white shadow-[0_5px_18px_-8px_rgba(79,70,229,0.7)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/15 text-sm font-bold">
                    {user.name ? (
                      user.name.charAt(0).toUpperCase()
                    ) : (
                      <User className="h-4 w-4" />
                    )}
                  </span>

                  <span className="max-w-[105px] truncate text-xs font-bold">
                    {user.name || 'My Account'}
                  </span>

                  <ChevronDown
                    className={`h-3.5 w-3.5 text-white/80 transition-transform duration-200 ${userDropdownOpen ? 'rotate-180' : ''
                      }`}
                  />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 p-2 shadow-[0_20px_60px_-18px_rgba(15,23,42,0.28)] backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/95">

                    <div className="mb-1 border-b border-slate-100 px-3 py-3 dark:border-slate-800">
                      <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                        {user.name || 'My Account'}
                      </p>

                      <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                        {user.email || 'Student Account'}
                      </p>
                    </div>

                    <Link
                      to={
                        user.role?.name === 'Admin'
                          ? '/admin'
                          : '/dashboard'
                      }
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-blue-400"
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

                    <Link
                      to="/onboarding/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
                    >
                      <GraduationCap className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                      <span>3-Step Profile</span>
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>{t('nav.logout', 'Sign Out')}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3 border-l border-slate-200 pl-4 dark:border-slate-800">
                <Link
                  to="/login"
                  className="whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:text-blue-700 dark:text-slate-300 dark:hover:text-blue-400"
                >
                  {t('nav.login', 'Sign In')}
                </Link>

                <Link
                  to="/register"
                  className="group inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-5 text-sm font-bold text-white shadow-[0_5px_16px_-6px_rgba(79,70,229,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg"
                >
                  {t('nav.signup', "Let's Start")}

                  <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                    →
                  </span>
                </Link>
              </div>
            )}
          </div>

          {/* MOBILE ACTIONS */}
          <div className="flex shrink-0 items-center gap-1.5 md:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                darkMode ? 'Switch to light mode' : 'Switch to dark mode'
              }
              className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {darkMode ? (
                <Sun className="h-5 w-5 text-amber-400" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsOpen((previous) => !previous)}
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isOpen}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-slate-700 transition-all hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {isOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE MENU */}
      <div
        className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-300 ease-in-out md:hidden ${isOpen
          ? 'grid-rows-[1fr] opacity-100'
          : 'grid-rows-[0fr] opacity-0'
          }`}
        aria-hidden={!isOpen}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="border-t border-slate-200/80 bg-white/95 px-4 pb-5 pt-4 backdrop-blur-2xl dark:border-slate-800 dark:bg-slate-950/95 sm:px-6">

            {/* MOBILE NAVIGATION LINKS */}
            <div className="space-y-1.5">
              {navigationLinks.map((item) => (
                <Link
                  key={item.activePath}
                  to={item.to}
                  onClick={(event) => {
                    if (item.onClick) {
                      item.onClick(event);
                    }

                    setIsOpen(false);
                  }}
                  className={mobileLinkStyles(item.activePath)}
                >
                  <span>{item.label}</span>

                  <span className="text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600">
                    →
                  </span>
                </Link>
              ))}
            </div>

            {/* MOBILE LANGUAGE SELECTOR */}
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <span className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                <Globe className="h-4 w-4" />
                Language
              </span>

              <div className="flex items-center gap-2">
                {availableLanguages.map((language) => (
                  <button
                    key={language.code}
                    type="button"
                    onClick={() => changeLanguage(language.code)}
                    className={`rounded-full px-3 py-2 text-xs font-bold transition-all ${i18n.language === language.code
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                      }`}
                  >
                    {language.flag} {language.label}
                  </button>
                ))}
              </div>
            </div>

            {/* MOBILE ACCOUNT */}
            <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
              {user ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50/70 p-3.5 dark:border-slate-800 dark:from-slate-900 dark:to-indigo-950/30">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-bold text-white shadow-md">
                      {user.name
                        ? user.name.charAt(0).toUpperCase()
                        : 'U'}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                        {user.name || 'My Account'}
                      </p>

                      <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                        {user.email || user.role?.name || 'Student Account'}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={
                      user.role?.name === 'Admin'
                        ? '/admin'
                        : '/dashboard'
                    }
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-blue-400"
                  >
                    {user.role?.name === 'Admin' ? (
                      <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    ) : (
                      <Compass className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    )}

                    {user.role?.name === 'Admin'
                      ? 'Admin Panel'
                      : 'Dashboard'}
                  </Link>

                  <Link
                    to="/onboarding/profile"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
                  >
                    <GraduationCap className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    3-Step Profile
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center gap-2.5 rounded-full border border-red-200 bg-red-50 py-3 text-sm font-bold text-red-600 transition-colors hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-950/60"
                  >
                    <LogOut className="h-4 w-4" />
                    {t('nav.logout', 'Sign Out')}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="flex h-11 items-center justify-center rounded-full border border-slate-200 bg-white text-sm font-bold text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {t('nav.login', 'Sign In')}
                  </Link>

                  <Link
                    to="/register"
                    onClick={() => setIsOpen(false)}
                    className="flex h-11 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-3 text-sm font-bold text-white shadow-md transition-all hover:from-blue-700 hover:to-indigo-700"
                  >
                    {t('nav.signup', "Let's Start")}
                    <span>→</span>
                  </Link>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
