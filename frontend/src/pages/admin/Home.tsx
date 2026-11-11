import { useEffect, useState } from 'react';
import Layout from '../../components/Layout';
import { api } from '../../lib/api';

export default function AdminHome() {
  const [report, setReport] = useState<any>(null);

  useEffect(() => {
    api.get('/admin/reports/operational').then((r) => setReport(r.data));
  }, []);

  return (
    <Layout title="Administrador">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Utilizadores', value: report?.users },
          { label: 'Passageiros', value: report?.passengers },
          { label: 'Cobradores', value: report?.collectors },
          { label: 'Pagamentos', value: report?.payments },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-white p-4 rounded-xl shadow-sm border text-center"
          >
            <p className="text-3xl font-bold text-candonga-600">
              {item.value ?? '—'}
            </p>
            <p className="text-xs text-gray-500 mt-1">{item.label}</p>
          </div>
        ))}
      </div>
    </Layout>
  );
}
