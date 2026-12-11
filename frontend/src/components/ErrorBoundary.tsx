import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

type Props = { children: ReactNode };
type State = { hasError: boolean; error: Error | null };

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary capturou:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-neutral-950 px-4">
          <div className="text-center max-w-md">
            <div className="w-20 h-20 rounded-2xl bg-crimson-50 dark:bg-crimson-500/10 text-crimson-600 dark:text-crimson-400 flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-10 h-10" />
            </div>
            <h1 className="text-2xl font-extrabold heading mb-2">Algo correu mal</h1>
            <p className="subheading mb-8">
              Ocorreu um erro inesperado. Tenta recarregar a página.
            </p>
            {this.state.error && (
              <pre className="text-xs text-left bg-slate-100 dark:bg-neutral-900 p-3 rounded-lg mb-6 overflow-auto max-h-32 text-crimson-700 dark:text-crimson-400">
                {this.state.error.message}
              </pre>
            )}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => window.location.reload()}
                className="btn-primary inline-flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" /> Recarregar
              </button>
              <button
                onClick={() => (window.location.href = '/')}
                className="btn-ghost inline-flex items-center justify-center gap-2"
              >
                <Home className="w-4 h-4" /> Início
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
