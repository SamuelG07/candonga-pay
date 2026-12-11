import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { formatDate } from '../lib/format';
import { Bell, Check } from 'lucide-react';

type Notification = {
  id: string;
  type: string;
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
};

export default function NotificationsBell({ base }: { base: string }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  const load = async () => {
    try {
      const [list, count] = await Promise.all([
        api.get('/notifications/me?limit=6'),
        api.get('/notifications/unread-count'),
      ]);
      setItems(list.data);
      setUnread(count.data.count);
    } catch {}
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const markAll = async () => {
    await api.patch('/notifications/read-all');
    await load();
  };

  const markOne = async (id: string) => {
    await api.patch(`/notifications/${id}/read`);
    await load();
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="w-10 h-10 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-brand-50 hover:text-crimson-600 dark:text-neutral-400 dark:hover:bg-wine-800 dark:hover:text-crimson-400 transition relative"
        aria-label="Notificações"
      >
        <Bell className="w-[18px] h-[18px]" />
        {unread > 0 && (
          <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-crimson-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-wine-950">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <>
          {/* Overlay para mobile */}
          <div
            className="sm:hidden fixed inset-0 bg-black/30 z-30"
            onClick={() => setOpen(false)}
          />
          <div className="
            fixed sm:absolute
            inset-x-3 sm:inset-x-auto
            top-16 sm:top-auto
            sm:right-0 sm:mt-2
            sm:w-96
            card shadow-xl z-40 overflow-hidden
          ">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-wine-800">
              <h3 className="font-semibold heading text-sm">Notificações</h3>
              {unread > 0 && (
                <button onClick={markAll} className="text-xs font-medium text-crimson-600 dark:text-crimson-400 flex items-center gap-1">
                  <Check className="w-3 h-3" /> Marcar todas
                </button>
              )}
            </div>

            <div className="max-h-[60vh] sm:max-h-[400px] overflow-y-auto">
              {items.length === 0 ? (
                <p className="text-sm subheading text-center py-8">Sem notificações.</p>
              ) : (
                items.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => !n.readAt && markOne(n.id)}
                    className={`w-full text-left px-4 py-3 border-b border-slate-100 dark:border-wine-800 last:border-0 transition ${
                      !n.readAt ? 'bg-crimson-50/40 dark:bg-crimson-500/5' : ''
                    } hover:bg-slate-50 dark:hover:bg-wine-900`}
                  >
                    <div className="flex items-start gap-2">
                      {!n.readAt && <span className="w-1.5 h-1.5 rounded-full bg-crimson-600 mt-1.5 shrink-0" />}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium heading">{n.title}</p>
                        <p className="text-xs subheading mt-0.5">{n.body}</p>
                        <p className="text-[10px] subheading mt-1">{formatDate(n.createdAt)}</p>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>

            <Link
              to={`${base}/notifications`}
              onClick={() => setOpen(false)}
              className="block text-center text-xs font-medium text-crimson-600 dark:text-crimson-400 py-3 border-t border-slate-100 dark:border-wine-800 hover:bg-slate-50 dark:hover:bg-wine-900"
            >
              Ver todas
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
