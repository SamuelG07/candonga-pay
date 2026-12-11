import { Link, Route, Routes } from 'react-router-dom';
import Layout from '../../components/Layout';
import AdminReports from './Reports';
import AdminUsers from './Users';
import AdminAudit from './Audit';
import AdminManage from './Manage';
import AdminPayments from './Payments';
import AdminMap from './Map';
import Settings from '../Settings';
import Notifications from '../Notifications';
import ReceiptDetail from '../ReceiptDetail';
import { BarChart3, Users, ArrowRight, SlidersHorizontal, Receipt, MapPin } from 'lucide-react';

function Dashboard() {
  const cards = [
    { to: 'reports', icon: BarChart3, title: 'Relatórios', sub: 'Receita, timeline, heatmap' },
    { to: 'map', icon: MapPin, title: 'Mapa operacional', sub: 'Veículos em circulação' },
    { to: 'payments', icon: Receipt, title: 'Pagamentos', sub: 'Lista filtrada e comprovativos' },
    { to: 'users', icon: Users, title: 'Utilizadores', sub: 'Gerir contas e permissões' },
    { to: 'manage', icon: SlidersHorizontal, title: 'Gestão', sub: 'Rotas, veículos, tarifas, viagens' },
  ];
  return (
    <Layout title="Início">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {cards.map((c) => (
          <Link key={c.to} to={c.to} className="card p-6 hover:shadow-md transition group">
            <div className="w-12 h-12 rounded-xl bg-crimson-50 dark:bg-crimson-500/10 text-crimson-600 dark:text-crimson-400 flex items-center justify-center mb-4">
              <c.icon className="w-6 h-6" />
            </div>
            <h2 className="font-semibold heading">{c.title}</h2>
            <p className="text-sm subheading mt-1 mb-4">{c.sub}</p>
            <span className="inline-flex items-center gap-1 text-sm font-medium text-crimson-600 dark:text-crimson-400">
              Abrir <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition" />
            </span>
          </Link>
        ))}
      </div>
    </Layout>
  );
}

export default function AdminHome() {
  return (
    <Routes>
      <Route index element={<Dashboard />} />
      <Route path="reports" element={<AdminReports />} />
      <Route path="map" element={<AdminMap />} />
      <Route path="payments" element={<AdminPayments />} />
      <Route path="payments/:id" element={<ReceiptDetail />} />
      <Route path="users" element={<AdminUsers />} />
      <Route path="audit" element={<AdminAudit />} />
      <Route path="manage" element={<AdminManage />} />
      <Route path="notifications" element={<Notifications />} />
      <Route path="settings" element={<Settings />} />
    </Routes>
  );
}
