import { useState } from 'react';
import Layout from '../../components/Layout';
import { api } from '../../lib/api';
import QrScanner from '../../components/QrScanner';
import { formatKz } from '../../lib/format';
import { CheckCircle2, Loader2, AlertCircle, ScanLine } from 'lucide-react';

export default function ScanPay() {
  const [qrToken, setQrToken] = useState('');
  const [lookup, setLookup] = useState<any>(null);
  const [receipt, setReceipt] = useState<any>(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const resolve = async (token?: string) => {
    const t = token ?? qrToken;
    setErr(''); setLookup(null); setReceipt(null);
    try {
      const { data } = await api.post('/qr/resolve', { qrToken: t });
      setLookup(data);
    } catch (e: any) { setErr(e.response?.data?.message ?? 'QR inválido'); }
  };

  const handleScan = (token: string) => { setQrToken(token); resolve(token); };

  const pay = async () => {
    setErr(''); setLoading(true);
    try {
      const idempotencyKey = `pay-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const { data } = await api.post('/payments', { qrToken, idempotencyKey });
      setReceipt(data); setLookup(null); setQrToken('');
    } catch (e: any) { setErr(e.response?.data?.message ?? 'Falha no pagamento'); }
    finally { setLoading(false); }
  };

  return (
    <Layout title="Pagar viagem">
      <div className="max-w-md mx-auto space-y-4">
        <div className="card p-5 space-y-3">
          <h2 className="font-semibold heading text-sm flex items-center gap-2">
            <ScanLine className="w-4 h-4" /> Ler QR do cobrador
          </h2>
          <QrScanner onResult={handleScan} />
          <textarea value={qrToken} onChange={(e) => setQrToken(e.target.value)} placeholder="Ou cola o token do QR" rows={2} className="input font-mono text-xs resize-none" />
          <button onClick={() => resolve()} className="btn-primary w-full">Validar QR</button>
          {err && (
            <div className="flex items-start gap-2 text-sm bg-crimson-50 text-crimson-700 dark:bg-crimson-500/10 dark:text-crimson-400 px-3 py-2.5 rounded-lg">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" /> {err}
            </div>
          )}
        </div>

        {lookup && (
          <div className="card p-5 space-y-3">
            <h2 className="font-semibold heading text-sm">Confirmar pagamento</h2>
            <p className="text-sm">Cobrador: <strong>{lookup.collectorName}</strong></p>
            <p className="text-sm">Rota: <strong>{lookup.routeName}</strong> · Veículo: <strong>{lookup.vehiclePlate}</strong></p>
            <p className="text-sm">Valor: <strong>{formatKz(lookup.amount)} {lookup.currency}</strong></p>
            <p className="text-sm">Saldo actual: <strong>{formatKz(lookup.passengerBalance)} {lookup.currency}</strong></p>
            <button onClick={pay} disabled={loading} className="btn-primary w-full">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'A processar...' : 'Confirmar pagamento'}
            </button>
          </div>
        )}

        {receipt && (
          <div className="card p-5 bg-emerald-50 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/30">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 mb-3">
              <CheckCircle2 className="w-5 h-5" /><h2 className="font-semibold">Pagamento confirmado</h2>
            </div>
            <p className="text-sm">Valor: <strong>{formatKz(receipt.payment.amount)} {receipt.payment.currency}</strong></p>
            <p className="text-sm">Comprovativo: <span className="font-mono text-xs">{receipt.receipt.code}</span></p>
            <p className="text-sm">Novo saldo: {formatKz(receipt.walletPassenger.balance)} {receipt.walletPassenger.currency}</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
