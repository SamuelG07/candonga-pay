import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { api } from '../lib/api';
import { formatDate } from '../lib/format';
import { Bell, Check } from 'lucide-react';

export default function Notifications() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    api.get('/notifications/me?limit=100')
      .then((r) => setItems(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const markAll = async () => {
    await api.patch('/notifications/read-all');
    load();
  };

  const markOne = async (id: string) => {
    await api.patch(`/notifications/${id}/read`);
    load();
  };

  return (
    <Layout title="Notificações">
      <div className="card">
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 dark:border-wine-800">
          <h2 className="font-semibold heading">Todas as notificações</h2>
          <button onClick={markAll} className="text-xs font-medium text-crimson-600 dark:text-crimson-400 flex items-center gap-1">
            <Check className="w-3 h-3" /> Marcar todas como lidas
          </button>
        </div>

        {loading ? (
          <div className="p-5 space-y-2">{[1,2,3].map((i) => <div key={i} className="skeleton h-16" />)}</div>
        ) : items.length === 0 ? (
          <div className="text-center py-12">
            <Bell className="w-10 h-10 text-slate-300 dark:text-neutral-700 mx-auto mb-3" />
            <p className="text-sm subheading">Sem notificações ainda.</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-wine-800">
            {items.map((n) => (
              <li key={n.id}>
                <button
                  onClick={() => !n.readAt && markOne(n.id)}
                  className={`w-full text-left px-5 py-4 transition ${
                    !n.readAt ? 'bg-crimson-50/40 dark:bg-crimson-500/5' : ''
                  } hover:bg-slate-50 dark:hover:bg-wine-900`}
                >
                  <div className="flex items-start gap-3">
                    {!n.readAt && <span className="w-2 h-2 rounded-full bg-crimson-600 mt-1.5 shrink-0" />}
                    <div className="flex-1">
                      <p className="text-sm font-semibold heading">{n.title}</p>
                      <p className="text-sm subheading mt-0.5">{n.body}</p>
                      <p className="text-[11px] subheading mt-1">{formatDate(n.createdAt)}</p>
                    </div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Layout>
  );
}
