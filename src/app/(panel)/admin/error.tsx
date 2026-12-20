"use client";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

export default function AdminError({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="table-shell mt-6 overflow-hidden rounded-[5px] border-[1.5px] border-ink bg-paper shadow-card">
      <div className="admin-empty flex flex-col items-center px-6 py-[54px] text-center">
        <span className="mb-4 grid size-12 place-items-center rounded-[3px] border-[1.5px] border-error bg-error-soft text-error">
          <Icon name="alert" />
        </span>
        <h2 className="mb-1.5 mt-0 font-display text-[clamp(1.55rem,2.8vw,1.9rem)] font-semibold leading-[1.12] tracking-[-0.02em]">
          Ruang kelola gagal dimuat
        </h2>
        <p className="mb-[18px] mt-0 max-w-[42ch] text-[13px] text-ink-soft">
          Data admin belum bisa diambil dari server. Periksa koneksi lalu coba lagi.
        </p>
        <Button variant="primary" onClick={reset}>
          <Icon name="refresh" />
          Coba lagi
        </Button>
      </div>
    </div>
  );
}
