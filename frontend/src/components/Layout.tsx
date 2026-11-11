import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Home,
  Wallet,
  QrCode,
  Receipt,
  ScanLine,
  BarChart3,
  Users,
  LogOut,
} from 'lucide-react';

type NavItem = { to: string; label: string; icon: any; end?: boolean };

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-600 to-brand-500 text-white flex items-center justify-center font-extrabold shadow-sm">
        C
      </div>
      {!compact && (
        <div className="leading-tight">
          <p className="font-bold text-slate-900">Candonga Pay</p>
          <p className="text-[11px] text-slate-500">Transporte digital</p>
        </div>
      )}
    </div>
  );
}

export default function Layout({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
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
    ];
  } else if (role === 'COLLECTOR') {
    items = [
      { to: base, label: 'Início', icon: Home, end: true },
      { to: `${base}/charge`, label: 'Cobrar', icon: ScanLine },
    ];
  } else {
    items = [
      { to: base, label: 'Início', icon: Home, end: true },
      { to: `${base}/reports`, label: 'Relatórios', icon: BarChart3 },
      { to: `${base}/users`, label: 'Utilizadores', icon: Users },
    ];
  }

  const isActive = (item: NavItem) =>
    item.end ? location.pathname === item.to : location.pathname.startsWith(item.to);

  const initials = (user?.name ?? user?.email ?? '?')
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sidebar desktop */}
      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 bg-white border-r border-slate-200">
        <div className="p-5 border-b border-slate-100">
          <Brand />
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {items.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  active
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-100">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-9 h-9 rounded-full bg-brand-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">
                {user?.name ?? user?.email}
              </p>
              <p className="text-[11px] text-slate-500 uppercase tracking-wide">
                {role}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            className="mt-2 w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 rounded-lg transition"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </aside>

      {/* Top bar mobile */}
      <header className="lg:hidden sticky top-0 z-20 bg-white/80 backdrop-blur border-b border-slate-200">
        <div className="flex items-center justify-between px-4 py-3">
          <Brand compact />
          <button onClick={logout} className="text-sm font-medium text-slate-600">
            Sair
          </button>
        </div>
      </header>

      {/* Conteúdo */}
      <main className="lg:pl-64">
        <div className="max-w-5xl mx-auto px-4 py-6 pb-24 lg:pb-10">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          </div>
          {children}
        </div>
      </main>

      {/* Bottom nav mobile */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-20 bg-white border-t border-slate-200">
        <div className="flex">
          {items.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex-1 flex flex-col items-center py-2.5 text-[11px] font-medium transition ${
                  active ? 'text-brand-600' : 'text-slate-500'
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
