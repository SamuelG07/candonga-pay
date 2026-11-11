import { useEffect, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import Layout from '../../components/Layout';
import { api } from '../../lib/api';
import { formatKz, formatDate } from '../../lib/format';
import { Wallet as WalletIcon, QrCode, Receipt, Plus, ArrowRight } from 'lucide-react';
import PassengerWallet from './Wallet';
import PassengerQr from './QrCode';
import PassengerPayments from './Payments';
import Settings from '../Settings';
import Notifications from '../Notifications';
import ReceiptDetail from '../ReceiptDetail';

function Dashboard() {
  const [wallet, setWallet] = useState<any>(null);
  const [entries, setEntries] = useState<any[]>([]);

  useEffect(() => {
    api.get('/wallet/me').then((r) => setWallet(r.data)).catch(() => {});
    api.get('/wallet/me/transactions').then((r) => setEntries(r.data.slice(0, 3))).catch(() => {});
  }, []);

  return (
    <Layout title="Início">
      <div className="space-y-5">
        <div className="relative overflow-hidden rounded-2xl grad-hero p-7 text-white shadow-lift">
          <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-white/10 blur-2xl" />
          <div className="relative">
            <div className="flex items-center gap-2 text-brand-100 text-sm mb-1">
              <WalletIcon className="w-4 h-4" /> Saldo disponível
            </div>
            <p className="text-4xl font-bold tracking-tight">
              {wallet ? formatKz(wallet.balance) : '—'} <span className="text-lg font-medium opacity-80">AOA</span>
            </p>
            {wallet && <span className="inline-block mt-3 text-[11px] uppercase tracking-wide bg-white/20 px-2.5 py-1 rounded-full">{wallet.status}</span>}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Link to="wallet" className="card p-4 hover:shadow-md transition text-center">
            <Plus className="w-5 h-5 mx-auto text-crimson-600 mb-1.5" />
            <p className="text-xs font-semibold heading">Recarregar</p>
          </Link>
          <Link to="qr" className="card p-4 hover:shadow-md transition text-center">
            <QrCode className="w-5 h-5 mx-auto text-crimson-600 mb-1.5" />
            <p className="text-xs font-semibold heading">Mostrar QR</p>
          </Link>
          <Link to="payments" className="card p-4 hover:shadow-md transition text-center">
            <Receipt className="w-5 h-5 mx-auto text-crimson-600 mb-1.5" />
            <p className="text-xs font-semibold heading">Viagens</p>
          </Link>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold heading">Actividade recente</h2>
            <Link to="wallet" className="text-xs font-medium text-crimson-600 flex items-center gap-1">Ver tudo <ArrowRight className="w-3 h-3" /></Link>
          </div>
          {entries.length === 0 ? (
            <p className="text-sm subheading py-4 text-center">Ainda sem movimentos.</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-neutral-800">
              {entries.map((e) => (
                <li key={e.id} className="py-3 flex justify-between text-sm">
                  <div>
                    <p className="font-medium heading">{e.type}</p>
                    <p className="text-xs subheading">{formatDate(e.date)}</p>
                  </div>
                  <p className={`font-semibold ${e.direction === 'CREDIT' ? 'text-emerald-600 dark:text-emerald-400' : 'text-crimson-600 dark:text-crimson-400'}`}>
                    {e.direction === 'CREDIT' ? '+' : '−'}{formatKz(e.amount)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default function PassengerHome() {
  return (
    <Routes>
      <Route index element={<Dashboard />} />
      <Route path="wallet" element={<PassengerWallet />} />
      <Route path="qr" element={<PassengerQr />} />
      <Route path="payments" element={<PassengerPayments />} />
      <Route path="payments/:id" element={<ReceiptDetail />} />
      <Route path="notifications" element={<Notifications />} />
      <Route path="settings" element={<Settings />} />
    </Routes>
  );
}
