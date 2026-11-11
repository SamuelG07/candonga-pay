import { Link, Route, Routes } from 'react-router-dom';
import Layout from '../../components/Layout';
import AdminReports from './Reports';
import AdminUsers from './Users';
import AdminManage from './Manage';
import Settings from '../Settings';
import { BarChart3, Users, ArrowRight, SlidersHorizontal } from 'lucide-react';

function Dashboard() {
  return (
    <Layout title="Início">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link to="reports" className="card p-6 hover:shadow-md transition group">
          <div className="w-12 h-12 rounded-xl bg-crimson-50 dark:bg-crimson-500/10 text-crimson-600 dark:text-crimson-400 flex items-center justify-center mb-4">
            <BarChart3 className="w-6 h-6" />
          </div>
          <h2 className="font-semibold heading">Relatórios</h2>
          <p className="text-sm subheading mt-1 mb-4">Receita, timeline, heatmap</p>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-crimson-600 dark:text-crimson-400">
            Abrir <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition" />
          </span>
        </Link>

        <Link to="users" className="card p-6 hover:shadow-md transition group">
          <div className="w-12 h-12 rounded-xl bg-crimson-50 dark:bg-crimson-500/10 text-crimson-600 dark:text-crimson-400 flex items-center justify-center mb-4">
            <Users className="w-6 h-6" />
          </div>
          <h2 className="font-semibold heading">Utilizadores</h2>
          <p className="text-sm subheading mt-1 mb-4">Gerir contas e permissões</p>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-crimson-600 dark:text-crimson-400">
            Abrir <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition" />
          </span>
        </Link>

        <Link to="manage" className="card p-6 hover:shadow-md transition group">
          <div className="w-12 h-12 rounded-xl bg-crimson-50 dark:bg-crimson-500/10 text-crimson-600 dark:text-crimson-400 flex items-center justify-center mb-4">
            <SlidersHorizontal className="w-6 h-6" />
          </div>
          <h2 className="font-semibold heading">Gestão</h2>
          <p className="text-sm subheading mt-1 mb-4">Rotas, veículos, tarifas, viagens</p>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-crimson-600 dark:text-crimson-400">
            Abrir <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition" />
          </span>
        </Link>
      </div>
    </Layout>
  );
}

export default function AdminHome() {
  return (
    <Routes>
      <Route index element={<Dashboard />} />
      <Route path="reports" element={<AdminReports />} />
      <Route path="users" element={<AdminUsers />} />
      <Route path="manage" element={<AdminManage />} />
      <Route path="settings" element={<Settings />} />
    </Routes>
  );
}
