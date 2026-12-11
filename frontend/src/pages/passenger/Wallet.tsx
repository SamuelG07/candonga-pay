import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Layout from '../../components/Layout';
import { api } from '../../lib/api';
import { formatKz, formatDate } from '../../lib/format';
import { Plus, Loader2, ArrowDownLeft, ArrowUpRight, Wallet as WalletIcon } from 'lucide-react';

export default function PassengerWallet() {
  const [wallet, setWallet] = useState<any>(null);
  const [entries, setEntries] = useState<any[]>([]);
  const [amount, setAmount] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const [w, t] = await Promise.all([
      api.get('/wallet/me'),
      api.get('/wallet/me/transactions'),
    ]);
    setWallet(w.data);
    setEntries(t.data);
  };

  useEffect(() => { load().catch(() => {}); }, []);

  const topup = async (e: FormEvent) => {
    e.preventDefault();
    setMsg(''); setErr(''); setLoading(true);
    try {
      const idempotencyKey = `topup-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      await api.post('/wallet/topup', { amount: Number(amount), idempotencyKey });
      setMsg('Recarga efectuada com sucesso');
      setAmount('');
      await load();
    } catch (e: any) {
      setErr(e.response?.data?.message ?? 'Erro na recarga');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Carteira">
      <div className="space-y-5">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 dark:from-neutral-900 dark:via-neutral-900 dark:to-brand-950 p-7 text-white shadow-lift">
          <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-white/10 dark:bg-brand-600/20 blur-2xl" />
          <div className="relative">
            <div className="flex items-center gap-2 text-brand-100 dark:text-neutral-400 text-sm mb-1">
              <WalletIcon className="w-4 h-4" /> Saldo disponível
            </div>
            <p className="text-4xl font-bold tracking-tight">
              {wallet ? formatKz(wallet.balance) : '—'}{' '}
              <span className="text-lg font-medium opacity-80">AOA</span>
            </p>
          </div>
        </div>

        <form onSubmit={topup} className="card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Plus className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            <h2 className="font-semibold heading">Recarregar (simulado)</h2>
          </div>
          <div className="flex gap-2">
            <input
              type="number" min={1} value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Valor em AOA" className="input flex-1" required
            />
            <button disabled={loading} className="btn-primary">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? '...' : 'Recarregar'}
            </button>
          </div>
          {msg && <p className="text-sm text-emerald-600 dark:text-emerald-400">{msg}</p>}
          {err && <p className="text-sm text-brand-600 dark:text-brand-400">{err}</p>}
        </form>

        <div className="card p-5">
          <h2 className="font-semibold heading mb-3">Histórico financeiro</h2>
          {entries.length === 0 ? (
            <p className="text-sm subheading text-center py-6">Sem movimentos ainda.</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-neutral-800">
              {entries.map((e) => {
                const credit = e.direction === 'CREDIT';
                return (
                  <li key={e.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center ${credit ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400'}`}>
                        {credit ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium heading">{e.type}</p>
                        <p className="text-xs subheading">{formatDate(e.date)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-semibold ${credit ? 'text-emerald-600 dark:text-emerald-400' : 'text-brand-600 dark:text-brand-400'}`}>
                        {credit ? '+' : '−'}{formatKz(e.amount)}
                      </p>
                      <p className="text-xs subheading">{formatKz(e.balanceAfter)} AOA</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </Layout>
  );
}
