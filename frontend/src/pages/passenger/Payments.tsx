import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
        <h2 className="font-semibold heading mb-3">Histórico de pagamentos</h2>
        {loading ? (
          <div className="space-y-3">{[1,2,3].map((i) => <div key={i} className="skeleton h-16" />)}</div>
        ) : items.length === 0 ? (
          <div className="text-center py-10">
            <Receipt className="w-10 h-10 text-slate-300 dark:text-neutral-700 mx-auto mb-3" />
            <p className="text-sm subheading">Ainda sem viagens pagas.</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-neutral-800">
            {items.map((p) => (
              <li key={p.id}>
                <Link to={p.id} className="block py-4 hover:bg-slate-50 dark:hover:bg-wine-900/30 -mx-2 px-2 rounded-lg transition">
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <p className="font-medium heading">{p.trip?.route?.name ?? '—'}</p>
                      <p className="text-xs subheading mt-0.5">{formatDate(p.createdAt)}</p>
                      {p.receipt && (
                        <p className="text-xs subheading mt-1 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                          <span className="font-mono">{p.receipt.code}</span>
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-crimson-600 dark:text-crimson-400">
                        {formatKz(p.amount)} <span className="text-xs subheading">{p.currency}</span>
                      </p>
                      <span className="badge-success mt-1">{p.status}</span>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Layout>
  );
}
