import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import { Lock, Loader2, CheckCircle2, KeyRound } from 'lucide-react';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const nav = useNavigate();

  const [code, setCode] = useState('');
  const [pass, setPass] = useState('');
  const [conf, setConf] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const email = params.get('email') ?? '';

  useEffect(() => {
    if (success) {
      const t = setTimeout(() => nav('/login'), 2500);
      return () => clearTimeout(t);
    }
  }, [success, nav]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (pass !== conf) { setError('As passwords não coincidem'); return; }
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { code, newPassword: pass });
      setSuccess(true);
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Código inválido ou expirado');
    } finally { setLoading(false); }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-50 to-white dark:from-wine-950 dark:to-neutral-950 px-4">
        <div className="card p-8 w-full max-w-sm text-center">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
          <h2 className="text-lg font-bold heading mb-2">Password alterada!</h2>
          <p className="text-sm subheading mb-4">A redireccionar para o login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-50 to-white dark:from-wine-950 dark:to-neutral-950 px-4 py-8">
      <form onSubmit={submit} className="card p-8 w-full max-w-sm space-y-4">
        <div className="text-center mb-2">
          <div className="w-12 h-12 rounded-xl bg-crimson-50 dark:bg-crimson-500/10 text-crimson-600 dark:text-crimson-400 flex items-center justify-center mx-auto mb-3">
            <KeyRound className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold heading">Nova password</h1>
          {email && (
            <p className="text-xs subheading mt-1">
              Código enviado para <strong>{email}</strong>
            </p>
          )}
        </div>

        <div>
          <label className="text-sm font-medium text-slate-700 dark:text-neutral-300 mb-1.5 block">
            Código de 6 dígitos
          </label>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            inputMode="numeric"
            maxLength={6}
            className="input text-center text-2xl font-bold tracking-[0.5em] font-mono"
            required
          />
        </div>

        <div>
          <label className="text-sm font-medium text-slate-700 dark:text-neutral-300 mb-1.5 block">
            Nova password
          </label>
          <input
            type="password" value={pass}
            onChange={(e) => setPass(e.target.value)}
            placeholder="Mínimo 6 caracteres"
            minLength={6} className="input" required
          />
        </div>

        <div>
          <label className="text-sm font-medium text-slate-700 dark:text-neutral-300 mb-1.5 block">
            Confirmar password
          </label>
          <input
            type="password" value={conf}
            onChange={(e) => setConf(e.target.value)}
            placeholder="Repetir password"
            minLength={6} className="input" required
          />
        </div>

        {error && <p className="text-sm text-crimson-600">{error}</p>}

        <button disabled={loading || code.length !== 6} className="btn-primary w-full">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
          {loading ? 'A alterar...' : 'Alterar password'}
        </button>

        <p className="text-xs text-center subheading">
          <Link to="/forgot-password" className="text-crimson-600 hover:underline">
            Não recebi o código — reenviar
          </Link>
        </p>
      </form>
    </div>
  );
}
