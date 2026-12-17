import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useCart();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 left-5 z-50 space-y-2 max-w-sm">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-center gap-3 px-4 py-3 rounded border shadow-xl text-xs ${
            toast.type === 'error'
              ? 'bg-red-950/95 border-red-400/50 text-red-100'
              : toast.type === 'info'
                ? 'bg-[#0A1710]/95 border-[#C99A42]/40 text-[#F3EBDD]'
                : 'bg-[#10251A]/95 border-[#C99A42] text-[#F3EBDD]'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-red-300 shrink-0" />
          ) : toast.type === 'info' ? (
            <Info className="w-4 h-4 text-[#E8C77E] shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#E8C77E] shrink-0" />
          )}
          <span className="flex-1">{toast.text}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="text-[#BDB8AA] hover:text-[#F3EBDD]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
