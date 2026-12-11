import { useEffect, useMemo, useState } from 'react';
import Layout from '../../components/Layout';
import { api } from '../../lib/api';
import { formatDate } from '../../lib/format';
import {
  Shield, Search, Filter, Loader2, Activity,
  UserX, UserCheck, Route, Truck, CreditCard, Receipt,
  KeyRound, Wallet, Play,
} from 'lucide-react';

const ACTION_META: Record<string, { label: string; icon: any; color: string }> = {
  USER_SUSPENDED:   { label: 'Utilizador suspenso',       icon: UserX,     color: 'crimson' },
  USER_ACTIVATED:   { label: 'Utilizador activado',       icon: UserCheck, color: 'emerald' },
  ROUTE_CREATED:    { label: 'Rota criada',               icon: Route,     color: 'brand' },
  ROUTE_UPDATED:    { label: 'Rota actualizada',          icon: Route,     color: 'brand' },
  VEHICLE_CREATED:  { label: 'Veículo criado',            icon: Truck,     color: 'brand' },
  VEHICLE_UPDATED:  { label: 'Veículo actualizado',       icon: Truck,     color: 'brand' },
  TARIFF_CREATED:   { label: 'Tarifa criada',             icon: CreditCard, color: 'coral' },
  TRIP_STARTED:     { label: 'Viagem iniciada',           icon: Play,      color: 'emerald' },
  TRIP_ENDED:       { label: 'Viagem terminada',          icon: Receipt,   color: 'emerald' },
  PASSWORD_RESET:   { label: 'Password redefinida',       icon: KeyRound,  color: 'amber' },
  PAYMENT_CONFIRMED:{ label: 'Pagamento confirmado',      icon: Receipt,   color: 'emerald' },
  TOPUP:            { label: 'Recarga efectuada',         icon: Wallet,    color: 'brand' },
};

const colorClasses: Record<string, string> = {
  crimson: 'bg-crimson-50 text-crimson-600 dark:bg-crimson-500/10 dark:text-crimson-400',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
  brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400',
  coral: 'bg-coral-50 text-coral-600 dark:bg-coral-500/10 dark:text-coral-400',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
};

export default function AdminAudit() {
  const [logs, setLogs] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [filterAction, setFilterAction] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterAction) params.append('action', filterAction);
      if (from) params.append('from', from);
      if (to) params.append('to', to);
      const [r1, r2] = await Promise.all([
        api.get(`/admin/audit?${params}`),
        api.get('/admin/audit/stats'),
      ]);
      setLogs(r1.data);
      setStats(r2.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filterAction, from, to]);

  const filtered = useMemo(() => {
    if (!q) return logs;
    const term = q.toLowerCase();
    return logs.filter(
      (l) =>
        l.actor?.name?.toLowerCase().includes(term) ||
        l.actor?.email?.toLowerCase().includes(term) ||
        l.entity?.toLowerCase().includes(term) ||
        JSON.stringify(l.metadata ?? {}).toLowerCase().includes(term),
    );
  }, [logs, q]);

  return (
    <Layout title="Auditoria">
      <div className="space-y-4">
        {/* Stats rápidas */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="card p-4">
              <div className="w-8 h-8 rounded-lg bg-crimson-50 dark:bg-crimson-500/10 text-crimson-600 dark:text-crimson-400 flex items-center justify-center mb-2">
                <Shield className="w-4 h-4" />
              </div>
              <p className="text-xl font-bold heading">{stats.total}</p>
              <p className="text-xs subheading">Eventos totais</p>
            </div>
            {(stats.byAction ?? []).slice(0, 3).map((a: any) => {
              const meta = ACTION_META[a.action];
              const Icon = meta?.icon ?? Activity;
              const color = meta?.color ?? 'brand';
              return (
                <div key={a.action} className="card p-4">
                  <div className={`w-8 h-8 rounded-lg ${colorClasses[color]} flex items-center justify-center mb-2`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <p className="text-xl font-bold heading">{a.count}</p>
                  <p className="text-xs subheading truncate">{meta?.label ?? a.action}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* Filtros */}
        <div className="card p-4 space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Pesquisar por actor, entidade ou metadata…"
              className="input pl-10"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className="text-[11px] font-medium subheading mb-1 block">Acção</label>
              <select
                value={filterAction}
                onChange={(e) => setFilterAction(e.target.value)}
                className="input"
              >
                <option value="">Todas</option>
                {Object.entries(ACTION_META).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-medium subheading mb-1 block">De</label>
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="input" />
            </div>
            <div>
              <label className="text-[11px] font-medium subheading mb-1 block">Até</label>
              <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="input" />
            </div>
          </div>
        </div>

        {/* Lista */}
        {loading ? (
          <div className="space-y-3">{[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-20" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="card p-10 text-center">
            <Shield className="w-10 h-10 text-slate-300 dark:text-neutral-700 mx-auto mb-3" />
            <p className="text-sm subheading">Sem eventos de auditoria.</p>
            <p className="text-xs subheading mt-1">As acções administrativas aparecem aqui automaticamente.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((log) => {
              const meta = ACTION_META[log.action];
              const Icon = meta?.icon ?? Activity;
              const color = meta?.color ?? 'brand';
              return (
                <div key={log.id} className="card p-3 flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-lg ${colorClasses[color]} flex items-center justify-center shrink-0`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold heading">
                          {meta?.label ?? log.action}
                        </p>
                        <p className="text-xs subheading">
                          {log.actor ? (
                            <>
                              <strong className="text-slate-700 dark:text-neutral-300">{log.actor.name}</strong>
                              {' · '}
                              <span>{log.actor.role}</span>
                            </>
                          ) : (
                            <span>sistema</span>
                          )}
                        </p>
                      </div>
                      <span className="text-[11px] subheading whitespace-nowrap shrink-0">
                        {formatDate(log.createdAt)}
                      </span>
                    </div>
                    {log.entity && (
                      <p className="text-[11px] subheading mt-0.5">
                        <span className="font-mono">{log.entity}</span>
                        {log.entityId && <span className="opacity-60"> · {log.entityId.slice(0, 8)}…</span>}
                      </p>
                    )}
                    {log.metadata && Object.keys(log.metadata).length > 0 && (
                      <pre className="mt-1.5 text-[10px] bg-slate-50 dark:bg-neutral-800 rounded px-2 py-1 overflow-auto max-h-20">
                        {JSON.stringify(log.metadata, null, 0)}
                      </pre>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
