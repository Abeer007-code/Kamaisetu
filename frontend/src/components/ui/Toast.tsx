import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";

type ToastTone = "success" | "warning" | "error" | "info";

interface ToastItem {
  id: string;
  message: string;
  tone: ToastTone;
  count: number;
}

interface ToastContextValue {
  showToast: (message: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

const toneMap: Record<ToastTone, { style: string; icon: typeof Info }> = {
  success: { style: "border-[#20C997] bg-white text-[#14213D] dark:bg-slate-900 dark:text-white", icon: CheckCircle2 },
  warning: { style: "border-[#F4A261] bg-white text-[#14213D] dark:bg-slate-900 dark:text-white", icon: AlertTriangle },
  error: { style: "border-[#E63946] bg-white text-[#E63946] dark:bg-slate-900", icon: XCircle },
  info: { style: "border-[#14213D] bg-white text-[#14213D] dark:bg-slate-900 dark:text-white", icon: Info },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: string) => {
    const t = timersRef.current.get(id);
    if (t) {
      clearTimeout(t);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastTone = "info") => {
      const normalized = message.trim();
      if (!normalized) return;

      setToasts((prev) => {
        // Merge identical errors/toasts
        const identical = prev.find(
          (item) => item.message === normalized && item.tone === tone
        );
        if (identical) {
          const existingTimer = timersRef.current.get(identical.id);
          if (existingTimer) clearTimeout(existingTimer);
          const nextTimer = setTimeout(() => dismiss(identical.id), 4500);
          timersRef.current.set(identical.id, nextTimer);
          return prev.map((item) =>
            item.id === identical.id ? { ...item, count: item.count + 1 } : item
          );
        }

        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const timer = setTimeout(() => dismiss(id), 4500);
        timersRef.current.set(id, timer);

        // Show only ONE error pop-up at a time
        if (tone === "error") {
          for (const item of prev) {
            if (item.tone === "error") {
              const oldTimer = timersRef.current.get(item.id);
              if (oldTimer) {
                clearTimeout(oldTimer);
                timersRef.current.delete(item.id);
              }
            }
          }
          return [
            ...prev.filter((item) => item.tone !== "error"),
            { id, message: normalized, tone, count: 1 },
          ];
        }

        return [...prev, { id, message: normalized, tone, count: 1 }];
      });
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="pointer-events-none fixed bottom-20 right-4 z-50 flex w-full max-w-xs flex-col gap-2 md:bottom-6">
        <AnimatePresence>
          {toasts.map((toast) => {
            const { style, icon: Icon } = toneMap[toast.tone];
            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.2 }}
                className={`pointer-events-auto flex items-center justify-between gap-2 rounded-xl border-l-4 px-3.5 py-2.5 text-sm font-medium shadow-lg ${style}`}
              >
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{toast.message}</span>
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(toast.id)}
                  className="rounded p-1 opacity-70 hover:opacity-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}
