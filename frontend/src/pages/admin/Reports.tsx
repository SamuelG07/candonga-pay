import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import { api } from '../../lib/api';
import { formatKz } from '../../lib/format';
import { TrendingUp, CreditCard, Hash, ArrowUpRight } from 'lucide-react';

export default function AdminReports() {
  const [fin, setFin] = useState<any>(null);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const load = () => {
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    api.get(`/admin/reports/financial?${params}`).then((r) => setFin(r.data));
  };

  useEffect(load, []);

  return (
    <Layout title="Relatórios">
      <div className="space-y-5">
        <div className="card p-4 flex flex-wrap gap-3 items-end">
          <div>
            <label className="text-xs font-medium text-slate-500 mb-1 block">De</label>
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="input" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-500 mb-1 block">Até</label>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="input" />
          </div>
          <button onClick={load} className="btn-primary">Filtrar</button>
        </div>

        {fin && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <Stat icon={TrendingUp} label="Receita" value={`${formatKz(fin.totalRevenue)}`} unit="AOA" color="emerald" />
              <Stat icon={Hash} label="Pagamentos" value={fin.totalPayments} color="brand" />
              <Stat icon={CreditCard} label="Ticket médio" value={formatKz(fin.averageTicket)} unit="AOA" color="violet" />
              <Stat icon={ArrowUpRight} label="Recargas" value={formatKz(fin.totalTopups)} unit="AOA" color="amber" />
            </div>

            <div className="card p-5">
              <h2 className="font-semibold text-slate-900 mb-3">Receita por rota</h2>
              {fin.revenueByRoute.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">Sem dados no período.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {fin.revenueByRoute.map((r: any) => (
                    <li key={r.route} className="py-3 flex justify-between items-center">
                      <div>
                        <p className="font-medium text-slate-800">{r.route}</p>
                        <p className="text-xs text-slate-500">{r.count} viagens</p>
                      </div>
                      <p className="font-semibold text-slate-900">{formatKz(r.total)} AOA</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}

const colorMap: Record<string, string> = {
  emerald: 'bg-emerald-50 text-emerald-600',
  brand: 'bg-brand-50 text-brand-600',
  violet: 'bg-violet-50 text-violet-600',
  amber: 'bg-amber-50 text-amber-600',
};

function Stat({ icon: Icon, label, value, unit, color }: any) {
  return (
    <div className="card p-4">
      <div className={`w-8 h-8 rounded-lg ${colorMap[color]} flex items-center justify-center mb-2`}>
        <Icon className="w-4 h-4" />
      </div>
      <p className="text-xl font-bold text-slate-900">
        {value} {unit && <span className="text-xs font-medium text-slate-500">{unit}</span>}
      </p>
      <p className="text-xs text-slate-500 mt-0.5">{label}</p>
    </div>
  );
}
