import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import { api } from '../../lib/api';

export default function CollectorHome() {
  const [trip, setTrip] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/trips/me')
      .then((r) => setTrip(r.data))
      .catch(() => setTrip(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout title="Cobrador">
      <div className="bg-white p-6 rounded-2xl shadow-sm border">
        <h2 className="text-lg font-semibold mb-2">Viagem actual</h2>
        {loading ? (
          <p className="text-gray-500">A carregar...</p>
        ) : trip ? (
          <div className="space-y-1 text-sm">
            <p>
              <span className="text-gray-500">Rota:</span> {trip.route?.name}
            </p>
            <p>
              <span className="text-gray-500">Veículo:</span> {trip.vehicle?.plate}
            </p>
            <p>
              <span className="text-gray-500">Estado:</span> {trip.status}
            </p>
          </div>
        ) : (
          <p className="text-gray-500">Nenhuma viagem activa.</p>
        )}
      </div>
    </Layout>
  );
}
