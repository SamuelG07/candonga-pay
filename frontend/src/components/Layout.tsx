import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  Home, Wallet, QrCode, Receipt, ScanLine, BarChart3, Users, LogOut, Sun, Moon,
  Settings as SettingsIcon, SlidersHorizontal, Bell,
} from 'lucide-react';
import Avatar from './Avatar';
import NotificationsBell from './NotificationsBell';

type NavItem = { to: string; label: string; icon: any; end?: boolean };

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-crimson-600 to-coral-500 text-white flex items-center justify-center font-extrabold shadow-lift-crimson">
        C
      </div>
      {!compact && (
        <div className="leading-tight">
          <p className="font-bold heading">Candonga Pay</p>
          <p className="text-[11px] subheading">Transporte digital</p>
        </div>
      )}
    </div>
  );
}

function ThemeToggle() {
  const { theme, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-brand-50 hover:text-crimson-600 dark:text-neutral-400 dark:hover:bg-wine-800 dark:hover:text-crimson-400 transition"
      aria-label="Alternar tema"
    >
      {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  );
}

export default function Layout({ title, children }: { title: string; children: ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const role = user?.role ?? 'PASSENGER';
  const base = `/${role.toLowerCase()}`;

  let items: NavItem[] = [];
  if (role === 'PASSENGER') {
    items = [
      { to: base, label: 'Início', icon: Home, end: true },
      { to: `${base}/wallet`, label: 'Carteira', icon: Wallet },
      { to: `${base}/qr`, label: 'QR Code', icon: QrCode },
      { to: `${base}/payments`, label: 'Viagens', icon: Receipt },
      { to: `${base}/settings`, label: 'Definições', icon: SettingsIcon },
    ];
  } else if (role === 'COLLECTOR') {
    items = [
      { to: base, label: 'Início', icon: Home, end: true },
      { to: `${base}/charge`, label: 'Cobrar', icon: ScanLine },
      { to: `${base}/settings`, label: 'Definições', icon: SettingsIcon },
    ];
  } else {
    items = [
      { to: base, label: 'Início', icon: Home, end: true },
      { to: `${base}/reports`, label: 'Relatórios', icon: BarChart3 },
      { to: `${base}/payments`, label: 'Pagamentos', icon: Receipt },
      { to: `${base}/users`, label: 'Utilizadores', icon: Users },
      { to: `${base}/manage`, label: 'Gestão', icon: SlidersHorizontal },
      { to: `${base}/settings`, label: 'Definições', icon: SettingsIcon },
    ];
  }

  const isActive = (item: NavItem) =>
    item.end ? location.pathname === item.to : location.pathname.startsWith(item.to);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-neutral-950">
      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 bg-white dark:bg-wine-950 border-r border-slate-200 dark:border-wine-800">
        <div className="p-5 border-b border-slate-100 dark:border-wine-800 flex items-center justify-between">
          <Brand />
          <div className="flex items-center gap-1">
            <NotificationsBell base={base} />
            <ThemeToggle />
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {items.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  active
                    ? 'bg-crimson-50 text-crimson-700 dark:bg-crimson-500/15 dark:text-crimson-400 dark:shadow-[inset_2px_0_0_0_#e11d48]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-neutral-400 dark:hover:bg-wine-900 dark:hover:text-neutral-100'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-100 dark:border-wine-800">
          <Link to={`${base}/settings`} className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-wine-900 transition">
            <Avatar src={user?.avatarUrl} name={user?.name} email={user?.email} size="md" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold heading truncate">
                {user?.name ?? user?.email}
              </p>
              <p className="text-[11px] subheading uppercase tracking-wide">{role}</p>
            </div>
          </Link>
          <button
            onClick={logout}
            className="mt-2 w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-brand-50 hover:text-crimson-700 rounded-lg transition dark:text-neutral-400 dark:hover:bg-wine-900 dark:hover:text-crimson-400"
          >
            <LogOut className="w-4 h-4" /> Sair
          </button>
        </div>
      </aside>

      <header className="lg:hidden sticky top-0 z-20 bg-white/80 dark:bg-wine-950/80 backdrop-blur border-b border-slate-200 dark:border-wine-800">
        <div className="flex items-center justify-between px-4 py-3">
          <Brand compact />
          <div className="flex items-center gap-1">
            <NotificationsBell base={base} />
            <Link to={`${base}/settings`}>
              <Avatar src={user?.avatarUrl} name={user?.name} email={user?.email} size="sm" />
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="lg:pl-64">
        <div className="max-w-5xl mx-auto px-4 py-6 pb-24 lg:pb-10">
          <div className="mb-6">
            <h1 className="text-2xl font-bold heading">{title}</h1>
          </div>
          {children}
        </div>
      </main>

      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-20 bg-white dark:bg-wine-950 border-t border-slate-200 dark:border-wine-800 overflow-x-auto">
        <div className="flex min-w-full">
          {items.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex-1 min-w-[64px] flex flex-col items-center py-2.5 text-[11px] font-medium transition ${
                  active ? 'text-crimson-600 dark:text-crimson-400' : 'text-slate-500 dark:text-neutral-500'
                }`}
              >
                <item.icon className="w-5 h-5 mb-1" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
