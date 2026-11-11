import { FormEvent, useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { User, Phone, Mail, Lock, Loader2, CheckCircle2 } from 'lucide-react';

export default function Settings() {
  const { login, user } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');

  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confPass, setConfPass] = useState('');

  const [pLoading, setPLoading] = useState(false);
  const [pMsg, setPMsg] = useState('');
  const [pErr, setPErr] = useState('');

  const [wLoading, setWLoading] = useState(false);
  const [wMsg, setWMsg] = useState('');
  const [wErr, setWErr] = useState('');

  useEffect(() => {
    api.get('/auth/me').then((r) => {
      setName(r.data.name ?? '');
      setPhone(r.data.phone ?? '');
      setEmail(r.data.email ?? '');
      setRole(r.data.role ?? '');
    });
  }, []);

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setPMsg(''); setPErr(''); setPLoading(true);
    try {
      const { data } = await api.patch('/auth/me', { name, phone });
      setPMsg('Perfil actualizado');
      // actualizar contexto
      const token = localStorage.getItem('token');
      if (token) login(token, { id: data.id, email: data.email, role: data.role, name: data.name });
    } catch (e: any) {
      setPErr(e.response?.data?.message ?? 'Erro ao guardar');
    } finally { setPLoading(false); }
  };

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    setWMsg(''); setWErr('');
    if (newPass !== confPass) { setWErr('As passwords não coincidem'); return; }
    setWLoading(true);
    try {
      await api.patch('/auth/me/password', {
        currentPassword: curPass,
        newPassword: newPass,
      });
      setWMsg('Password alterada com sucesso');
      setCurPass(''); setNewPass(''); setConfPass('');
    } catch (e: any) {
      setWErr(e.response?.data?.message ?? 'Erro ao alterar password');
    } finally { setWLoading(false); }
  };

  return (
    <Layout title="Definições">
      <div className="space-y-5 max-w-2xl">
        {/* Perfil */}
        <form onSubmit={saveProfile} className="card p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-crimson-600 to-coral-500 text-white flex items-center justify-center font-bold">
              {(name || user?.email || '?').slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h2 className="font-semibold heading">Perfil</h2>
              <p className="text-xs subheading">{role} · {email}</p>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-neutral-300 mb-1.5 block">Nome</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input value={name} onChange={(e) => setName(e.target.value)} className="input pl-10" required />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-neutral-300 mb-1.5 block">Telefone</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+244 ..." className="input pl-10" />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-neutral-300 mb-1.5 block">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input value={email} disabled className="input pl-10 opacity-60 cursor-not-allowed" />
            </div>
            <p className="text-xs subheading mt-1">O email não pode ser alterado.</p>
          </div>

          {pMsg && <p className="text-sm text-emerald-600 dark:text-emerald-400 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" />{pMsg}</p>}
          {pErr && <p className="text-sm text-crimson-600 dark:text-crimson-400">{pErr}</p>}

          <button disabled={pLoading} className="btn-primary">
            {pLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            {pLoading ? 'A guardar...' : 'Guardar alterações'}
          </button>
        </form>

        {/* Password */}
        <form onSubmit={changePassword} className="card p-5 space-y-4">
          <div>
            <h2 className="font-semibold heading flex items-center gap-2"><Lock className="w-4 h-4" /> Alterar password</h2>
            <p className="text-xs subheading mt-1">Confirma a password actual antes de definir a nova.</p>
          </div>

          <input type="password" value={curPass} onChange={(e) => setCurPass(e.target.value)} placeholder="Password actual" className="input" required />
          <input type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} placeholder="Nova password (mín. 6)" minLength={6} className="input" required />
          <input type="password" value={confPass} onChange={(e) => setConfPass(e.target.value)} placeholder="Confirmar nova password" minLength={6} className="input" required />

          {wMsg && <p className="text-sm text-emerald-600 dark:text-emerald-400 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" />{wMsg}</p>}
          {wErr && <p className="text-sm text-crimson-600 dark:text-crimson-400">{wErr}</p>}

          <button disabled={wLoading} className="btn-coral">
            {wLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            {wLoading ? 'A alterar...' : 'Alterar password'}
          </button>
        </form>
      </div>
    </Layout>
  );
}
