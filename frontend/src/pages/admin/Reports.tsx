import { useEffect, useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import Layout from '../../components/Layout';
import { api } from '../../lib/api';
import { formatKz } from '../../lib/format';
import { downloadCsv } from '../../lib/csv';
import { useTheme } from '../../context/ThemeContext';
import { TrendingUp, CreditCard, Hash, ArrowUpRight, Download } from 'lucide-react';

const CRIMSON = '#e11d48';
const RED = '#dc2626';
const CORAL = '#f97316';
const WINE = '#7f1d1d';
const ROSE = '#fb7185';
const PIE_COLORS = [CRIMSON, RED, CORAL, WINE, ROSE];

type Range = 'today' | 'week' | 'month' | 'year';
const PRESETS: { key: Range; label: string }[] = [
  { key: 'today', label: 'Hoje' },
  { key: 'week', label: 'Semana' },
  { key: 'month', label: 'Mês' },
  { key: 'year', label: 'Ano' },
];

const DAY_LABELS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export default function AdminReports() {
  const [fin, setFin] = useState<any>(null);
  const [op, setOp] = useState<any>(null);
  const [area, setArea] = useState<any[]>([]);
  const [heat, setHeat] = useState<any[]>([]);
  const [tops, setTops] = useState<any[]>([]);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [range, setRange] = useState<Range>('month');
  const { theme } = useTheme();
  const dark = theme === 'dark';

  const load = async () => {
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    const [f, o, a, h, tc] = await Promise.all([
      api.get(`/admin/reports/financial?${params}`),
      api.get('/admin/reports/operational'),
      api.get(`/admin/reports/area?range=${range}`),
      api.get('/admin/reports/heatmap'),
      api.get('/admin/reports/top-collectors?limit=5'),
    ]);
    setFin(f.data);
    setOp(o.data);
    setArea(a.data);
    setHeat(h.data);
    setTops(tc.data);
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { load(); }, [range]);

  const exportCsv = () => {
    if (!fin) return;
    const stamp = new Date().toISOString().slice(0, 10);
    const rows: (string | number)[][] = [
      ['Candonga Pay — Relatório Financeiro'],
      ['Gerado em', new Date().toLocaleString('pt-PT')],
      ['Período', fin.period.from ?? 'início', fin.period.to ?? 'agora'],
      [],
      ['Resumo'],
      ['Receita total (AOA)', fin.totalRevenue],
      ['Pagamentos', fin.totalPayments],
      ['Ticket médio (AOA)', fin.averageTicket.toFixed(2)],
      ['Recargas (AOA)', fin.totalTopups],
      [],
      ['Detalhe por rota'],
      ['Rota', 'Viagens', 'Receita (AOA)', 'Média (AOA)'],
      ...fin.revenueByRoute.map((r: any) => [r.route, r.count, r.total, (r.total / r.count).toFixed(2)]),
    ];
    downloadCsv(`candonga-relatorio-${stamp}.csv`, rows);
  };

  const axisColor = dark ? '#a3a3a3' : '#64748b';
  const gridColor = dark ? '#2a0606' : '#e2e8f0';
  const tooltipStyle = {
    backgroundColor: dark ? '#171717' : '#ffffff',
    border: `1px solid ${dark ? '#450a0a' : '#e2e8f0'}`,
    borderRadius: 8,
    color: dark ? '#fafafa' : '#0f172a',
    fontSize: 12,
  };

  const heatMax = Math.max(1, ...heat.map((h) => h.count));
  const heatMap = new Map<string, any>();
  for (const h of heat) heatMap.set(`${h.dayOfWeek}-${h.hour}`, h);

  const heatColor = (count: number) => {
    if (count === 0) return dark ? 'bg-neutral-900' : 'bg-slate-100';
    const i = Math.min(1, count / heatMax);
    if (i > 0.75) return 'bg-crimson-600';
    if (i > 0.5) return 'bg-crimson-500';
    if (i > 0.25) return 'bg-crimson-400';
    return 'bg-crimson-300';
  };

  return (
    <Layout title="Relatórios">
      <div className="space-y-4">
        {/* Toolbar */}
        <div className="card p-3 sm:p-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-medium subheading mb-1 block">De</label>
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="input" />
            </div>
            <div>
              <label className="text-[11px] font-medium subheading mb-1 block">Até</label>
              <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="input" />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={load} className="btn-primary flex-1">Filtrar</button>
            <button onClick={exportCsv} className="btn-ghost flex-1">
              <Download className="w-4 h-4" /> CSV
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-neutral-800">
            <span className="text-[11px] subheading self-center mr-1">Período:</span>
            {PRESETS.map((p) => (
              <button
                key={p.key}
                onClick={() => setRange(p.key)}
                className={`text-xs px-3 py-2 rounded-lg font-medium transition ${
                  range === p.key
                    ? 'bg-crimson-600 text-white shadow-lift-crimson'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {fin && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
              <Stat icon={TrendingUp} label="Receita" value={formatKz(fin.totalRevenue)} unit="AOA" tone="crimson" />
              <Stat icon={Hash} label="Pagamentos" value={fin.totalPayments} tone="brand" />
              <Stat icon={CreditCard} label="Ticket médio" value={formatKz(fin.averageTicket)} unit="AOA" tone="coral" />
              <Stat icon={ArrowUpRight} label="Recargas" value={formatKz(fin.totalTopups)} unit="AOA" tone="wine" />
            </div>

            {/* Área empilhada */}
            <div className="card p-4 sm:p-5">
              <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <h2 className="font-semibold heading text-sm sm:text-base">Receita vs Recargas</h2>
                <div className="flex items-center gap-3 text-[11px] subheading">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CRIMSON }} /> Receita
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CORAL }} /> Recargas
                  </span>
                </div>
              </div>
              <div className="h-56 sm:h-72 -ml-3">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={area} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={CRIMSON} stopOpacity={0.85} />
                        <stop offset="100%" stopColor={CRIMSON} stopOpacity={0.08} />
                      </linearGradient>
                      <linearGradient id="gTopups" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={CORAL} stopOpacity={0.75} />
                        <stop offset="100%" stopColor={CORAL} stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="label" stroke={axisColor} fontSize={10} interval="preserveStartEnd" />
                    <YAxis stroke={axisColor} fontSize={10} width={40} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v: any) => `${formatKz(v)} AOA`} />
                    <Area type="monotone" dataKey="revenue" stackId="1" name="Receita" stroke={CRIMSON} strokeWidth={2} fill="url(#gRevenue)" />
                    <Area type="monotone" dataKey="topups" stackId="1" name="Recargas" stroke={CORAL} strokeWidth={2} fill="url(#gTopups)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Heatmap com scroll horizontal */}
            <div className="card p-4 sm:p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold heading text-sm sm:text-base">Pagamentos por hora</h2>
                <span className="text-[11px] subheading">pico: {heatMax}</span>
              </div>
              <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
                <div className="inline-block min-w-max">
                  <div className="flex">
                    <div className="w-8 sm:w-9 shrink-0" />
                    {Array.from({ length: 24 }).map((_, h) => (
                      <div key={h} className="w-6 text-[9px] text-center subheading shrink-0">
                        {h % 3 === 0 ? h : ''}
                      </div>
                    ))}
                  </div>
                  {DAY_LABELS.map((day, di) => (
                    <div key={day} className="flex items-center">
                      <div className="w-8 sm:w-9 text-[10px] subheading shrink-0">{day}</div>
                      {Array.from({ length: 24 }).map((_, h) => {
                        const v = heatMap.get(`${di}-${h}`);
                        return (
                          <div
                            key={h}
                            className={`w-6 h-6 m-[1px] rounded-sm shrink-0 transition hover:ring-2 hover:ring-crimson-400 ${heatColor(v?.count ?? 0)}`}
                            title={`${day} ${String(h).padStart(2, '0')}:00 — ${v?.count ?? 0} pagamentos · ${formatKz(v?.revenue ?? 0)} AOA`}
                          />
                        );
                      })}
                    </div>
                  ))}
                  <div className="flex items-center gap-1 mt-3 ml-8 sm:ml-9 text-[10px] subheading">
                    <span>menos</span>
                    <div className="w-4 h-4 rounded-sm bg-slate-100 dark:bg-neutral-900" />
                    <div className="w-4 h-4 rounded-sm bg-crimson-300" />
                    <div className="w-4 h-4 rounded-sm bg-crimson-400" />
                    <div className="w-4 h-4 rounded-sm bg-crimson-500" />
                    <div className="w-4 h-4 rounded-sm bg-crimson-600" />
                    <span>mais</span>
                  </div>
                </div>
              </div>
              <p className="text-[10px] subheading mt-2 sm:hidden">← desliza para ver mais →</p>
            </div>

            {/* Por rota + por estado */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
              <div className="card p-4 sm:p-5">
                <h2 className="font-semibold heading mb-3 text-sm sm:text-base">Receita por rota</h2>
                {fin.revenueByRoute.length === 0 ? (
                  <p className="text-sm subheading py-8 text-center">Sem dados.</p>
                ) : (
                  <div className="h-56 sm:h-64 -ml-3">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={fin.revenueByRoute}>
                        <defs>
                          <linearGradient id="barRed" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={CRIMSON} />
                            <stop offset="100%" stopColor={WINE} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                        <XAxis dataKey="route" stroke={axisColor} fontSize={10} interval="preserveStartEnd" />
                        <YAxis stroke={axisColor} fontSize={10} width={40} />
                        <Tooltip contentStyle={tooltipStyle} formatter={(v: any) => [`${formatKz(v)} AOA`, 'Receita']} cursor={{ fill: dark ? '#2a0606' : '#fef2f2' }} />
                        <Bar dataKey="total" fill="url(#barRed)" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="card p-4 sm:p-5">
                <h2 className="font-semibold heading mb-3 text-sm sm:text-base">Viagens por estado</h2>
                {!op || op.tripsByStatus.length === 0 ? (
                  <p className="text-sm subheading py-8 text-center">Sem dados.</p>
                ) : (
                  <div className="h-56 sm:h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={op.tripsByStatus} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={70} innerRadius={40} paddingAngle={3} labelLine={false}>
                          {op.tripsByStatus.map((_: any, i: number) => (
                            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={tooltipStyle} />
                        <Legend wrapperStyle={{ fontSize: 11, color: axisColor }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>

            {/* Top cobradores */}
            <div className="card p-4 sm:p-5">
              <h2 className="font-semibold heading mb-3 text-sm sm:text-base">Top 5 cobradores</h2>
              {tops.length === 0 ? (
                <p className="text-sm subheading py-6 text-center">Sem cobranças.</p>
              ) : (
                <div className="space-y-3">
                  {tops.map((c, i) => {
                    const pct = (c.revenue / (tops[0].revenue || 1)) * 100;
                    return (
                      <div key={c.name}>
                        <div className="flex justify-between text-xs sm:text-sm mb-1.5 gap-2">
                          <span className="font-medium heading truncate">
                            <span className="text-crimson-600 dark:text-crimson-400 font-bold mr-1.5">#{i + 1}</span>
                            {c.name}
                          </span>
                          <span className="subheading whitespace-nowrap">{formatKz(c.revenue)} · {c.count}</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 dark:bg-wine-900 overflow-hidden">
                          <div className="h-full rounded-full bg-gradient-to-r from-crimson-500 to-coral-500" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Detalhe por rota */}
            <div className="card p-4 sm:p-5">
              <h2 className="font-semibold heading mb-3 text-sm sm:text-base">Detalhe por rota</h2>
              <ul className="divide-y divide-slate-100 dark:divide-wine-800">
                {fin.revenueByRoute.map((r: any) => (
                  <li key={r.route} className="py-3 flex justify-between items-center gap-3">
                    <div className="min-w-0">
                      <p className="font-medium heading truncate">{r.route}</p>
                      <p className="text-[11px] subheading">{r.count} viagens · média {formatKz(r.total / r.count)} AOA</p>
                    </div>
                    <p className="font-semibold heading whitespace-nowrap">{formatKz(r.total)} AOA</p>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}

const toneMap: Record<string, string> = {
  crimson: 'bg-crimson-50 text-crimson-600 dark:bg-crimson-500/10 dark:text-crimson-400',
  brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400',
  coral: 'bg-coral-50 text-coral-600 dark:bg-coral-500/10 dark:text-coral-400',
  wine: 'bg-wine-500/10 text-wine-700 dark:bg-wine-800 dark:text-brand-300',
};

function Stat({ icon: Icon, label, value, unit, tone }: any) {
  return (
    <div className="card p-3 sm:p-4">
      <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg ${toneMap[tone]} flex items-center justify-center mb-1.5`}>
        <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
      </div>
      <p className="text-base sm:text-xl font-bold heading leading-tight">
        {value} {unit && <span className="text-[10px] sm:text-xs font-medium subheading">{unit}</span>}
      </p>
      <p className="text-[10px] sm:text-xs subheading mt-0.5 truncate">{label}</p>
    </div>
  );
}
