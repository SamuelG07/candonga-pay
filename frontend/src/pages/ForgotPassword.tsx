import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { Mail, Loader2, CheckCircle2, ArrowLeft } from 'lucide-react';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [devCode, setDevCode] = useState('');
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      if (data.devCode) setDevCode(data.devCode);
      setSent(true);
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Erro ao enviar');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-50 to-white dark:from-wine-950 dark:to-neutral-950 px-4 py-8">
      <div className="card p-8 w-full max-w-sm">
        <Link to="/login" className="inline-flex items-center gap-1 text-xs subheading hover:text-crimson-600 mb-4">
          <ArrowLeft className="w-3 h-3" /> Voltar ao login
        </Link>

        {!sent ? (
          <form onSubmit={submit} className="space-y-4">
            <div className="text-center mb-4">
              <div className="w-12 h-12 rounded-xl bg-crimson-50 dark:bg-crimson-500/10 text-crimson-600 dark:text-crimson-400 flex items-center justify-center mx-auto mb-3">
                <Mail className="w-6 h-6" />
              </div>
              <h1 className="text-xl font-bold heading">Recuperar password</h1>
              <p className="text-xs subheading mt-1">Enviamos um código de 6 dígitos para o teu email.</p>
            </div>

            <input
              type="email" value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="o.teu@email.ao"
              className="input" required
            />

            {error && <p className="text-sm text-crimson-600">{error}</p>}

            <button disabled={loading} className="btn-primary w-full">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
              {loading ? 'A enviar...' : 'Enviar código'}
            </button>
          </form>
        ) : (
          <div className="space-y-4 text-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
            <h2 className="text-lg font-bold heading">Verifica o teu email</h2>
            <p className="text-sm subheading">
              Se <strong className="text-slate-700 dark:text-neutral-300">{email}</strong> estiver registado,
              receberás um código de 6 dígitos em breve.
            </p>
            <p className="text-xs subheading">
              O código expira em 15 minutos. Verifica também o <strong>spam</strong>.
            </p>

            {devCode && (
              <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-900/50 p-3 rounded-lg text-left">
                <p className="text-[10px] font-semibold text-amber-800 dark:text-amber-400 uppercase mb-1">
                  Modo desenvolvimento — código:
                </p>
                <p className="text-xl font-bold font-mono tracking-[0.4em] text-amber-900 dark:text-amber-300">
                  {devCode}
                </p>
              </div>
            )}

            <Link
              to={`/reset-password?email=${encodeURIComponent(email)}`}
              className="btn-primary w-full inline-flex items-center justify-center gap-2"
            >
              Já tenho o código →
            </Link>

            <button
              onClick={() => setSent(false)}
              className="text-xs subheading hover:text-crimson-600"
            >
              Reenviar para outro email
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
