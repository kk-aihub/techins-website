import TechinsMark from '@/components/TechinsMark';
import { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '@/lib/theme';
import AmbientBackground from '@/components/AmbientBackground';
import { navItems, footerColumns, legalLinks, CONTACT_EMAIL, WEBSITE, BRAND_LINE, sectors } from '@/lib/data';
import { useScrollProgress, useScrolled, usePageTop } from '@/lib/hooks';

export default function Layout() {
  const [ecosystemOpen, setEcosystemOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const previousPath = useRef(location.pathname);
  const ecosystemRef = useRef<HTMLDivElement>(null);
  const ecosystemButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const scrollProgress = useScrollProgress();
  const scrolled = useScrolled();
  const { theme, toggle } = useTheme();
  usePageTop();

  useEffect(() => {
    setMenuOpen(false);
    setEcosystemOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!ecosystemOpen) return;
    const outside = (e: PointerEvent) => {
      if (!ecosystemRef.current?.contains(e.target as Node)) setEcosystemOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setEcosystemOpen(false); ecosystemButtonRef.current?.focus(); }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [ecosystemOpen]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const close = () => { if (desktop.matches) setMenuOpen(false); else setEcosystemOpen(false); };
    desktop.addEventListener('change', close);
    return () => desktop.removeEventListener('change', close);
  }, []);

  // Mobile menu: scroll lock, Escape, focus containment
  useEffect(() => {
    if (!menuOpen) return;
    const priorOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMenuOpen(false); toggleRef.current?.focus(); return; }
      if (e.key !== 'Tab' || !menuRef.current) return;
      const focusables = [toggleRef.current, ...Array.from(menuRef.current.querySelectorAll<HTMLElement>('a'))].filter(Boolean) as HTMLElement[];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = priorOverflow; document.removeEventListener('keydown', onKey); };
  }, [menuOpen]);

  // Keep canonical URL accurate for each route without changing document.title logic
  useEffect(() => {
    const cleanPath = location.pathname === '/' ? '/' : location.pathname.replace(/\/+$/, '');
    const href = `https://techins.in${cleanPath}`;
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', href);
  }, [location.pathname]);

  // Move focus to the page on navigation for keyboard / screen-reader users
  useEffect(() => {
    if (previousPath.current === location.pathname) return;
    previousPath.current = location.pathname;
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [location.pathname]);

  const isHome = location.pathname === '/';
  const isSector = sectors.some((sector) => location.pathname === '/' + sector.id);
  const isActive = (path: string) => path === '/courses'
    ? location.pathname === path || location.pathname.startsWith(path + '/')
    : location.pathname === path;
  const primaryNav = navItems.filter((item) => !sectors.some((sector) => item.path === '/' + sector.id));

  return (
    <div className="site-shell">
      <AmbientBackground theme={theme} />
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="scroll-progress" style={{ width: `${scrollProgress}%` }} aria-hidden="true" />
      <header className={`site-nav ${scrolled || !isHome ? 'site-nav--scrolled' : ''}`}>
        <Link to="/" className="brand-lockup" aria-label="TECHINS home">
          <TechinsMark alt="TECHINS" />
        </Link>
        <nav className="desktop-nav" aria-label="Primary navigation">
          {primaryNav.map((item) => (
            <div key={item.path} className="primary-nav-item">
              {item.path === '/courses' && (
                <div className="ecosystem-menu" ref={ecosystemRef} onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) setEcosystemOpen(false);
                }}>
                  <button ref={ecosystemButtonRef} type="button" className={`nav-link ecosystem-trigger ${isSector ? 'nav-link--active' : ''}`} aria-expanded={ecosystemOpen} aria-controls="ecosystem-links" onClick={() => setEcosystemOpen((open) => !open)}>
                    Ecosystem <ChevronDown size={14} aria-hidden="true" />
                  </button>
                  {ecosystemOpen && <div id="ecosystem-links" className="ecosystem-links">
                    {sectors.map((sector) => <Link key={sector.id} to={`/${sector.id}`} aria-current={location.pathname === '/' + sector.id ? 'page' : undefined} onClick={() => setEcosystemOpen(false)}>
                      <strong>{sector.code}</strong><span>{sector.title}</span>
                    </Link>)}
                  </div>}
                </div>
              )}
              <Link to={item.path} className={`nav-link ${isActive(item.path) ? 'nav-link--active' : ''} ${item.cta ? 'nav-link--cta' : ''}`} aria-current={isActive(item.path) ? 'page' : undefined}>{item.label}</Link>
            </div>
          ))}
        </nav>
        <button className="theme-toggle" onClick={toggle} aria-pressed={theme === 'dark'} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} title={theme === 'dark' ? 'Light theme' : 'Dark theme'}>
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
        <button ref={toggleRef} className="menu-toggle" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="mobile-menu">
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      <div id="mobile-menu" aria-hidden={!menuOpen} ref={menuRef} className={`mobile-menu ${menuOpen ? 'mobile-menu--open' : ''}`}>
        <nav className="mobile-menu__inner" aria-label="Mobile navigation">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="mobile-menu-link"
              onClick={() => setMenuOpen(false)}
              style={{ transitionDelay: '0ms' }}
              tabIndex={menuOpen ? 0 : -1}
              aria-current={isActive(item.path) ? 'page' : undefined}
            >
              {item.label}
              <span className="menu-link-dot" aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </div>

      <main id="main" tabIndex={-1} className="page-frame" key={location.pathname}>
        <Outlet />
      </main>

      <footer className="site-footer site-footer--full">
        <div className="footer-top">
          <div className="footer-identity">
            <Link to="/" className="footer-brand" aria-label="TECHINS home"><TechinsMark alt="TECHINS" /></Link>
            <p className="footer-line">{BRAND_LINE}</p>
            <p className="footer-pillars">Education • Research • Technology • Innovation</p>
          </div>
          <div className="footer-columns">
            {footerColumns.map((col) => (
              <nav key={col.heading} aria-label={col.heading}>
                <h2>{col.heading}</h2>
                <ul>{col.links.map((l) => <li key={l.label}><Link to={l.to}>{l.label}</Link></li>)}</ul>
              </nav>
            ))}
            <div className="footer-legal">
              <h2>Legal</h2>
              <ul>{legalLinks.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}</ul>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <div>
            <strong className="wordmark">TECHINS</strong>
            <a href={`https://${WEBSITE}`} target="_blank" rel="noopener noreferrer">{WEBSITE}</a>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </div>
          <span>© <span className="wordmark">TECHINS</span>. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
