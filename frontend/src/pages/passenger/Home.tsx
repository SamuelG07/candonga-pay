import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import { api } from '../../lib/api';

type Wallet = {
  id: string;
  balance: string;
  currency: string;
  status: string;
};

export default function PassengerHome() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/wallet/me')
      .then((r) => setWallet(r.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout title="Passageiro">
      <div className="space-y-6">
        <div className="bg-gradient-to-br from-candonga-600 to-candonga-500 text-white rounded-2xl p-6 shadow-lg">
          <p className="text-sm opacity-80">Saldo disponível</p>
          <p className="text-4xl font-bold mt-1">
            {loading ? '...' : `${wallet?.balance ?? 0} ${wallet?.currency ?? 'AOA'}`}
          </p>
          <p className="text-xs opacity-70 mt-2">
            Carteira: {wallet?.status ?? '—'}
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white p-5 rounded-xl shadow-sm border">
            <h2 className="font-semibold mb-1">Recarregar</h2>
            <p className="text-sm text-gray-500">
              Adicionar saldo à carteira (simulado).
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl shadow-sm border">
            <h2 className="font-semibold mb-1">Mostrar QR Code</h2>
            <p className="text-sm text-gray-500">
              Apresentar ao cobrador para pagar a viagem.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
