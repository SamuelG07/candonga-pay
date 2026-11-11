import { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Layout({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen">
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-candonga-600">Candonga Pay</h1>
            <p className="text-xs text-gray-500">{title}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600 hidden sm:inline">
              {user?.name ?? user?.email}
            </span>
            <button
              onClick={logout}
              className="text-sm bg-gray-100 hover:bg-gray-200 rounded-lg px-3 py-1.5"
            >
              Sair
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-4 py-6">{children}</main>
    </div>
  );
}
