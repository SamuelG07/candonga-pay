import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useTheme } from '../context/ThemeContext';
import { formatKz } from '../lib/format';
import { TrendingUp, Receipt } from 'lucide-react';

type Trip = {
  startedAt: string | null;
  total: number;
  paymentCount: number;
};

const DAYS_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export default function CollectorChart({ trips }: { trips: Trip[] }) {
  const { theme } = useTheme();
  const dark = theme === 'dark';

  const data = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() - (6 - i));
      return {
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
        label: i === 6 ? 'Hoje' : DAYS_PT[d.getDay()],
        date: d,
        total: 0,
        paymentCount: 0,
        tripCount: 0,
      };
    });

    for (const t of trips) {
      if (!t.startedAt) continue;
      const td = new Date(t.startedAt);
      td.setHours(0, 0, 0, 0);
      const key = `${td.getFullYear()}-${String(td.getMonth() + 1).padStart(2, '0')}-${String(td.getDate()).padStart(2, '0')}`;
      const day = days.find((d) => d.key === key);
      if (day) {
        day.total += t.total;
        day.paymentCount += t.paymentCount;
        day.tripCount += 1;
      }
    }

    return days;
  }, [trips]);

  const totalWeek = data.reduce((s, d) => s + d.total, 0);
  const maxTotal = Math.max(...data.map((d) => d.total), 1);
  const hasData = totalWeek > 0;

  const axisColor = dark ? '#a3a3a3' : '#64748b';
  const gridColor = dark ? '#2a0606' : '#e2e8f0';
  const tooltipStyle = {
    backgroundColor: dark ? '#171717' : '#ffffff',
    border: `1px solid ${dark ? '#450a0a' : '#e2e8f0'}`,
    borderRadius: 8,
    color: dark ? '#fafafa' : '#0f172a',
    fontSize: 12,
  };

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-crimson-50 dark:bg-crimson-500/10 text-crimson-600 dark:text-crimson-400 flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-semibold heading text-sm">Últimos 7 dias</h2>
            <p className="text-[10px] subheading">Cobranças da semana</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-extrabold text-crimson-600 dark:text-crimson-400">
            {formatKz(totalWeek)}
          </p>
          <p className="text-[10px] subheading">AOA</p>
        </div>
      </div>

      <div className="h-40 -ml-3 relative">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="barCollector" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e11d48" />
                <stop offset="100%" stopColor="#f97316" />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis dataKey="label" stroke={axisColor} fontSize={10} />
            <YAxis stroke={axisColor} fontSize={10} width={35} />
            <Tooltip
              contentStyle={tooltipStyle}
              cursor={{ fill: dark ? '#2a0606' : '#fef2f2' }}
              formatter={(v: any, _n: any, props: any) => [
                `${formatKz(v)} AOA · ${props.payload.paymentCount} pag.`,
                'Cobrado',
              ]}
            />
            <Bar dataKey="total" fill="url(#barCollector)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>

        {!hasData && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/70 dark:bg-neutral-900/70 backdrop-blur-sm rounded-lg">
            <Receipt className="w-7 h-7 text-slate-300 dark:text-neutral-700 mb-1.5" />
            <p className="text-xs font-semibold heading">Sem cobranças esta semana</p>
            <p className="text-[10px] subheading">Termina uma viagem para ver dados</p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] subheading mt-2 pt-2 border-t border-slate-100 dark:border-neutral-800">
        <span>
          <strong className="heading">{data.reduce((s, d) => s + d.paymentCount, 0)}</strong> pagamentos
        </span>
        <span>
          <strong className="heading">{data.reduce((s, d) => s + d.tripCount, 0)}</strong> viagens
        </span>
        <span>
          <strong className="heading">{maxTotal > 0 && hasData ? formatKz(maxTotal) : '0'}</strong> melhor dia
        </span>
      </div>
    </div>
  );
}
