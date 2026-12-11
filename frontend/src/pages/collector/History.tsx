import { useEffect, useMemo, useState } from 'react';
import Layout from '../../components/Layout';
import { api } from '../../lib/api';
import { formatKz, formatDate } from '../../lib/format';
import Calendar, { toKey } from '../../components/Calendar';
import {
  Bus, Calendar as CalendarIcon, Clock, Receipt, TrendingUp, Wallet,
  CheckCircle2, X, Filter,
} from 'lucide-react';

export default function CollectorHistory() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'today' | 'week' | 'all' | 'custom'>('all');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);

  useEffect(() => {
    api
      .get('/trips/me/history')
      .then((r) => setItems(r.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  // Dias (YYYY-MM-DD) que têm viagens — usados para os pontos no calendário
  const markedDates = useMemo(() => {
    const s = new Set<string>();
    items.forEach((t) => {
      if (t.startedAt) s.add(toKey(new Date(t.startedAt)));
    });
    return s;
  }, [items]);

  const filtered = useMemo(() => {
    if (period === 'custom' && selectedDate) {
      const key = toKey(selectedDate);
      return items.filter((t) => t.startedAt && toKey(new Date(t.startedAt)) === key);
    }
    if (period === 'all') return items;
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(startOfDay);
    startOfWeek.setDate(startOfWeek.getDate() - 6);
    const from = period === 'today' ? startOfDay : startOfWeek;
    return items.filter((t) => t.startedAt && new Date(t.startedAt) >= from);
  }, [items, period, selectedDate]);

  const stats = useMemo(() => {
    const total = filtered.reduce((s, t) => s + t.total, 0);
    const paymentCount = filtered.reduce((s, t) => s + t.paymentCount, 0);
    const minutes = filtered.reduce((s, t) => s + (t.durationMin ?? 0), 0);
    return { total, paymentCount, minutes, tripCount: filtered.length };
  }, [filtered]);

  const handleDateSelect = (d: Date | null) => {
    setSelectedDate(d);
    if (d) {
      setPeriod('custom');
      setShowCalendar(false);
    } else {
      setPeriod('all');
    }
  };

  const periodLabel = () => {
    if (period === 'custom' && selectedDate) {
      return selectedDate.toLocaleDateString('pt-PT', { day: '2-digit', month: 'long', year: 'numeric' });
    }
    if (period === 'today') return 'Hoje';
    if (period === 'week') return 'Últimos 7 dias';
    return 'Todo o histórico';
  };

  return (
    <Layout title="Histórico">
      <div className="space-y-4">
        {/* Filtros */}
        <div className="card p-3 space-y-2">
          <div className="flex flex-wrap gap-1.5 items-center">
            {([
              { k: 'today', label: 'Hoje' },
              { k: 'week', label: 'Semana' },
              { k: 'all', label: 'Tudo' },
            ] as const).map((p) => (
              <button
                key={p.k}
                onClick={() => { setPeriod(p.k); setSelectedDate(null); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  period === p.k
                    ? 'bg-crimson-600 text-white shadow-lift-crimson'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700'
                }`}
              >
                {p.label}
              </button>
            ))}

            <button
              onClick={() => setShowCalendar(!showCalendar)}
              className={`ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                period === 'custom'
                  ? 'bg-crimson-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              {period === 'custom' && selectedDate
                ? selectedDate.toLocaleDateString('pt-PT', { day: '2-digit', month: 'short' })
                : 'Escolher dia'}
            </button>

            {period === 'custom' && (
              <button
                onClick={() => { setPeriod('all'); setSelectedDate(null); }}
                className="text-xs subheading hover:text-crimson-600 flex items-center gap-1 px-2"
              >
                <X className="w-3 h-3" /> limpar
              </button>
            )}
          </div>

          {showCalendar && (
            <div className="pt-2">
              <Calendar
                value={selectedDate}
                onChange={handleDateSelect}
                markedDates={markedDates}
                maxDate={new Date()}
              />
            </div>
          )}
        </div>

        {/* Resumo */}
        <div className="relative overflow-hidden rounded-2xl grad-hero p-5 text-white shadow-lift">
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
          <div className="relative">
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs opacity-80 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5" /> Total cobrado · {periodLabel()}
              </p>
              <Filter className="w-3.5 h-3.5 opacity-60" />
            </div>
            <p className="text-3xl font-extrabold tracking-tight">
              {formatKz(stats.total)} <span className="text-base font-medium opacity-80">AOA</span>
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-xs opacity-90">
              <span className="inline-flex items-center gap-1">
                <Bus className="w-3.5 h-3.5" /> {stats.tripCount} {stats.tripCount === 1 ? 'viagem' : 'viagens'}
              </span>
              <span className="inline-flex items-center gap-1">
                <Receipt className="w-3.5 h-3.5" /> {stats.paymentCount} pagamentos
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {Math.floor(stats.minutes / 60)}h {stats.minutes % 60}m
              </span>
            </div>
          </div>
        </div>

        {/* Lista */}
        {loading ? (
          <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="skeleton h-24" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="card p-10 text-center">
            <Wallet className="w-10 h-10 text-slate-300 dark:text-neutral-700 mx-auto mb-3" />
            <p className="text-sm subheading">Sem viagens no período.</p>
            <p className="text-xs subheading mt-1">
              {period === 'custom' ? 'Escolhe outro dia no calendário.' : 'Termina uma viagem activa para a ver aqui.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((t) => (
              <div key={t.id} className="card p-4">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="min-w-0">
                    <p className="font-semibold heading truncate">{t.route}</p>
                    <p className="text-[11px] subheading font-mono">{t.vehicle}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-crimson-600 dark:text-crimson-400">
                      {formatKz(t.total)} <span className="text-xs">AOA</span>
                    </p>
                    <span className={t.status === 'COMPLETED' ? 'badge-success' : 'badge-neutral'}>
                      {t.status === 'COMPLETED' ? (
                        <><CheckCircle2 className="w-3 h-3" /> terminada</>
                      ) : ('cancelada')}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs subheading pt-2 border-t border-slate-100 dark:border-neutral-800">
                  <span className="inline-flex items-center gap-1">
                    <CalendarIcon className="w-3.5 h-3.5" />
                    {t.startedAt ? formatDate(t.startedAt) : '—'}
                  </span>
                  {t.durationMin != null && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {t.durationMin} min
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Receipt className="w-3.5 h-3.5" />
                    {t.paymentCount} {t.paymentCount === 1 ? 'pagamento' : 'pagamentos'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
