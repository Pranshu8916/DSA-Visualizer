import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown, User, Code, FileText,
  HelpCircle, Mail, Info, BarChart2, Menu, X, ArrowRight
} from 'lucide-react';

type SectionId = 'hero' | 'features' | 'how-it-works' | 'faq' | '';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'about' | 'services' | null>(null);
  const [mobileAboutOpen, setMobileAboutOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>('hero');

  const navRef = useRef<HTMLElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const isHomePage = location.pathname === '/';

  // Track active Home section while scrolling
  useEffect(() => {
    if (!isHomePage) {
      setActiveSection('');
      return;
    }

    const sectionIds: Exclude<SectionId, ''>[] = ['hero', 'features', 'how-it-works', 'faq'];
    let ticking = false;

    const updateActiveSection = () => {
      const scrollY = window.scrollY;
      if (scrollY < 80) {
        setActiveSection('hero');
        return;
      }

      const nearBottom =
        window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        const faqEl = document.getElementById('faq');
        if (faqEl) {
          setActiveSection('faq');
          return;
        }
      }

      const triggerOffset = 140; // 64px sticky navbar + comfortable reading threshold
      let current: SectionId = 'hero';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= triggerOffset) {
            current = id;
          }
        }
      }
      setActiveSection(current);
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateActiveSection();
          ticking = false;
        });
        ticking = true;
      }
    };

    updateActiveSection();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [isHomePage]);

  // Close dropdowns / mobile menu on route change, Escape, or outside click
  useEffect(() => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const scrollToSection = (id: Exclude<SectionId, ''>) => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);

    const scrollTarget = () => {
      if (id === 'hero') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setActiveSection('hero');
        return;
      }
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActiveSection(id);
      }
    };

    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(scrollTarget, 120);
    } else {
      scrollTarget();
    }
  };

  const isAboutActive =
    location.pathname === '/about' ||
    location.pathname === '/contact' ||
    (isHomePage && activeSection === 'faq');

  const isServicesActive = ['/visualizer', '/design-algorithm', '/blogs'].includes(
    location.pathname
  );

  const navLinkClass = (active: boolean) =>
    `px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B78C8] whitespace-nowrap cursor-pointer ${
      active
        ? 'text-[#3B78C8] bg-[#D9ECFF]/70 font-bold'
        : 'text-[#1A2340] hover:text-[#3B78C8] hover:bg-[#D9ECFF]/40'
    }`;

  return (
    <nav
      ref={navRef}
      aria-label="Primary navigation"
      className="sticky top-0 z-50 w-full h-16 bg-[#F8FBFF]/95 backdrop-blur-md border-b border-[#9BC8FF]/70 text-[#1A2340] shadow-sm"
    >
      <div className="max-w-7xl mx-auto h-full px-3 sm:px-6 flex justify-between items-center gap-2">
        {/* Brand Logo */}
        <Link
          to="/"
          onClick={() => isHomePage && window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="text-lg sm:text-xl md:text-2xl flex items-center font-extrabold tracking-tight text-[#1A2340] hover:text-[#3B78C8] transition duration-200 gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B78C8] shrink-0"
        >
          <div className="w-8 h-8 rounded-xl bg-[#1A2340] flex items-center justify-center p-1.5 shadow-sm border border-[#9BC8FF]/50 shrink-0">
            <svg viewBox="0 0 64 64" fill="none" className="w-full h-full" aria-hidden="true">
              <path
                d="M32 15 L18 34 M32 15 L46 34 M18 34 L12 49 M18 34 L25 49 M46 34 L39 49 M46 34 L52 49"
                stroke="#9BC8FF"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <circle cx="32" cy="15" r="7" fill="#3B78C8" stroke="#F8FBFF" strokeWidth="2.5" />
              <circle cx="18" cy="34" r="5.5" fill="#3B78C8" stroke="#9BC8FF" strokeWidth="2" />
              <circle cx="46" cy="34" r="5.5" fill="#3B78C8" stroke="#9BC8FF" strokeWidth="2" />
              <circle cx="12" cy="49" r="4" fill="#D9ECFF" />
              <circle cx="25" cy="49" r="4" fill="#D9ECFF" />
              <circle cx="39" cy="49" r="4" fill="#D9ECFF" />
              <circle cx="52" cy="49" r="4" fill="#D9ECFF" />
            </svg>
          </div>
          <span>
            DSA<span className="text-[#3B78C8]">Visualizer</span>
          </span>
          <span className="text-[11px] font-bold text-[#3B78C8] bg-[#D9ECFF] px-2.5 py-0.5 rounded-full border border-[#9BC8FF] hidden lg:inline-flex items-center">
            by Pranshu Bodara
          </span>
        </Link>

        {/* Desktop Navigation */}
        <ul className="hidden md:flex items-center space-x-1 lg:space-x-2">
          <li>
            <button
              type="button"
              onClick={() => scrollToSection('hero')}
              aria-current={isHomePage && activeSection === 'hero' ? 'page' : undefined}
              className={navLinkClass(isHomePage && activeSection === 'hero')}
            >
              Home
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              aria-current={isHomePage && activeSection === 'features' ? 'location' : undefined}
              className={navLinkClass(isHomePage && activeSection === 'features')}
            >
              Features
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              aria-current={isHomePage && activeSection === 'how-it-works' ? 'location' : undefined}
              className={navLinkClass(isHomePage && activeSection === 'how-it-works')}
            >
              How It Works
            </button>
          </li>

          {/* About Dropdown */}
          <li
            className="relative"
            onMouseEnter={() => setOpenDropdown('about')}
            onMouseLeave={() => setOpenDropdown((prev) => (prev === 'about' ? null : prev))}
          >
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={openDropdown === 'about'}
              onClick={() => setOpenDropdown((prev) => (prev === 'about' ? null : 'about'))}
              className={`flex items-center gap-1 ${navLinkClass(isAboutActive)}`}
            >
              <span>About</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 text-[#3B78C8] ${
                  openDropdown === 'about' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {openDropdown === 'about' && (
              <div
                role="menu"
                className="absolute top-full left-0 z-30 w-64 pt-1.5"
              >
                <div className="overflow-hidden rounded-xl border border-[#9BC8FF] bg-white shadow-xl">
                  <Link
                    role="menuitem"
                    to="/about"
                    onClick={() => setOpenDropdown(null)}
                    className={`flex items-center justify-between gap-2 px-4 py-3 text-sm transition-colors duration-150 hover:bg-[#D9ECFF]/50 focus-visible:outline-none focus-visible:bg-[#D9ECFF]/60 ${
                      location.pathname === '/about' ? 'bg-[#D9ECFF]/40' : ''
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="shrink-0 rounded-lg p-1.5 bg-[#D9ECFF] text-[#3B78C8]">
                        <Info className="h-5 w-5" />
                      </span>
                      <span>
                        <span className="block font-bold text-[#1A2340]">About Us</span>
                        <span className="block text-xs text-[#3B78C8]">Platform Mission</span>
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#3B78C8]" />
                  </Link>

                  <Link
                    role="menuitem"
                    to="/contact"
                    onClick={() => setOpenDropdown(null)}
                    className={`flex items-center justify-between gap-2 px-4 py-3 text-sm transition-colors duration-150 hover:bg-[#D9ECFF]/50 focus-visible:outline-none focus-visible:bg-[#D9ECFF]/60 ${
                      location.pathname === '/contact' ? 'bg-[#D9ECFF]/40' : ''
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="shrink-0 rounded-lg p-1.5 bg-[#D9ECFF] text-[#3B78C8]">
                        <Mail className="h-5 w-5" />
                      </span>
                      <span>
                        <span className="block font-bold text-[#1A2340]">Contact Us</span>
                        <span className="block text-xs text-gray-500">Report a bug or suggest</span>
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-gray-400" />
                  </Link>

                  <button
                    role="menuitem"
                    type="button"
                    onClick={() => scrollToSection('faq')}
                    className={`w-full text-left flex items-center justify-between gap-2 px-4 py-3 text-sm transition-colors duration-150 hover:bg-[#D9ECFF]/50 focus-visible:outline-none focus-visible:bg-[#D9ECFF]/60 ${
                      isHomePage && activeSection === 'faq' ? 'bg-[#D9ECFF]/40' : ''
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="shrink-0 rounded-lg p-1.5 bg-[#D9ECFF] text-[#3B78C8]">
                        <HelpCircle className="h-5 w-5" />
                      </span>
                      <span>
                        <span className="block font-bold text-[#1A2340]">FAQs</span>
                        <span className="block text-xs text-gray-500">Quick answers to questions</span>
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-gray-400" />
                  </button>
                </div>
              </div>
            )}
          </li>

          {/* Services Dropdown */}
          <li
            className="relative"
            onMouseEnter={() => setOpenDropdown('services')}
            onMouseLeave={() => setOpenDropdown((prev) => (prev === 'services' ? null : prev))}
          >
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={openDropdown === 'services'}
              onClick={() => setOpenDropdown((prev) => (prev === 'services' ? null : 'services'))}
              className={`flex items-center gap-1 ${navLinkClass(isServicesActive)}`}
            >
              <span>Services</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 text-[#3B78C8] ${
                  openDropdown === 'services' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {openDropdown === 'services' && (
              <div
                role="menu"
                className="absolute top-full right-0 lg:left-0 z-30 w-72 pt-1.5"
              >
                <div className="overflow-hidden rounded-xl border border-[#9BC8FF] bg-white shadow-xl">
                  <Link
                    role="menuitem"
                    to="/visualizer"
                    onClick={() => setOpenDropdown(null)}
                    className={`flex items-center justify-between gap-2 px-4 py-3 text-sm transition-colors duration-150 hover:bg-[#D9ECFF]/50 focus-visible:outline-none focus-visible:bg-[#D9ECFF]/60 ${
                      location.pathname === '/visualizer' ? 'bg-[#D9ECFF]/40' : ''
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="shrink-0 rounded-lg p-1.5 bg-[#D9ECFF] text-[#3B78C8]">
                        <Code className="h-5 w-5" />
                      </span>
                      <span>
                        <span className="block font-bold text-[#1A2340]">Algorithm Visualizer</span>
                        <span className="block text-xs text-[#3B78C8]">Step-by-step visualizations</span>
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#3B78C8]" />
                  </Link>

                  <Link
                    role="menuitem"
                    to="/design-algorithm"
                    onClick={() => setOpenDropdown(null)}
                    className={`flex items-center justify-between gap-2 px-4 py-3 text-sm transition-colors duration-150 hover:bg-[#D9ECFF]/50 focus-visible:outline-none focus-visible:bg-[#D9ECFF]/60 ${
                      location.pathname === '/design-algorithm' ? 'bg-[#D9ECFF]/40' : ''
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="shrink-0 rounded-lg p-1.5 bg-[#D9ECFF] text-[#3B78C8]">
                        <BarChart2 className="h-5 w-5" />
                      </span>
                      <span>
                        <span className="block font-bold text-[#1A2340]">Design & Analysis</span>
                        <span className="block text-xs text-gray-500">Complexity & Algorithm design</span>
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-gray-400" />
                  </Link>

                  <Link
                    role="menuitem"
                    to="/blogs"
                    onClick={() => setOpenDropdown(null)}
                    className={`flex items-center justify-between gap-2 px-4 py-3 text-sm transition-colors duration-150 hover:bg-[#D9ECFF]/50 focus-visible:outline-none focus-visible:bg-[#D9ECFF]/60 ${
                      location.pathname === '/blogs' ? 'bg-[#D9ECFF]/40' : ''
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="shrink-0 rounded-lg p-1.5 bg-[#D9ECFF] text-[#3B78C8]">
                        <FileText className="h-5 w-5" />
                      </span>
                      <span>
                        <span className="block font-bold text-[#1A2340]">Blogs</span>
                        <span className="block text-xs text-gray-500">Tutorials & Guides</span>
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-gray-400" />
                  </Link>
                </div>
              </div>
            )}
          </li>

          {/* Outlined Login/Signup Button */}
          <li className="pl-1">
            <Link
              to="/login"
              aria-current={location.pathname === '/login' ? 'page' : undefined}
              className={`px-4 py-2 rounded-lg border-2 border-[#3B78C8] font-bold text-sm transition-colors duration-200 flex items-center gap-1.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B78C8] focus-visible:ring-offset-1 ${
                location.pathname === '/login'
                  ? 'bg-[#3B78C8] text-white'
                  : 'bg-transparent text-[#3B78C8] hover:bg-[#3B78C8] hover:text-white'
              }`}
            >
              <User className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Login/Signup</span>
            </Link>
          </li>
        </ul>

        {/* Mobile menu button */}
        <div className="flex items-center md:hidden">
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="p-2 rounded-lg hover:bg-[#D9ECFF] text-[#1A2340] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B78C8]"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-16 left-0 right-0 bg-white/95 backdrop-blur-lg px-5 py-4 space-y-2 border-b border-[#9BC8FF] shadow-lg max-h-[calc(100vh-4rem)] overflow-y-auto">
          <button
            type="button"
            onClick={() => scrollToSection('hero')}
            className={`block w-full text-left px-3 py-2 rounded-lg font-semibold transition duration-200 ${
              isHomePage && activeSection === 'hero'
                ? 'bg-[#D9ECFF]/70 text-[#3B78C8] font-bold'
                : 'text-[#1A2340] hover:text-[#3B78C8]'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('features')}
            className={`block w-full text-left px-3 py-2 rounded-lg font-semibold transition duration-200 ${
              isHomePage && activeSection === 'features'
                ? 'bg-[#D9ECFF]/70 text-[#3B78C8] font-bold'
                : 'text-[#1A2340] hover:text-[#3B78C8]'
            }`}
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('how-it-works')}
            className={`block w-full text-left px-3 py-2 rounded-lg font-semibold transition duration-200 ${
              isHomePage && activeSection === 'how-it-works'
                ? 'bg-[#D9ECFF]/70 text-[#3B78C8] font-bold'
                : 'text-[#1A2340] hover:text-[#3B78C8]'
            }`}
          >
            How It Works
          </button>

          {/* About Mobile */}
          <div>
            <button
              type="button"
              aria-expanded={mobileAboutOpen}
              onClick={() => setMobileAboutOpen(!mobileAboutOpen)}
              className={`w-full flex justify-between items-center px-3 py-2 rounded-lg font-semibold ${
                isAboutActive ? 'text-[#3B78C8] bg-[#D9ECFF]/50' : 'text-[#1A2340] hover:text-[#3B78C8]'
              }`}
            >
              <span>About</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${mobileAboutOpen ? 'rotate-180' : ''}`} />
            </button>
            {mobileAboutOpen && (
              <div className="ml-3 pl-4 space-y-1.5 py-2 border-l-2 border-[#3B78C8] text-sm">
                <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="block py-1 font-medium text-[#1A2340] hover:text-[#3B78C8]">About Us</Link>
                <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className="block py-1 font-medium text-[#1A2340] hover:text-[#3B78C8]">Contact Us</Link>
                <button type="button" onClick={() => scrollToSection('faq')} className="block py-1 font-medium text-[#1A2340] hover:text-[#3B78C8]">FAQs</button>
              </div>
            )}
          </div>

          {/* Services Mobile */}
          <div>
            <button
              type="button"
              aria-expanded={mobileServicesOpen}
              onClick={() => setMobileServicesOpen(!mobileServicesOpen)}
              className={`w-full flex justify-between items-center px-3 py-2 rounded-lg font-semibold ${
                isServicesActive ? 'text-[#3B78C8] bg-[#D9ECFF]/50' : 'text-[#1A2340] hover:text-[#3B78C8]'
              }`}
            >
              <span>Services</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${mobileServicesOpen ? 'rotate-180' : ''}`} />
            </button>
            {mobileServicesOpen && (
              <div className="ml-3 pl-4 space-y-1.5 py-2 border-l-2 border-[#3B78C8] text-sm">
                <Link to="/visualizer" onClick={() => setMobileMenuOpen(false)} className="block py-1 font-medium text-[#1A2340] hover:text-[#3B78C8]">Algorithm Visualizer</Link>
                <Link to="/design-algorithm" onClick={() => setMobileMenuOpen(false)} className="block py-1 font-medium text-[#1A2340] hover:text-[#3B78C8]">Design & Analysis</Link>
                <Link to="/blogs" onClick={() => setMobileMenuOpen(false)} className="block py-1 font-medium text-[#1A2340] hover:text-[#3B78C8]">Blogs</Link>
              </div>
            )}
          </div>

          <div className="pt-2">
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-2.5 rounded-lg border-2 border-[#3B78C8] text-[#3B78C8] hover:bg-[#3B78C8] hover:text-white font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span>Login/Signup</span>
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};
