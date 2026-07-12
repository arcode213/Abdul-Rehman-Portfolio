import { CheckCircle, XCircle, Info, X } from 'lucide-react';
import { useToastStore } from '../store/toast';

const ICONS = {
  success: <CheckCircle className="w-4 h-4 text-emerald-400" />,
  error: <XCircle className="w-4 h-4 text-red-400" />,
  info: <Info className="w-4 h-4 text-violet-400" />,
};

const BORDERS = {
  success: 'border-emerald-500/30',
  error: 'border-red-500/30',
  info: 'border-violet-500/30',
};

export function Toaster() {
  const { toasts, dismiss } = useToastStore();

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 w-80">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-start gap-3 p-4 rounded-xl bg-zinc-900 border ${BORDERS[t.kind]} shadow-xl animate-in`}
        >
          <div className="mt-0.5">{ICONS[t.kind]}</div>
          <p className="text-sm text-zinc-200 flex-1">{t.message}</p>
          <button onClick={() => dismiss(t.id)} className="text-zinc-500 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
