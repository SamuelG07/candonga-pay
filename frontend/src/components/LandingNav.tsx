import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import InstallPWA from './InstallPWA';
import { Sun, Moon, Menu, X } from 'lucide-react';

const LINKS = [
  { href: '#como-funciona', label: 'Como funciona' },
  { href: '#vantagens', label: 'Vantagens' },
  { href: '#rotas', label: 'Rotas' },
  { href: '#faq', label: 'FAQ' },
];

export default function LandingNav() {
  const { theme, toggle } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');

  // Efeito de sombra quando scrolla
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 10);
    h();
    window.addEventListener('scroll', h, { passive: true });
    return () => window.removeEventListener('scroll', h);
  }, []);

  // Scroll spy — destaca o link da secção actual
  useEffect(() => {
    const ids = LINKS.map((l) => l.href.slice(1));
    const onScroll = () => {
      const y = window.scrollY + 120;
      let cur = '';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= y) cur = `#${id}`;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b border-slate-200 dark:border-neutral-800 transition-all ${
        scrolled ? 'shadow-md bg-white/95 dark:bg-neutral-950/95 backdrop-blur' : 'bg-white/80 dark:bg-neutral-950/80 backdrop-blur'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0" onClick={() => setOpen(false)}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-crimson-600 to-coral-500 text-white flex items-center justify-center font-extrabold shadow-lift-crimson">
              C
            </div>
            <div className="leading-tight">
              <p className="font-bold text-slate-900 dark:text-neutral-50">Candonga Pay</p>
              <p className="text-[11px] text-slate-500 dark:text-neutral-400 hidden sm:block">Transporte digital</p>
            </div>
          </Link>

          {/* Menu desktop */}
          <nav className="hidden md:flex items-center gap-6 mx-6">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={(e) => scrollTo(e, l.href)}
                className={`nav-link ${active === l.href ? 'active' : ''}`}
              >
                {l.label}
              </a>
            ))}
          </nav>

          {/* Acções (desktop + mobile) */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              onClick={toggle}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
              aria-label="Alternar tema"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <div className="hidden sm:block">
              <InstallPWA variant="inline" />
            </div>
            <Link
              to="/login"
              className="hidden sm:inline-flex text-sm font-medium text-slate-700 dark:text-neutral-300 px-3 py-2 hover:text-slate-900 dark:hover:text-neutral-50"
            >
              Entrar
            </Link>
            <Link
              to="/register"
              className="hidden sm:inline-flex text-sm font-semibold bg-crimson-600 hover:bg-crimson-700 text-white px-4 py-2 rounded-lg"
            >
              Criar conta
            </Link>

            {/* Hamburger mobile */}
            <button
              onClick={() => setOpen(!open)}
              className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center text-slate-700 dark:text-neutral-300 hover:bg-slate-100 dark:hover:bg-neutral-800"
              aria-label="Menu"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Menu mobile expandido */}
        {open && (
          <div className="mobile-menu md:hidden border-t border-slate-200 dark:border-neutral-800 py-3">
            <nav className="flex flex-col gap-1">
              {LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={(e) => scrollTo(e, l.href)}
                  className="px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-neutral-300 hover:bg-slate-50 dark:hover:bg-neutral-800"
                >
                  {l.label}
                </a>
              ))}
              <div className="flex items-center gap-2 pt-2 mt-2 border-t border-slate-100 dark:border-neutral-800">
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="flex-1 text-center text-sm font-medium text-slate-700 dark:text-neutral-300 px-3 py-2.5 rounded-lg border border-slate-200 dark:border-neutral-800"
                >
                  Entrar
                </Link>
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className="flex-1 text-center text-sm font-semibold bg-crimson-600 text-white px-3 py-2.5 rounded-lg"
                >
                  Criar conta
                </Link>
              </div>
              <div className="pt-2">
                <InstallPWA variant="inline" />
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
