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
    } finally { setLoading(false); }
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
              <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400 flex items-center justify-center mx-auto mb-4">
                <QrIcon className="w-8 h-8" />
              </div>
              <p className="subheading mb-6 text-sm">Gera um QR temporário para o cobrador ler.</p>
              <button onClick={generate} disabled={loading} className="btn-primary w-full">
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {loading ? 'A gerar...' : 'Gerar QR Code'}
              </button>
            </>
          ) : (
            <>
              <div className={`inline-block p-4 rounded-2xl bg-white ${expired ? 'opacity-30' : ''}`}>
                <QRCodeSVG value={token} size={220} level="M" />
              </div>

              <div className="mt-5">
                {expired ? (
                  <span className="badge-danger">Expirado</span>
                ) : (
                  <span className="badge-success">Válido por {minutes}:{seconds}</span>
                )}
              </div>

              <p className="text-xs subheading mt-4">Mostra este código ao cobrador.</p>

              <button onClick={generate} disabled={loading} className="btn-ghost w-full mt-5">
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                Gerar novo
              </button>
            </>
          )}
        </div>

        <div className="card p-4 text-xs subheading leading-relaxed">
          <p>
            <strong className="heading">Nota:</strong> o QR Code é apenas um identificador.
            O pagamento é sempre confirmado pelo backend. Válido por 5 minutos e de uso único.
          </p>
        </div>
      </div>
    </Layout>
  );
}
