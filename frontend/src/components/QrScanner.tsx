import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { Camera, X } from 'lucide-react';

type Props = {
  onResult: (token: string) => void;
};

export default function QrScanner({ onResult }: Props) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const containerId = 'qr-camera-container';

  useEffect(() => {
    if (!open) return;

    const start = async () => {
      setError('');
      try {
        const scanner = new Html5Qrcode(containerId, {
          formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
          verbose: false,
        });
        scannerRef.current = scanner;

        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decoded) => {
            onResult(decoded);
            stop();
            setOpen(false);
          },
          () => {},
        );
      } catch (e: any) {
        setError('Não foi possível aceder à câmara. Verifica as permissões do navegador.');
        console.error(e);
      }
    };

    const stop = async () => {
      try {
        if (scannerRef.current) {
          await scannerRef.current.stop();
          await scannerRef.current.clear();
          scannerRef.current = null;
        }
      } catch {}
    };

    start();
    return () => { stop(); };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn-ghost text-sm"
      >
        <Camera className="w-4 h-4" /> Ler com câmara
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-neutral-900 rounded-2xl overflow-hidden w-full max-w-sm shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-neutral-800">
              <h3 className="font-semibold heading">Ler QR Code</h3>
              <button onClick={() => setOpen(false)} className="text-slate-500 hover:text-slate-800 dark:hover:text-neutral-200">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div id={containerId} className="w-full aspect-square bg-black" />
            {error && (
              <p className="text-sm text-crimson-600 dark:text-crimson-400 px-4 py-3">{error}</p>
            )}
            <div className="px-4 py-3 text-xs subheading">
              Aponta a câmara ao QR Code do passageiro.
            </div>
          </div>
        </div>
      )}
    </>
  );
}
