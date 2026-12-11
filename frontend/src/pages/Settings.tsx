import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import Layout from '../components/Layout';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { User, Phone, Mail, Lock, Loader2, CheckCircle2, Camera, Trash2 } from 'lucide-react';
import Avatar from '../components/Avatar';

export default function Settings() {
  const { updateUser } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confPass, setConfPass] = useState('');

  const [pLoading, setPLoading] = useState(false);
  const [pMsg, setPMsg] = useState('');
  const [pErr, setPErr] = useState('');

  const [wLoading, setWLoading] = useState(false);
  const [wMsg, setWMsg] = useState('');
  const [wErr, setWErr] = useState('');

  const [aLoading, setALoading] = useState(false);
  const [aErr, setAErr] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.get('/auth/me').then((r) => {
      setName(r.data.name ?? '');
      setPhone(r.data.phone ?? '');
      setEmail(r.data.email ?? '');
      setRole(r.data.role ?? '');
      setAvatarUrl(r.data.avatarUrl ?? null);
    });
  }, []);

  const uploadAvatar = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAErr('');
    setALoading(true);
    try {
      const form = new FormData();
      form.append('file', file);
      const { data } = await api.post('/auth/me/avatar', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setAvatarUrl(data.avatarUrl);
      updateUser({ avatarUrl: data.avatarUrl, name: data.name });
    } catch (err: any) {
      setAErr(err.response?.data?.message ?? 'Erro ao enviar a imagem');
    } finally {
      setALoading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const removeAvatar = async () => {
    setAErr('');
    setALoading(true);
    try {
      await api.delete('/auth/me/avatar');
      setAvatarUrl(null);
      updateUser({ avatarUrl: null });
    } catch (err: any) {
      setAErr(err.response?.data?.message ?? 'Erro ao remover');
    } finally {
      setALoading(false);
    }
  };

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setPMsg(''); setPErr(''); setPLoading(true);
    try {
      const { data } = await api.patch('/auth/me', { name, phone });
      setPMsg('Perfil actualizado');
      updateUser({ name: data.name });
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
      await api.patch('/auth/me/password', { currentPassword: curPass, newPassword: newPass });
      setWMsg('Password alterada com sucesso');
      setCurPass(''); setNewPass(''); setConfPass('');
    } catch (e: any) {
      setWErr(e.response?.data?.message ?? 'Erro ao alterar password');
    } finally { setWLoading(false); }
  };

  return (
    <Layout title="Definições">
      <div className="space-y-5 max-w-2xl">
        {/* Foto */}
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold heading">Foto de perfil</h2>
          <div className="flex items-center gap-5">
            <Avatar src={avatarUrl} name={name} email={email} size="xl" ring />
            <div className="space-y-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={uploadAvatar}
                className="hidden"
              />
              <button
                onClick={() => fileRef.current?.click()}
                disabled={aLoading}
                className="btn-primary text-sm"
              >
                {aLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
                {avatarUrl ? 'Alterar foto' : 'Carregar foto'}
              </button>
              {avatarUrl && (
                <button onClick={removeAvatar} disabled={aLoading} className="btn-ghost text-sm w-full">
                  <Trash2 className="w-4 h-4" /> Remover
                </button>
              )}
              <p className="text-xs subheading">PNG, JPG ou WEBP · máx. 3MB</p>
            </div>
          </div>
          {aErr && <p className="text-sm text-crimson-600 dark:text-crimson-400">{aErr}</p>}
        </div>

        {/* Perfil */}
        <form onSubmit={saveProfile} className="card p-5 space-y-4">
          <div>
            <h2 className="font-semibold heading">Perfil</h2>
            <p className="text-xs subheading">{role} · {email}</p>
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
