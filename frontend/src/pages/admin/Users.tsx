import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import { api } from '../../lib/api';

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    api.get('/admin/users').then((r) => setUsers(r.data)).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const toggle = async (u: any) => {
    const next = u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    await api.patch(`/admin/users/${u.id}/status`, { status: next });
    await load();
  };

  return (
    <Layout title="Utilizadores">
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-neutral-800/50 text-left text-xs uppercase tracking-wide subheading">
              <tr>
                <th className="px-4 py-3">Nome</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Perfil</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-neutral-800">
              {loading ? (
                <tr><td colSpan={5} className="px-4 py-6 text-center subheading">A carregar...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-6 text-center subheading">Sem utilizadores.</td></tr>
              ) : users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-neutral-800/50">
                  <td className="px-4 py-3 font-medium heading">{u.name}</td>
                  <td className="px-4 py-3 subheading">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className="badge-neutral">{u.role}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={u.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}>
                      {u.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => toggle(u)}
                      className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300"
                    >
                      {u.status === 'ACTIVE' ? 'Suspender' : 'Activar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
