import { FormEvent, useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import { api } from '../../lib/api';
import { formatKz } from '../../lib/format';
import { CheckCircle2, AlertCircle, Loader2, ScanLine, User, MapPin, Truck } from 'lucide-react';
import QrScanner from '../../components/QrScanner';

export default function CollectorCharge() {
  const [trip, setTrip] = useState<any>(null);
  const [tripLoading, setTripLoading] = useState(true);
  const [qrToken, setQrToken] = useState('');
  const [lookup, setLookup] = useState<any>(null);
  const [receipt, setReceipt] = useState<any>(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  // Obter viagem activa automaticamente
  useEffect(() => {
    api.get('/trips/me')
      .then((r) => setTrip(r.data))
      .catch(() => setTrip(null))
      .finally(() => setTripLoading(false));
  }, []);

  const resolveQr = async (token?: string) => {
    const t = token ?? qrToken;
    setErr(''); setLookup(null); setReceipt(null);
    try {
      const { data } = await api.post('/qr/resolve', { qrToken: t });
      setLookup(data);
    } catch (e: any) {
      setErr(e.response?.data?.message ?? 'QR inválido');
    }
  };

  const handleScan = (token: string) => {
    setQrToken(token);
    resolveQr(token);
  };

  const submitManual = async (e: FormEvent) => {
    e.preventDefault();
    await resolveQr();
  };

  const pay = async () => {
    if (!trip?.id) {
      setErr('Sem viagem activa. Contacta o administrador.');
      return;
    }
    setErr(''); setLoading(true);
    try {
      const idempotencyKey = `pay-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const { data } = await api.post('/payments', {
        qrToken,
        tripId: trip.id,
        idempotencyKey,
      });
      setReceipt(data);
      setLookup(null);
      setQrToken('');
    } catch (e: any) {
      setErr(e.response?.data?.message ?? 'Falha no pagamento');
    } finally { setLoading(false); }
  };

  return (
    <Layout title="Cobrar">
      <div className="space-y-4 max-w-xl">
        {/* Viagem activa (auto) */}
        <div className="card p-5">
          <h2 className="font-semibold heading text-sm flex items-center gap-2 mb-3">
            <span className="w-6 h-6 rounded-full bg-crimson-600 text-white text-xs font-bold flex items-center justify-center">1</span>
            Viagem activa
          </h2>
          {tripLoading ? (
            <div className="skeleton h-16" />
          ) : trip ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 subheading"><MapPin className="w-4 h-4" /> Rota</span>
                <span className="font-semibold heading">{trip.route?.name}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 subheading"><Truck className="w-4 h-4" /> Veículo</span>
                <span className="font-semibold heading">{trip.vehicle?.plate}</span>
              </div>
              <p className="text-[11px] subheading font-mono pt-2 border-t border-slate-100 dark:border-neutral-800">
                ID: {trip.id}
              </p>
            </div>
          ) : (
            <div className="flex items-start gap-2 text-sm bg-crimson-50 text-crimson-700 dark:bg-crimson-500/10 dark:text-crimson-400 px-3 py-2.5 rounded-lg">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              Sem viagem activa. Pede ao administrador para iniciar uma.
            </div>
          )}
        </div>

        {/* QR */}
        <form onSubmit={submitManual} className="card p-5 space-y-3">
          <h2 className="font-semibold heading text-sm flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-crimson-600 text-white text-xs font-bold flex items-center justify-center">2</span>
            Ler QR do passageiro
          </h2>

          <QrScanner onResult={handleScan} />

          <textarea
            placeholder="Ou cola o token do QR manualmente"
            value={qrToken}
            onChange={(e) => setQrToken(e.target.value)}
            rows={2}
            className="input font-mono text-xs resize-none"
            required
          />
          <button className="btn-primary w-full" disabled={!trip}>
            <ScanLine className="w-4 h-4" /> Validar QR
          </button>

          {err && (
            <div className="flex items-start gap-2 text-sm bg-crimson-50 text-crimson-700 dark:bg-crimson-500/10 dark:text-crimson-400 px-3 py-2.5 rounded-lg">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> {err}
            </div>
          )}
        </form>

        {/* Confirmação */}
        {lookup && (
          <div className="card p-5 space-y-4">
            <h2 className="font-semibold heading text-sm flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-crimson-600 text-white text-xs font-bold flex items-center justify-center">3</span>
              Confirmar pagamento
            </h2>
            <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-neutral-800 rounded-xl">
              <div className="w-10 h-10 rounded-full bg-crimson-100 dark:bg-crimson-500/10 text-crimson-700 dark:text-crimson-400 flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold heading">{lookup.passengerName}</p>
                <p className="text-xs subheading">Saldo: {formatKz(lookup.walletBalance)} {lookup.walletCurrency}</p>
              </div>
            </div>
            <button
              onClick={pay}
              disabled={loading || !trip}
              className="btn w-full bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'A processar...' : 'Confirmar pagamento'}
            </button>
          </div>
        )}

        {/* Comprovativo */}
        {receipt && (
          <div className="card p-5 bg-emerald-50 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/30">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 mb-3">
              <CheckCircle2 className="w-5 h-5" />
              <h2 className="font-semibold">Pagamento confirmado</h2>
            </div>
            <div className="space-y-1.5 text-sm text-slate-800 dark:text-neutral-200">
              <p>Valor: <strong>{formatKz(receipt.payment.amount)} {receipt.payment.currency}</strong></p>
              <p>Comprovativo: <span className="font-mono text-xs">{receipt.receipt.code}</span></p>
              <p>Novo saldo: {formatKz(receipt.wallet.balance)} {receipt.wallet.currency}</p>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
