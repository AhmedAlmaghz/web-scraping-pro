import { CheckCircle2, XCircle, Info, X } from "lucide-react";
import type { ToastMsg } from "../types";

export default function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: ToastMsg[];
  onDismiss: (id: number) => void;
}) {
  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-[100] flex w-full max-w-sm -translate-x-1/2 flex-col gap-2 px-4">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-start gap-2 rounded-xl border px-4 py-3 shadow-lg backdrop-blur-sm animate-[fadeIn_0.2s_ease-out] ${
            t.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : t.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-800"
              : "border-indigo-200 bg-indigo-50 text-indigo-800"
          }`}
        >
          {t.type === "success" && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />}
          {t.type === "error" && <XCircle className="mt-0.5 h-4 w-4 shrink-0" />}
          {t.type === "info" && <Info className="mt-0.5 h-4 w-4 shrink-0" />}
          <p className="flex-1 text-sm leading-6">{t.text}</p>
          <button onClick={() => onDismiss(t.id)} className="text-current/60 hover:text-current">
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
