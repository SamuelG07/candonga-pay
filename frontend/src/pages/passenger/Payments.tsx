import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import { api } from '../../lib/api';
import { formatKz, formatDate } from '../../lib/format';
import { Receipt, CheckCircle2 } from 'lucide-react';

export default function PassengerPayments() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/payments/me').then((r) => setItems(r.data)).finally(() => setLoading(false));
  }, []);

  return (
    <Layout title="Viagens">
      <div className="card p-5">
        <h2 className="font-semibold text-slate-900 mb-3">Histórico de pagamentos</h2>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <div key={i} className="skeleton h-16" />)}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-10">
            <Receipt className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-500">Ainda sem viagens pagas.</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {items.map((p) => (
              <li key={p.id} className="py-4">
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <p className="font-medium text-slate-800">{p.trip?.route?.name ?? '—'}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{formatDate(p.createdAt)}</p>
                    {p.receipt && (
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                        <span className="font-mono">{p.receipt.code}</span>
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-brand-600">
                      {formatKz(p.amount)} <span className="text-xs text-slate-500">{p.currency}</span>
                    </p>
                    <span className="badge bg-emerald-50 text-emerald-700 mt-1">{p.status}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Layout>
  );
}
