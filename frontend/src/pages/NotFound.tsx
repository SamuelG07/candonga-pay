import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NotFound() {
  const { user } = useAuth();
  const home = user ? `/${user.role.toLowerCase()}` : '/';

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-neutral-950 px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-crimson-600 to-coral-500 text-white flex items-center justify-center font-extrabold text-3xl mx-auto mb-6 shadow-lift-crimson">
          404
        </div>
        <h1 className="text-3xl font-extrabold heading mb-2">Página não encontrada</h1>
        <p className="subheading mb-8">
          A página que procuras não existe ou foi movida.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to={home} className="btn-primary inline-flex items-center justify-center gap-2">
            <Home className="w-4 h-4" /> Ir para o início
          </Link>
          <button
            onClick={() => window.history.back()}
            className="btn-ghost inline-flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar
          </button>
        </div>
      </div>
    </div>
  );
}
