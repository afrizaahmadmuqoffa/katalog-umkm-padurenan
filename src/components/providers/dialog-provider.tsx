"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { joinClasses } from "@/lib/utils";

interface DialogOptions {
  title: string;
  subtitle?: string;
  body?: ReactNode;
  tone?: "default" | "danger";
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
}

interface DialogContextValue {
  openDialog: (options: DialogOptions) => void;
}

const DialogContext = createContext<DialogContextValue | null>(null);

function DialogHost({
  options,
  onClose,
}: {
  options: DialogOptions;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const danger = options.tone === "danger";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    const focusTarget = dialog.querySelector<HTMLButtonElement>(
      danger ? "[data-dialog-cancel]" : "[data-dialog-confirm]"
    );
    focusTarget?.focus();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, [danger]);

  return (
    <dialog
      ref={dialogRef}
      className="m-auto"
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <div className="dialog-card animate-dialog-in w-[min(486px,calc(100vw-32px))] overflow-hidden rounded-[5px] border-2 border-ink bg-paper shadow-[0_30px_70px_rgba(20,12,8,0.32)]">
        <div className="dialog-head flex items-start gap-3 border-b-[1.5px] border-dashed border-border px-[22px] pb-4 pt-[18px]">
          <div
            className={joinClasses(
              "dialog-symbol grid size-10 shrink-0 place-items-center rounded-[3px] border-[1.5px]",
              danger
                ? "dialog-symbol--danger border-error bg-error-soft text-error"
                : "border-ink bg-warning-soft text-warning"
            )}
          >
            <Icon name={danger ? "trash" : "alert"} />
          </div>
          <div>
            <h2
              id="dialog-title"
              className="m-0 mb-[3px] font-display text-[clamp(1.45rem,2.4vw,1.7rem)] font-semibold leading-[1.12] tracking-[-0.02em]"
            >
              {options.title}
            </h2>
            <p className="m-0 text-xs text-ink-soft">{options.subtitle || ""}</p>
          </div>
        </div>
        <div className="dialog-body px-[22px] py-[18px] text-[13.5px] leading-[1.6] text-ink-soft [&_p]:mb-2.5 [&_p:last-child]:mb-0 [&_strong]:text-ink">
          {options.body}
        </div>
        <div className="dialog-foot flex justify-end gap-[9px] border-t-[1.5px] border-dashed border-border bg-cream px-[22px] pb-[18px] pt-3.5">
          <Button
            variant="secondary"
            data-dialog-cancel
            onClick={onClose}
            autoFocus={danger}
          >
            {options.cancelLabel || "Batal"}
          </Button>
          <Button
            variant={danger ? "danger" : "primary"}
            data-dialog-confirm
            autoFocus={!danger}
            onClick={() => {
              onClose();
              options.onConfirm?.();
            }}
          >
            {options.confirmLabel || "Lanjutkan"}
          </Button>
        </div>
      </div>
    </dialog>
  );
}

export function DialogProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<DialogOptions | null>(null);

  const openDialog = useCallback((next: DialogOptions) => setOptions(next), []);
  const closeDialog = useCallback(() => setOptions(null), []);
  const value = useMemo(() => ({ openDialog }), [openDialog]);

  return (
    <DialogContext.Provider value={value}>
      {children}
      {options && <DialogHost options={options} onClose={closeDialog} />}
    </DialogContext.Provider>
  );
}

export function useDialog() {
  const context = useContext(DialogContext);
  if (!context) throw new Error("useDialog must be used within DialogProvider");
  return context;
}
