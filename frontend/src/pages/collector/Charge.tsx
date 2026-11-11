import { FormEvent, useState } from 'react';
import Layout from '../../components/Layout';
import { api } from '../../lib/api';
import { formatKz } from '../../lib/format';
import { CheckCircle2, AlertCircle, Loader2, ScanLine, User } from 'lucide-react';
import QrScanner from '../../components/QrScanner';

export default function CollectorCharge() {
  const [tripId, setTripId] = useState('');
  const [qrToken, setQrToken] = useState('');
  const [lookup, setLookup] = useState<any>(null);
  const [receipt, setReceipt] = useState<any>(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const resolveQr = async (e?: FormEvent) => {
    e?.preventDefault();
    setErr(''); setLookup(null); setReceipt(null);
    try {
      const { data } = await api.post('/qr/resolve', { qrToken });
      setLookup(data);
    } catch (e: any) {
      setErr(e.response?.data?.message ?? 'QR inválido');
    }
  };

  const handleScan = (token: string) => {
    setQrToken(token);
    setErr(''); setLookup(null); setReceipt(null);
    api.post('/qr/resolve', { qrToken: token })
      .then((r) => setLookup(r.data))
      .catch((e) => setErr(e.response?.data?.message ?? 'QR inválido'));
  };

  const pay = async () => {
    setErr(''); setLoading(true);
    try {
      const idempotencyKey = `pay-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const { data } = await api.post('/payments', { qrToken, tripId, idempotencyKey });
      setReceipt(data); setLookup(null); setQrToken('');
    } catch (e: any) {
      setErr(e.response?.data?.message ?? 'Falha no pagamento');
    } finally { setLoading(false); }
  };

  return (
    <Layout title="Cobrar">
      <div className="space-y-4 max-w-xl">
        <form onSubmit={resolveQr} className="card p-5 space-y-3">
          <h2 className="font-semibold heading flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-crimson-600 text-white text-xs font-bold flex items-center justify-center">1</span>
            Identificar viagem
          </h2>
          <input
            placeholder="Trip ID" value={tripId}
            onChange={(e) => setTripId(e.target.value)}
            className="input font-mono text-xs" required
          />

          <h2 className="font-semibold heading flex items-center gap-2 pt-2">
            <span className="w-6 h-6 rounded-full bg-crimson-600 text-white text-xs font-bold flex items-center justify-center">2</span>
            Ler QR do passageiro
          </h2>

          <QrScanner onResult={handleScan} />

          <textarea
            placeholder="Ou cola o token manualmente" value={qrToken}
            onChange={(e) => setQrToken(e.target.value)}
            rows={2} className="input font-mono text-xs resize-none" required
          />
          <button className="btn-primary w-full">
            <ScanLine className="w-4 h-4" /> Validar QR
          </button>
          {err && (
            <div className="flex items-start gap-2 text-sm bg-brand-50 text-crimson-700 dark:bg-crimson-500/10 dark:text-crimson-400 px-3 py-2.5 rounded-lg border border-crimson-100 dark:border-crimson-900">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> {err}
            </div>
          )}
        </form>

        {lookup && (
          <div className="card p-5 space-y-4">
            <h2 className="font-semibold heading flex items-center gap-2">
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
            <button onClick={pay} disabled={loading || !tripId} className="btn w-full bg-emerald-600 hover:bg-emerald-700 text-white">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'A processar...' : 'Confirmar pagamento'}
            </button>
          </div>
        )}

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
