"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { joinClasses } from "@/lib/utils";

type ToastType = "success" | "error";

interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

function ToastRow({ toast, onDone }: { toast: ToastItem; onDone: (id: number) => void }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setLeaving(true), 4200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => onDone(toast.id), 200);
    return () => window.clearTimeout(timer);
  }, [leaving, onDone, toast.id]);

  return (
    <div
      className={joinClasses(
        "toast pointer-events-auto flex items-start gap-2.5 rounded-[4px] border-[1.5px] bg-ink px-3.5 py-3 text-[13px] font-bold leading-[1.45] text-paper shadow-[0_18px_42px_rgba(20,12,8,0.28)]",
        toast.type === "error" ? "border-error" : "border-accent",
        leaving ? "animate-toast-out" : "animate-toast-in"
      )}
    >
      <span
        className={joinClasses(
          "toast-icon mt-px",
          toast.type === "error" ? "text-[#F09B87]" : "text-accent-soft"
        )}
      >
        <Icon name={toast.type === "error" ? "alert-circle" : "check-circle"} />
      </span>
      <span>{toast.message}</span>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const removeToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastType = "success") => {
    const id = nextId.current++;
    setToasts((current) => [...current, { id, message, type }]);
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="toast-region pointer-events-none fixed bottom-5 left-1/2 z-[120] grid w-[min(460px,calc(100vw-28px))] -translate-x-1/2 gap-2"
        role="status"
        aria-live="polite"
        aria-atomic="false"
      >
        {toasts.map((toast) => (
          <ToastRow key={toast.id} toast={toast} onDone={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");
  return context;
}
