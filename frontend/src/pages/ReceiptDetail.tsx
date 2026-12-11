import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { api } from '../lib/api';
import { formatKz, formatDate } from '../lib/format';
import { ArrowLeft, Printer, CheckCircle2, ShieldCheck } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function ReceiptDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const [p, setP] = useState<any>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.get(`/payments/${id}/receipt`)
      .then((r) => setP(r.data))
      .catch((e) => setErr(e.response?.data?.message ?? 'Sem acesso'));
  }, [id]);

  if (err) {
    return (
      <Layout title="Comprovativo">
        <div className="card p-6 text-center">
          <p className="text-crimson-600 dark:text-crimson-400">{err}</p>
          <button onClick={() => nav(-1)} className="btn-ghost mt-4">
            <ArrowLeft className="w-4 h-4" /> Voltar
          </button>
        </div>
      </Layout>
    );
  }

  if (!p) return <Layout title="Comprovativo"><div className="skeleton h-64" /></Layout>;

  return (
    <Layout title="Comprovativo">
      <div className="max-w-lg mx-auto space-y-3">
        <button onClick={() => nav(-1)} className="btn-ghost text-sm">
          <ArrowLeft className="w-4 h-4" /> Voltar
        </button>

        <div className="card p-4 sm:p-6" id="receipt-card">
          <div className="text-center pb-3 sm:pb-4 border-b border-dashed border-slate-200 dark:border-wine-800">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-crimson-600 to-coral-500 text-white flex items-center justify-center font-extrabold mx-auto mb-2 sm:mb-3">
              C
            </div>
            <h1 className="text-base sm:text-lg font-bold heading">Candonga Pay</h1>
            <p className="text-xs subheading">Comprovativo de pagamento</p>
          </div>

          <div className="py-4 sm:py-5 flex flex-col items-center gap-1.5">
            <CheckCircle2 className="w-9 h-9 sm:w-10 sm:h-10 text-emerald-500" />
            <p className="text-2xl sm:text-3xl font-bold heading">{formatKz(p.amount)} AOA</p>
            <span className="badge-success">{p.status}</span>
          </div>

          <div className="bg-white p-3 rounded-xl flex justify-center mb-3">
            <QRCodeSVG value={`candonga://receipt/${p.receipt?.code ?? p.id}`} size={120} level="M" />
          </div>

          <dl className="space-y-1.5 text-xs sm:text-sm">
            <Row label="Código" value={<span className="font-mono text-[11px]">{p.receipt?.code}</span>} />
            <Row label="Data" value={formatDate(p.confirmedAt ?? p.createdAt)} />
            <Row label="Passageiro" value={p.passenger?.user?.name} />
            <Row label="Cobrador" value={p.collector?.user?.name} />
            <Row label="Rota" value={p.trip?.route?.name} />
            <Row label="Veículo" value={p.trip?.vehicle?.plate} />
            <Row label="Tarifa" value={`${formatKz(p.tariff?.amount)} AOA`} />
          </dl>

          <div className="mt-4 pt-3 border-t border-dashed border-slate-200 dark:border-wine-800">
            <div className="flex items-start gap-2 text-[10px] subheading">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p>Hash de integridade:</p>
                <p className="font-mono break-all text-[9px]">{p.receipt?.payloadHash}</p>
              </div>
            </div>
          </div>
        </div>

        <button onClick={() => window.print()} className="btn-primary w-full print:hidden">
          <Printer className="w-4 h-4" /> Imprimir
        </button>
      </div>
    </Layout>
  );
}

function Row({ label, value }: { label: string; value: any }) {
  return (
    <div className="flex justify-between gap-3 py-1 border-b border-slate-100 dark:border-wine-900 last:border-0">
      <dt className="subheading shrink-0">{label}</dt>
      <dd className="font-medium heading text-right truncate">{value ?? '—'}</dd>
    </div>
  );
}
