import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type Props = {
  value?: Date | null;
  onChange: (d: Date | null) => void;
  /** Dias (YYYY-MM-DD) com actividade — recebem um ponto vermelho */
  markedDates?: Set<string>;
  /** Só permite datas até hoje */
  maxDate?: Date;
  className?: string;
};

const WEEKDAYS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

const toKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export default function Calendar({
  value,
  onChange,
  markedDates = new Set(),
  maxDate,
  className = '',
}: Props) {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const [viewDate, setViewDate] = useState<Date>(() => {
    const base = value ?? today;
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const { days, leading } = useMemo(() => {
    const first = new Date(year, month, 1);
    const jsDay = first.getDay(); // 0=Dom, 6=Sáb
    // Queremos começar na segunda-feira: offset = (jsDay + 6) % 7
    const leading = (jsDay + 6) % 7;
    const lastDate = new Date(year, month + 1, 0).getDate();
    const arr: Date[] = [];
    for (let i = 1; i <= lastDate; i++) {
      arr.push(new Date(year, month, i));
    }
    return { days: arr, leading };
  }, [year, month]);

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  const isFuture = (d: Date) => maxDate && d.getTime() > maxDate.getTime();

  return (
    <div className={`card p-4 select-none ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={prevMonth}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:text-neutral-400 dark:hover:bg-neutral-800 transition"
          aria-label="Mês anterior"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="text-center">
          <p className="text-sm font-bold heading leading-tight">{MONTHS[month]}</p>
          <p className="text-[11px] subheading">{year}</p>
        </div>
        <button
          onClick={nextMonth}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:text-neutral-400 dark:hover:bg-neutral-800 transition"
          aria-label="Próximo mês"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Weekday header */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEKDAYS.map((d, i) => (
          <div
            key={i}
            className="text-[10px] font-semibold subheading text-center py-1 uppercase tracking-wide"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1">
        {/* espaços vazios do início do mês */}
        {Array.from({ length: leading }).map((_, i) => (
          <div key={`e${i}`} />
        ))}

        {days.map((d) => {
          const key = toKey(d);
          const isToday = sameDay(d, today);
          const isSelected = value ? sameDay(d, value) : false;
          const isMarked = markedDates.has(key);
          const future = isFuture(d);

          return (
            <button
              key={key}
              onClick={() => !future && onChange(isSelected ? null : d)}
              disabled={future}
              className={`
                relative aspect-square rounded-lg flex items-center justify-center
                text-sm font-medium transition-all
                ${isSelected
                  ? 'bg-crimson-600 text-white shadow-lift-crimson'
                  : future
                    ? 'text-slate-300 dark:text-neutral-700 cursor-not-allowed'
                    : 'text-slate-700 dark:text-neutral-300 hover:bg-crimson-50 dark:hover:bg-crimson-500/10'}
                ${isToday && !isSelected ? 'ring-2 ring-crimson-400 dark:ring-crimson-600' : ''}
              `}
            >
              {d.getDate()}
              {isMarked && (
                <span
                  className={`
                    absolute bottom-1 left-1/2 -translate-x-1/2
                    w-1 h-1 rounded-full
                    ${isSelected ? 'bg-white' : 'bg-crimson-600 dark:bg-crimson-400'}
                  `}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-neutral-800">
        <button
          onClick={() => {
            setViewDate(new Date(today.getFullYear(), today.getMonth(), 1));
            onChange(today);
          }}
          className="text-xs font-medium text-crimson-600 dark:text-crimson-400 hover:underline"
        >
          Hoje
        </button>
        {value && (
          <button
            onClick={() => onChange(null)}
            className="text-xs font-medium subheading hover:text-crimson-600 dark:hover:text-crimson-400"
          >
            Limpar
          </button>
        )}
      </div>

      {/* Legenda */}
      <div className="flex items-center justify-center gap-3 mt-2 text-[10px] subheading">
        <span className="inline-flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-crimson-600" /> com viagens
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded ring-2 ring-crimson-400" /> hoje
        </span>
      </div>
    </div>
  );
}

export { toKey };
