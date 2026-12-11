import { useEffect, useState } from 'react';
import { Download, X, Smartphone } from 'lucide-react';

export default function InstallPWA({ variant = 'floating' }: { variant?: 'floating' | 'inline' }) {
  const [deferred, setDeferred] = useState<any>(null);
  const [showInstructions, setShowInstructions] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // Já instalada?
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      setIsStandalone(true);
      return;
    }
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e);
    };
    window.addEventListener('beforeinstallprompt', handler as any);
    return () => window.removeEventListener('beforeinstallprompt', handler as any);
  }, []);

  const install = async () => {
    if (deferred) {
      deferred.prompt();
      const { outcome } = await deferred.userChoice;
      if (outcome === 'accepted') setHidden(true);
      setDeferred(null);
    } else {
      setShowInstructions(true);
    }
  };

  if (isStandalone || hidden) return null;

  const button = (
    <button
      onClick={install}
      className="inline-flex items-center justify-center gap-2 bg-crimson-600 hover:bg-crimson-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
    >
      <Download className="w-4 h-4" /> Instalar app
    </button>
  );

  return (
    <>
      {variant === 'inline' ? button : (
        <div className="fixed bottom-20 lg:bottom-6 right-4 z-40">
          <div className="bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl shadow-lg p-2 flex items-center gap-2">
            {button}
            <button
              onClick={() => setHidden(true)}
              className="text-slate-400 hover:text-slate-700 dark:hover:text-neutral-200 p-1"
              aria-label="Fechar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {showInstructions && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowInstructions(false)}>
          <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl max-w-md w-full p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-crimson-600" />
                <h3 className="font-semibold heading">Como instalar a app</h3>
              </div>
              <button onClick={() => setShowInstructions(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <p className="font-semibold heading mb-1">Chrome (Android/Desktop)</p>
                <ol className="list-decimal ml-5 space-y-1 subheading">
                  <li>Toca no menu <strong>⋮</strong> (canto superior direito)</li>
                  <li>Escolhe <strong>"Instalar app"</strong> ou <strong>"Adicionar ao ecrã inicial"</strong></li>
                  <li>Confirma — o ícone Candonga aparece no ecrã</li>
                </ol>
              </div>

              <div>
                <p className="font-semibold heading mb-1">Safari (iPhone)</p>
                <ol className="list-decimal ml-5 space-y-1 subheading">
                  <li>Toca no botão <strong>Partilhar</strong> (□↑)</li>
                  <li>Escolhe <strong>"Adicionar ao ecrã inicial"</strong></li>
                  <li>Confirma — o ícone aparece no ecrã inicial</li>
                </ol>
              </div>

              <div className="bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-400 text-xs p-3 rounded-lg">
                <strong>Nota:</strong> esta app funciona como PWA — abrirá em janela própria, sem barra do browser, como uma app nativa.
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
