import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import Layout from '../../components/Layout';
import { api } from '../../lib/api';
import { QrCode as QrIcon, RefreshCw, Loader2 } from 'lucide-react';

export default function PassengerQr() {
  const [token, setToken] = useState('');
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/qr/me');
      setToken(data.token);
      setExpiresAt(data.expiresAt);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!expiresAt) return;
    const tick = () => {
      const left = Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000));
      setSecondsLeft(left);
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [expiresAt]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(secondsLeft % 60).padStart(2, '0');
  const expired = expiresAt && secondsLeft === 0;

  return (
    <Layout title="QR Code">
      <div className="max-w-md mx-auto space-y-4">
        <div className="card p-8 text-center">
          {!token ? (
            <>
              <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-4">
                <QrIcon className="w-8 h-8" />
              </div>
              <p className="text-slate-500 mb-6 text-sm">
                Gera um QR temporário para o cobrador ler.
              </p>
              <button onClick={generate} disabled={loading} className="btn-primary w-full">
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {loading ? 'A gerar...' : 'Gerar QR Code'}
              </button>
            </>
          ) : (
            <>
              <div className={`inline-block p-4 rounded-2xl ${expired ? 'opacity-30' : 'bg-white'}`}>
                <QRCodeSVG value={token} size={220} level="M" />
              </div>

              <div className="mt-5">
                {expired ? (
                  <span className="badge bg-rose-50 text-rose-700">Expirado</span>
                ) : (
                  <span className="badge bg-emerald-50 text-emerald-700">
                    Válido por {minutes}:{seconds}
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-500 mt-4">
                Mostra este código ao cobrador.
              </p>

              <button
                onClick={generate}
                disabled={loading}
                className="btn-ghost w-full mt-5"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                Gerar novo
              </button>
            </>
          )}
        </div>

        <div className="card p-4 text-xs text-slate-500 leading-relaxed">
          <p>
            <strong className="text-slate-700">Nota:</strong> o QR Code é apenas um identificador.
            O pagamento é sempre confirmado pelo backend. Válido por 5 minutos e de uso único.
          </p>
        </div>
      </div>
    </Layout>
  );
}
