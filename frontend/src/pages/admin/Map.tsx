import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import { api } from '../../lib/api';
import RouteMap from '../../components/map/RouteMap';
import { MapPin, Truck } from 'lucide-react';

export default function AdminMap() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    api.get('/routes/live').then((r) => setData(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, []);

  const totalVehicles = data.reduce((s, d) => s + d.vehicles.length, 0);

  return (
    <Layout title="Mapa operacional">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="card p-4">
            <div className="w-8 h-8 rounded-lg bg-crimson-50 dark:bg-crimson-500/10 text-crimson-600 dark:text-crimson-400 flex items-center justify-center mb-2">
              <MapPin className="w-4 h-4" />
            </div>
            <p className="text-xl font-bold heading">{data.length}</p>
            <p className="text-xs subheading">Rotas activas</p>
          </div>
          <div className="card p-4">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2">
              <Truck className="w-4 h-4" />
            </div>
            <p className="text-xl font-bold heading">{totalVehicles}</p>
            <p className="text-xs subheading">Veículos em circulação</p>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => <div key={i} className="skeleton h-72" />)}
          </div>
        ) : data.length === 0 ? (
          <div className="card p-8 text-center">
            <MapPin className="w-10 h-10 text-slate-300 dark:text-neutral-700 mx-auto mb-2" />
            <p className="text-sm subheading">Sem rotas com coordenadas definidas.</p>
          </div>
        ) : (
          data.map((item: any) => (
            <div key={item.route.id} className="card overflow-hidden">
              <div className="px-4 pt-4 pb-2 flex items-center justify-between">
                <div>
                  <h2 className="font-semibold heading text-sm">{item.route.name}</h2>
                  <p className="text-[11px] subheading">
                    {item.vehicles.length === 0
                      ? 'Sem veículos em circulação'
                      : `${item.vehicles.length} veículo${item.vehicles.length > 1 ? 's' : ''}`}
                  </p>
                </div>
                {item.vehicles.length > 0 && (
                  <span className="badge-success">activo</span>
                )}
              </div>
              <RouteMap
                route={item.route}
                vehicles={item.vehicles}
                height="320px"
                showOverlay={false}
              />
            </div>
          ))
        )}
      </div>
    </Layout>
  );
}
