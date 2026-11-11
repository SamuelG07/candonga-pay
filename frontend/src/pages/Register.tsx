import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, Phone, Loader2 } from 'lucide-react';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', {
        name,
        email,
        password,
        phone: phone || undefined,
      });
      login(data.access_token, data.user);
      nav('/passenger', { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Falha no registo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-violet-400/20 blur-3xl" />
        <div className="relative z-10 p-12 flex flex-col justify-between text-white w-full">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center font-extrabold">
              C
            </div>
            <span className="text-xl font-bold">Candonga Pay</span>
          </div>
          <div>
            <h1 className="text-4xl font-bold leading-tight mb-4">
              Cria a tua conta<br />em segundos
            </h1>
            <p className="text-brand-100 text-lg max-w-md">
              Carrega a carteira digital, mostra o teu QR e paga a viagem sem dinheiro.
            </p>
          </div>
          <p className="text-sm text-brand-200">© 2026 Candonga Pay · Projecto académico</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-brand-500 text-white flex items-center justify-center font-extrabold">
              C
            </div>
            <span className="text-xl font-bold text-slate-900">Candonga Pay</span>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mb-1">Criar conta</h2>
          <p className="text-sm text-slate-500 mb-8">Passageiro · Benfica–Mutamba</p>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1.5 block">Nome</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="O teu nome" className="input pl-10" required />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 mb-1.5 block">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="o.teu@email.ao" className="input pl-10" required />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 mb-1.5 block">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" minLength={6} className="input pl-10" required />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 mb-1.5 block">Telefone <span className="text-slate-400">(opcional)</span></label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+244 ..." className="input pl-10" />
              </div>
            </div>

            {error && (
              <div className="text-sm bg-rose-50 text-rose-700 px-3 py-2.5 rounded-lg border border-rose-100">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'A criar...' : 'Criar conta'}
            </button>
          </div>

          <p className="text-sm text-center text-slate-500 mt-6">
            Já tens conta?{' '}
            <Link to="/login" className="text-brand-600 font-semibold hover:text-brand-700">
              Entrar
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
