import { FormEvent, useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import { api } from '../../lib/api';
import { formatKz } from '../../lib/format';
import { Loader2, Plus } from 'lucide-react';

type Tab = 'routes' | 'vehicles' | 'tariffs' | 'trips';

export default function AdminManage() {
  const [tab, setTab] = useState<Tab>('routes');

  const tabs: { key: Tab; label: string }[] = [
    { key: 'routes', label: 'Rotas' },
    { key: 'vehicles', label: 'Veículos' },
    { key: 'tariffs', label: 'Tarifas' },
    { key: 'trips', label: 'Viagens' },
  ];

  return (
    <Layout title="Gestão">
      <div className="space-y-5">
        <div className="card p-1.5 inline-flex gap-1 flex-wrap">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                tab === t.key
                  ? 'bg-crimson-600 text-white shadow-lift-crimson'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-neutral-300 dark:hover:bg-neutral-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'routes' && <RoutesTab />}
        {tab === 'vehicles' && <VehiclesTab />}
        {tab === 'tariffs' && <TariffsTab />}
        {tab === 'trips' && <TripsTab />}
      </div>
    </Layout>
  );
}

/* ---------------- ROTAS ---------------- */
function RoutesTab() {
  const [items, setItems] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [loading, setLoading] = useState(false);

  const load = () => api.get('/routes').then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/routes', { name, origin, destination });
      setName(''); setOrigin(''); setDestination('');
      await load();
    } finally { setLoading(false); }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={create} className="card p-4 grid grid-cols-1 sm:grid-cols-4 gap-2 items-end">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome" className="input" required />
        <input value={origin} onChange={(e) => setOrigin(e.target.value)} placeholder="Origem" className="input" required />
        <input value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="Destino" className="input" required />
        <button disabled={loading} className="btn-primary">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Criar
        </button>
      </form>

      <div className="card divide-y divide-slate-100 dark:divide-neutral-800">
        {items.map((r) => (
          <div key={r.id} className="p-4 flex justify-between items-center">
            <div>
              <p className="font-medium heading">{r.name}</p>
              <p className="text-xs subheading">{r.origin} → {r.destination}</p>
            </div>
            <span className={r.status === 'ACTIVE' ? 'badge-success' : 'badge-neutral'}>{r.status}</span>
          </div>
        ))}
        {items.length === 0 && <p className="p-6 text-center subheading text-sm">Sem rotas.</p>}
      </div>
    </div>
  );
}

/* ---------------- VEÍCULOS ---------------- */
function VehiclesTab() {
  const [items, setItems] = useState<any[]>([]);
  const [plate, setPlate] = useState('');
  const [model, setModel] = useState('');
  const [capacity, setCapacity] = useState('');
  const [loading, setLoading] = useState(false);

  const load = () => api.get('/vehicles').then((r) => setItems(r.data));
  useEffect(() => { load(); }, []);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/vehicles', {
        plate, model: model || undefined,
        capacity: capacity ? parseInt(capacity, 10) : undefined,
      });
      setPlate(''); setModel(''); setCapacity('');
      await load();
    } finally { setLoading(false); }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={create} className="card p-4 grid grid-cols-1 sm:grid-cols-4 gap-2 items-end">
        <input value={plate} onChange={(e) => setPlate(e.target.value)} placeholder="Matrícula (ex: LD-01-AA)" className="input" required />
        <input value={model} onChange={(e) => setModel(e.target.value)} placeholder="Modelo (opcional)" className="input" />
        <input type="number" value={capacity} onChange={(e) => setCapacity(e.target.value)} placeholder="Capacidade" className="input" />
        <button disabled={loading} className="btn-primary">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Criar
        </button>
      </form>

      <div className="card divide-y divide-slate-100 dark:divide-neutral-800">
        {items.map((v) => (
          <div key={v.id} className="p-4 flex justify-between items-center">
            <div>
              <p className="font-medium heading font-mono">{v.plate}</p>
              <p className="text-xs subheading">{v.model ?? '—'} · {v.capacity ?? '—'} lugares</p>
            </div>
            <span className={v.status === 'ACTIVE' ? 'badge-success' : 'badge-neutral'}>{v.status}</span>
          </div>
        ))}
        {items.length === 0 && <p className="p-6 text-center subheading text-sm">Sem veículos.</p>}
      </div>
    </div>
  );
}

/* ---------------- TARIFAS ---------------- */
function TariffsTab() {
  const [items, setItems] = useState<any[]>([]);
  const [routes, setRoutes] = useState<any[]>([]);
  const [routeId, setRouteId] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const [t, r] = await Promise.all([api.get('/tariffs'), api.get('/routes')]);
    setItems(t.data);
    setRoutes(r.data);
  };
  useEffect(() => { load(); }, []);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/tariffs', { routeId, amount: Number(amount) });
      setAmount('');
      await load();
    } finally { setLoading(false); }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={create} className="card p-4 grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
        <select value={routeId} onChange={(e) => setRouteId(e.target.value)} className="input" required>
          <option value="">Seleccionar rota…</option>
          {routes.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
        <input type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Valor (AOA)" className="input" required />
        <button disabled={loading} className="btn-primary">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Definir tarifa
        </button>
      </form>
      <p className="text-xs subheading">Definir nova tarifa desactiva automaticamente a tarifa activa anterior da mesma rota.</p>

      <div className="card divide-y divide-slate-100 dark:divide-neutral-800">
        {items.map((t) => (
          <div key={t.id} className="p-4 flex justify-between items-center">
            <div>
              <p className="font-medium heading">{formatKz(t.amount)} AOA</p>
              <p className="text-xs subheading">Rota: {routes.find((r) => r.id === t.routeId)?.name ?? t.routeId.slice(0, 8)}</p>
            </div>
            <span className={t.status === 'ACTIVE' ? 'badge-success' : 'badge-neutral'}>{t.status}</span>
          </div>
        ))}
        {items.length === 0 && <p className="p-6 text-center subheading text-sm">Sem tarifas.</p>}
      </div>
    </div>
  );
}

/* ---------------- VIAGENS ---------------- */
function TripsTab() {
  const [items, setItems] = useState<any[]>([]);
  const [routes, setRoutes] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [collectors, setCollectors] = useState<any[]>([]);
  const [routeId, setRouteId] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [collectorId, setCollectorId] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const [t, r, v, u] = await Promise.all([
      api.get('/trips'),
      api.get('/routes'),
      api.get('/vehicles'),
      api.get('/admin/users?role=COLLECTOR'),
    ]);
    setItems(t.data);
    setRoutes(r.data);
    setVehicles(v.data);
    setCollectors(u.data);
  };
  useEffect(() => { load(); }, []);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/trips', { routeId, vehicleId, collectorId });
      await load();
    } finally { setLoading(false); }
  };

  const act = async (id: string, action: 'start' | 'end') => {
    await api.post(`/trips/${id}/${action}`);
    await load();
  };

  return (
    <div className="space-y-4">
      <form onSubmit={create} className="card p-4 grid grid-cols-1 sm:grid-cols-4 gap-2 items-end">
        <select value={routeId} onChange={(e) => setRouteId(e.target.value)} className="input" required>
          <option value="">Rota…</option>
          {routes.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
        <select value={vehicleId} onChange={(e) => setVehicleId(e.target.value)} className="input" required>
          <option value="">Veículo…</option>
          {vehicles.map((v) => <option key={v.id} value={v.id}>{v.plate}</option>)}
        </select>
        <select value={collectorId} onChange={(e) => setCollectorId(e.target.value)} className="input" required>
          <option value="">Cobrador…</option>
          {collectors.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <button disabled={loading} className="btn-primary">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Agendar
        </button>
      </form>

      <div className="card divide-y divide-slate-100 dark:divide-neutral-800">
        {items.map((t) => (
          <div key={t.id} className="p-4 flex flex-wrap justify-between items-center gap-3">
            <div>
              <p className="font-medium heading">{t.route?.name} · {t.vehicle?.plate}</p>
              <p className="text-xs subheading">Cobrador: {t.collector?.userId ? t.collector.userId.slice(0, 8) : '—'}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={
                t.status === 'IN_PROGRESS' ? 'badge-danger' :
                t.status === 'COMPLETED' ? 'badge-success' : 'badge-neutral'
              }>{t.status}</span>
              {t.status === 'SCHEDULED' && (
                <button onClick={() => act(t.id, 'start')} className="text-xs font-semibold text-crimson-600 dark:text-crimson-400">Iniciar</button>
              )}
              {t.status === 'IN_PROGRESS' && (
                <button onClick={() => act(t.id, 'end')} className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Terminar</button>
              )}
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="p-6 text-center subheading text-sm">Sem viagens.</p>}
      </div>
    </div>
  );
}
