"use client";

import type { ReactNode } from "react";
import { ToastProvider } from "./toast-provider";
import { DialogProvider } from "./dialog-provider";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <DialogProvider>{children}</DialogProvider>
    </ToastProvider>
  );
}
