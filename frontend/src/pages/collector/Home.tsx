import { useEffect, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import Layout from '../../components/Layout';
import { api } from '../../lib/api';
import {
  MapPin, Truck, Activity, CheckCircle2, Loader2,
  History as HistoryIcon, Play, QrCode, AlertCircle, RefreshCw,
} from 'lucide-react';
import CollectorHistory from './History';
import Settings from '../Settings';
import Notifications from '../Notifications';
import ReceiptDetail from '../ReceiptDetail';
import RouteMap from '../../components/map/RouteMap';

function Dashboard() {
  const [trip, setTrip] = useState<any>(null);
  const [live, setLive] = useState<any>(null);
  const [routes, setRoutes] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [routeId, setRouteId] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [starting, setStarting] = useState(false);
  const [ending, setEnding] = useState(false);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [qr, setQr] = useState<any>(null);
  const [qrLoading, setQrLoading] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const load = () => {
    api.get('/trips/me').then((r) => {
      setTrip(r.data);
      if (r.data?.routeId) {
        api.get(`/routes/${r.data.routeId}/live`).then((r2) => setLive(r2.data)).catch(() => {});
      } else {
        setLive(null);
      }
    }).catch(() => setTrip(null));
  };

  useEffect(() => {
    load();
    api.get('/routes').then((r) => setRoutes(r.data.filter((x: any) => x.status === 'ACTIVE'))).catch(() => {});
    api.get('/vehicles').then((r) => setVehicles(r.data.filter((x: any) => x.status === 'ACTIVE'))).catch(() => {});
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, []);

  // Contador do QR
  useEffect(() => {
    if (!qr?.expiresAt) return;
    const tick = () => {
      const left = Math.max(0, Math.floor((new Date(qr.expiresAt).getTime() - Date.now()) / 1000));
      setSecondsLeft(left);
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [qr]);

  const startTrip = async () => {
    if (!routeId || !vehicleId) { setErr('Escolhe rota e veículo'); return; }
    setErr(''); setMsg(''); setStarting(true);
    try {
      await api.post('/trips/me/start', { routeId, vehicleId });
      setMsg('Viagem iniciada');
      setRouteId(''); setVehicleId('');
      load();
    } catch (e: any) {
      setErr(e.response?.data?.message ?? 'Erro ao iniciar viagem');
    } finally { setStarting(false); }
  };

  const endTrip = async () => {
    if (!trip) return;
    if (!window.confirm(`Terminar viagem ${trip.route?.name}?`)) return;
    setEnding(true); setErr(''); setMsg('');
    try {
      await api.post(`/trips/${trip.id}/end`);
      setMsg('Viagem terminada');
      setTrip(null); setLive(null); setQr(null);
    } catch (e: any) {
      setErr(e.response?.data?.message ?? 'Erro ao terminar viagem');
    } finally { setEnding(false); }
  };

  const generateQr = async () => {
    setQrLoading(true); setErr('');
    try {
      const { data } = await api.post('/qr/me');
      setQr(data);
    } catch (e: any) {
      setErr(e.response?.data?.message ?? 'Erro ao gerar QR');
    } finally { setQrLoading(false); }
  };

  return (
    <Layout title="Início">
      <div className="space-y-4">
        {/* Viagem actual */}
        <div className="card p-4">
          <h2 className="font-semibold heading mb-2.5 text-sm">Viagem actual</h2>
          {trip ? (
            <div className="space-y-2">
              <InfoRow icon={MapPin} label="Rota" value={trip.route?.name} />
              <InfoRow icon={Truck} label="Veículo" value={trip.vehicle?.plate} />
              <InfoRow icon={Activity} label="Estado" value={trip.status} badge />
              <p className="text-[11px] subheading font-mono pt-2 border-t border-slate-100 dark:border-neutral-800">
                ID: {trip.id}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm subheading text-center py-1">
                {msg || 'Sem viagem activa.'}
              </p>
              {routes.length > 0 && vehicles.length > 0 && (
                <div className="pt-2 border-t border-slate-100 dark:border-neutral-800 space-y-2">
                  <p className="text-[11px] subheading font-medium uppercase tracking-wide">
                    Iniciar nova viagem
                  </p>
                  <select
                    value={routeId}
                    onChange={(e) => setRouteId(e.target.value)}
                    className="input text-sm"
                  >
                    <option value="">Seleccionar rota…</option>
                    {routes.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                  </select>
                  <select
                    value={vehicleId}
                    onChange={(e) => setVehicleId(e.target.value)}
                    className="input text-sm"
                  >
                    <option value="">Seleccionar veículo…</option>
                    {vehicles.map((v) => <option key={v.id} value={v.id}>{v.plate}</option>)}
                  </select>
                  <button
                    onClick={startTrip}
                    disabled={starting || !routeId || !vehicleId}
                    className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl text-sm"
                  >
                    {starting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                    {starting ? 'A iniciar...' : 'Iniciar viagem'}
                  </button>
                </div>
              )}
            </div>
          )}
          {err && (
            <div className="mt-3 flex items-start gap-2 text-xs bg-crimson-50 text-crimson-700 dark:bg-crimson-500/10 dark:text-crimson-400 px-3 py-2 rounded-lg">
              <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" /> {err}
            </div>
          )}
        </div>

        {/* Mapa */}
        {live?.route && (
          <div className="card overflow-hidden">
            <div className="px-4 pt-4 pb-2">
              <h2 className="font-semibold heading text-sm">Percurso</h2>
            </div>
            <RouteMap route={live.route} vehicles={live.vehicles} height="220px" />
          </div>
        )}

        {/* Botão Gerar QR + cartão */}
        {trip && (
          <>
            <button
              onClick={generateQr}
              disabled={qrLoading}
              className="w-full flex items-center justify-center gap-2 grad-coral text-white font-semibold py-4 rounded-2xl shadow-lift-crimson hover:brightness-110 transition text-sm"
            >
              {qrLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <QrCode className="w-4 h-4" />}
              {qrLoading ? 'A gerar...' : 'Gerar QR da viagem'}
            </button>

            {qr && (
              <div className="card p-5 text-center space-y-3">
                <p className="text-xs subheading">Mostra este código ao passageiro</p>
                <div className="inline-block p-4 rounded-2xl bg-white">
                  <QRCodeSVG value={qr.token} size={220} level="M" />
                </div>
                {secondsLeft > 0 ? (
                  <span className="badge-success">Válido por {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}</span>
                ) : (
                  <span className="badge-danger">Expirado</span>
                )}
                <p className="text-[10px] subheading">Token: <span className="font-mono break-all">{qr.token}</span></p>
                <button
                  onClick={generateQr}
                  disabled={qrLoading}
                  className="btn-ghost w-full"
                >
                  <RefreshCw className={`w-4 h-4 ${qrLoading ? 'animate-spin' : ''}`} />
                  Gerar novo
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <Link
                to="history"
                className="flex items-center justify-center gap-2 w-full bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 text-slate-800 dark:text-neutral-200 font-semibold py-4 rounded-2xl text-sm"
              >
                <HistoryIcon className="w-4 h-4" /> Histórico
              </Link>
              <Link
                to="settings"
                className="flex items-center justify-center gap-2 w-full bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 text-slate-800 dark:text-neutral-200 font-semibold py-4 rounded-2xl text-sm"
              >
                Definições
              </Link>
            </div>

            <button
              onClick={endTrip}
              disabled={ending}
              className="w-full flex items-center justify-center gap-2 bg-white dark:bg-neutral-900 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-400 font-semibold py-3.5 rounded-2xl text-sm"
            >
              {ending ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              {ending ? 'A terminar...' : 'Terminar viagem'}
            </button>
          </>
        )}
      </div>
    </Layout>
  );
}

function InfoRow({ icon: Icon, label, value, badge }: any) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="flex items-center gap-2 subheading"><Icon className="w-4 h-4" /> {label}</span>
      {badge ? <span className="badge-danger">{value}</span> : <span className="font-medium heading">{value ?? '—'}</span>}
    </div>
  );
}

export default function CollectorHome() {
  return (
    <Routes>
      <Route index element={<Dashboard />} />
      <Route path="history" element={<CollectorHistory />} />
      <Route path="notifications" element={<Notifications />} />
      <Route path="payments/:id" element={<ReceiptDetail />} />
      <Route path="settings" element={<Settings />} />
    </Routes>
  );
}
