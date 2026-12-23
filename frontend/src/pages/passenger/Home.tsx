import { useEffect, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import Layout from '../../components/Layout';
import { api } from '../../lib/api';
import { formatKz } from '../../lib/format';
import { Wallet as WalletIcon, QrCode, Receipt, Plus, MapPin } from 'lucide-react';
import PassengerWallet from './Wallet';
import PassengerQr from './QrCode';
import ScanPay from './ScanPay';
import PassengerPayments from './Payments';
import Settings from '../Settings';
import Notifications from '../Notifications';
import ReceiptDetail from '../ReceiptDetail';
import RouteMap from '../../components/map/RouteMap';

function Dashboard() {
  const [wallet, setWallet] = useState<any>(null);
  const [live, setLive] = useState<any>(null);

  const loadLive = () => {
    api.get('/routes').then(async (r) => {
      const withCoords = r.data.find((x: any) => x.originLat != null);
      if (withCoords) {
        const { data } = await api.get(`/routes/${withCoords.id}/live`);
        setLive(data);
      }
    }).catch(() => {});
  };

  useEffect(() => {
    api.get('/wallet/me').then((r) => setWallet(r.data)).catch(() => {});
    loadLive();
    const t = setInterval(loadLive, 15000);
    return () => clearInterval(t);
  }, []);

  return (
    <Layout title="Início">
      <div className="space-y-4">
        {/* Saldo compacto */}
        <div className="relative overflow-hidden rounded-2xl grad-hero p-5 text-white shadow-lift">
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-brand-100 text-xs mb-0.5">
                <WalletIcon className="w-3.5 h-3.5" /> Saldo
              </div>
              <p className="text-2xl sm:text-3xl font-bold tracking-tight">
                {wallet ? formatKz(wallet.balance) : '—'}{' '}
                <span className="text-base font-medium opacity-80">AOA</span>
              </p>
            </div>
            <Link
              to="wallet"
              className="bg-white/20 backdrop-blur rounded-lg px-3 py-2 text-xs font-semibold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Recarregar
            </Link>
          </div>
        </div>

        {/* Mapa — hero */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-4 pt-4 pb-2">
            <div>
              <h2 className="font-semibold heading inline-flex items-center gap-2">
                <MapPin className="w-4 h-4 text-crimson-600 dark:text-crimson-400" />
                Autocarros em circulação
              </h2>
              <p className="text-[11px] subheading mt-0.5">
                Posição simulada em tempo real
              </p>
            </div>
          </div>
          {live?.route ? (
            <RouteMap
              route={live.route}
              vehicles={live.vehicles}
              height="300px"
            />
          ) : (
            <div className="h-[300px] skeleton" />
          )}
        </div>

        {/* Ações rápidas */}
        <div className="grid grid-cols-2 gap-3">
          <Link to="qr" className="card p-4 flex items-center gap-3 hover:shadow-md transition">
            <div className="w-9 h-9 rounded-lg bg-crimson-50 dark:bg-crimson-500/10 text-crimson-600 dark:text-crimson-400 flex items-center justify-center shrink-0">
              <QrCode className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold heading truncate">Mostrar QR</p>
              <p className="text-[11px] subheading truncate">Para pagar</p>
            </div>
          </Link>
          <Link to="payments" className="card p-4 flex items-center gap-3 hover:shadow-md transition">
            <div className="w-9 h-9 rounded-lg bg-crimson-50 dark:bg-crimson-500/10 text-crimson-600 dark:text-crimson-400 flex items-center justify-center shrink-0">
              <Receipt className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold heading truncate">Viagens</p>
              <p className="text-[11px] subheading truncate">Histórico</p>
            </div>
          </Link>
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
      <Route path="scan" element={<ScanPay />} />
      <Route path="payments" element={<PassengerPayments />} />
      <Route path="payments/:id" element={<ReceiptDetail />} />
      <Route path="notifications" element={<Notifications />} />
      <Route path="settings" element={<Settings />} />
    </Routes>
  );
}
