import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/Layout';
import { api } from '../../lib/api';
import { formatKz, formatDate } from '../../lib/format';
import { Search, Receipt } from 'lucide-react';

export default function AdminPayments() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  useEffect(() => {
    api.get('/admin/payments').then((r) => setItems(r.data)).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return items.filter((p) => {
      const term = q.toLowerCase();
      const match =
        !q ||
        p.passenger?.user?.name?.toLowerCase().includes(term) ||
        p.passenger?.user?.email?.toLowerCase().includes(term) ||
        p.collector?.user?.name?.toLowerCase().includes(term) ||
        p.receipt?.code?.toLowerCase().includes(term);
      const t = new Date(p.createdAt).getTime();
      const inRange =
        (!from || t >= new Date(from).getTime()) &&
        (!to || t <= new Date(to + 'T23:59:59').getTime());
      return match && inRange;
    });
  }, [items, q, from, to]);

  return (
    <Layout title="Pagamentos">
      <div className="card p-4 flex flex-wrap gap-2 items-end mb-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Pesquisar passageiro, cobrador ou código…"
            className="input pl-10"
          />
        </div>
        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="input w-auto" />
        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="input w-auto" />
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-wine-900/50 text-left text-xs uppercase tracking-wide subheading">
              <tr>
                <th className="px-4 py-3">Data</th>
                <th className="px-4 py-3">Passageiro</th>
                <th className="px-4 py-3">Cobrador</th>
                <th className="px-4 py-3">Rota</th>
                <th className="px-4 py-3 text-right">Valor</th>
                <th className="px-4 py-3">Comprovativo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-wine-800">
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center subheading">A carregar…</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center subheading">
                  <Receipt className="w-8 h-8 text-slate-300 dark:text-neutral-700 mx-auto mb-2" />
                  Sem pagamentos no período.
                </td></tr>
              ) : filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-wine-900/30">
                  <td className="px-4 py-3 text-xs subheading whitespace-nowrap">{formatDate(p.createdAt)}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium heading">{p.passenger?.user?.name}</p>
                    <p className="text-xs subheading">{p.passenger?.user?.email}</p>
                  </td>
                  <td className="px-4 py-3 heading">{p.collector?.user?.name}</td>
                  <td className="px-4 py-3 subheading">{p.trip?.route?.name}</td>
                  <td className="px-4 py-3 text-right font-semibold heading">
                    {formatKz(p.amount)} <span className="text-xs subheading">{p.currency}</span>
                  </td>
                  <td className="px-4 py-3">
                    {p.receipt ? (
                      <Link
                        to={`/admin/payments/${p.id}`}
                        className="font-mono text-xs text-crimson-600 dark:text-crimson-400 hover:underline"
                      >
                        {p.receipt.code}
                      </Link>
                    ) : (
                      <span className="text-xs subheading">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs subheading mt-2">
        {filtered.length} pagamento(s) de {items.length}.
      </p>
    </Layout>
  );
}
