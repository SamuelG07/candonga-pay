import { useEffect, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import Layout from '../../components/Layout';
import { api } from '../../lib/api';
import { MapPin, Truck, Activity, ScanLine } from 'lucide-react';
import CollectorCharge from './Charge';

function Dashboard() {
  const [trip, setTrip] = useState<any>(null);

  useEffect(() => {
    api.get('/trips/me').then((r) => setTrip(r.data)).catch(() => setTrip(null));
  }, []);

  return (
    <Layout title="Início">
      <div className="space-y-5">
        <div className="card p-5">
          <h2 className="font-semibold text-slate-900 mb-3">Viagem actual</h2>
          {trip ? (
            <div className="space-y-3">
              <InfoRow icon={MapPin} label="Rota" value={trip.route?.name} />
              <InfoRow icon={Truck} label="Veículo" value={trip.vehicle?.plate} />
              <InfoRow icon={Activity} label="Estado" value={trip.status} badge />
              <p className="text-[11px] text-slate-400 font-mono pt-2 border-t border-slate-100">
                Trip ID: {trip.id}
              </p>
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-4 text-center">Sem viagem activa.</p>
          )}
        </div>

        <Link
          to="charge"
          className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-brand-600 to-violet-600 text-white font-semibold py-4 rounded-2xl shadow-lift hover:brightness-110 transition"
        >
          <ScanLine className="w-5 h-5" />
          Cobrar viagem
        </Link>
      </div>
    </Layout>
  );
}

function InfoRow({ icon: Icon, label, value, badge }: any) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="flex items-center gap-2 text-slate-500">
        <Icon className="w-4 h-4" /> {label}
      </span>
      {badge ? (
        <span className="badge bg-brand-50 text-brand-700">{value}</span>
      ) : (
        <span className="font-medium text-slate-800">{value ?? '—'}</span>
      )}
    </div>
  );
}

export default function CollectorHome() {
  return (
    <Routes>
      <Route index element={<Dashboard />} />
      <Route path="charge" element={<CollectorCharge />} />
    </Routes>
  );
}
