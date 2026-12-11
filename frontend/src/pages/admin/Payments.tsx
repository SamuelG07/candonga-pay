import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/Layout';
import { api } from '../../lib/api';
import { formatKz, formatDate } from '../../lib/format';
import { Search, Receipt, User, Bus } from 'lucide-react';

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
      <div className="card p-3 sm:p-4 mb-4 space-y-2">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Pesquisar passageiro, cobrador ou código…"
            className="input pl-10"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] font-medium subheading mb-1 block">De</label>
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="input" />
          </div>
          <div>
            <label className="text-[11px] font-medium subheading mb-1 block">Até</label>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="input" />
          </div>
        </div>
      </div>

      {/* Mobile: cards */}
      <div className="mobile-only space-y-3">
        {loading ? (
          <div className="space-y-3">{[1,2,3].map((i) => <div key={i} className="skeleton h-28" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="card p-8 text-center">
            <Receipt className="w-8 h-8 text-slate-300 dark:text-neutral-700 mx-auto mb-2" />
            <p className="text-sm subheading">Sem pagamentos no período.</p>
          </div>
        ) : filtered.map((p) => (
          <Link
            key={p.id}
            to={`/admin/payments/${p.id}`}
            className="card p-4 block active:bg-slate-50 dark:active:bg-wine-900/40 transition"
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="min-w-0">
                <p className="font-semibold heading truncate">{p.passenger?.user?.name}</p>
                <p className="text-xs subheading truncate">{p.passenger?.user?.email}</p>
              </div>
              <p className="font-bold text-crimson-600 dark:text-crimson-400 whitespace-nowrap">
                {formatKz(p.amount)} <span className="text-xs">{p.currency}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs subheading">
              <span className="inline-flex items-center gap-1"><Bus className="w-3 h-3" />{p.trip?.route?.name}</span>
              <span className="inline-flex items-center gap-1"><User className="w-3 h-3" />{p.collector?.user?.name}</span>
            </div>
            <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 dark:border-wine-800">
              <span className="text-[11px] subheading">{formatDate(p.createdAt)}</span>
              {p.receipt && (
                <span className="font-mono text-[11px] text-crimson-600 dark:text-crimson-400">
                  {p.receipt.code}
                </span>
              )}
            </div>
          </Link>
        ))}
      </div>

      {/* Desktop: tabela */}
      <div className="desktop-only card overflow-hidden">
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
                <tr><td colSpan={6} className="px-4 py-8 text-center subheading">Sem pagamentos no período.</td></tr>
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
                      <Link to={`/admin/payments/${p.id}`} className="font-mono text-xs text-crimson-600 dark:text-crimson-400 hover:underline">
                        {p.receipt.code}
                      </Link>
                    ) : <span className="text-xs subheading">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs subheading mt-3">
        {filtered.length} pagamento(s) de {items.length}.
      </p>
    </Layout>
  );
}
