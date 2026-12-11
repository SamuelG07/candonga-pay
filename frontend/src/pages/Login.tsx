import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Mail, Lock, Loader2, Sun, Moon } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { theme, toggle } = useTheme();
  const nav = useNavigate();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data.access_token, data.user);
      nav(`/${(data.user.role as string).toLowerCase()}`, { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Falha no login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-neutral-950">
      <button
        onClick={toggle}
        className="fixed top-4 right-4 z-30 w-10 h-10 rounded-lg bg-white/80 dark:bg-neutral-900/80 backdrop-blur border border-slate-200 dark:border-neutral-800 flex items-center justify-center text-slate-600 dark:text-neutral-300"
        aria-label="Alternar tema"
      >
        {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>

      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-brand-800 via-brand-700 to-brand-500 dark:from-neutral-950 dark:via-neutral-950 dark:to-brand-950 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-white/10 dark:bg-brand-600/10 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-red-400/20 dark:bg-brand-600/20 blur-3xl" />
        <div className="relative z-10 p-12 flex flex-col justify-between text-white w-full">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center font-extrabold">
              C
            </div>
            <span className="text-xl font-bold">Candonga Pay</span>
          </div>
          <div>
            <h1 className="text-4xl font-bold leading-tight mb-4">
              Pagamentos digitais<br />no transporte colectivo
            </h1>
            <p className="text-brand-100 dark:text-neutral-400 text-lg max-w-md">
              Benfica – Mutamba. Sem dinheiro, sem troco, com comprovativo em segundos.
            </p>
          </div>
          <p className="text-sm text-brand-200 dark:text-neutral-500">
            © 2026 Candonga Pay · Projecto académico
          </p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-brand-500 text-white flex items-center justify-center font-extrabold">
              C
            </div>
            <span className="text-xl font-bold heading">Candonga Pay</span>
          </div>

          <h2 className="text-2xl font-bold heading mb-1">Bem-vindo</h2>
          <p className="text-sm subheading mb-8">Entra na tua conta para continuar</p>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-neutral-300 mb-1.5 block">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 dark:text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="o.teu@email.ao"
                  className="input pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-neutral-300 mb-1.5 block">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 dark:text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input pl-10"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="text-sm bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400 px-3 py-2.5 rounded-lg border border-brand-100 dark:border-brand-900">
                {error}
              </div>
            )}

            <div className="text-right -mt-2">
              <Link to="/forgot-password" className="text-xs font-medium text-crimson-600 dark:text-crimson-400 hover:underline">
                Esqueci-me da password
              </Link>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'A entrar...' : 'Entrar'}
            </button>
          </div>

          <p className="text-sm text-center subheading mt-6">
            Sem conta?{' '}
            <Link to="/register" className="text-brand-600 dark:text-brand-400 font-semibold hover:text-brand-700 dark:hover:text-brand-300">
              Criar conta
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
