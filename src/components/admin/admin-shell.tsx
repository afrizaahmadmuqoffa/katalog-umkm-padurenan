"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { useBodyClass } from "@/hooks/use-body-class";
import { useToast } from "@/components/providers/toast-provider";
import { signOutAdmin } from "@/lib/actions/auth";
import { joinClasses } from "@/lib/utils";

const NAV_BASE =
  "admin-nav-link flex min-h-[46px] items-center gap-[11px] rounded-[4px] border-[1.5px] px-3 text-[13.5px] font-extrabold no-underline transition-colors duration-150";

export function AdminShell({
  email,
  children,
}: {
  email: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { showToast } = useToast();
  const [pending, startTransition] = useTransition();
  const initial = email.slice(0, 1).toUpperCase() || "A";
  const isListActive = pathname === "/admin";

  useBodyClass("admin-mode");

  function logout() {
    startTransition(async () => {
      const result = await signOutAdmin();
      if (!result.ok) {
        showToast("Gagal keluar. Periksa koneksi lalu coba lagi.", "error");
        return;
      }
      showToast("Kamu sudah keluar dari ruang kelola.");
      router.replace("/admin/login");
      router.refresh();
    });
  }

  return (
    <div className="admin-shell grid min-h-screen grid-cols-[250px_minmax(0,1fr)]">
      <aside className="admin-sidebar sticky top-0 z-30 flex h-screen flex-col bg-ink px-4 pb-5 pt-6 text-paper shadow-[inset_-1px_0_0_rgba(240,200,106,0.18)]">
        <Link
          className="admin-brand flex items-center border-b-[1.5px] border-dashed border-[rgba(240,200,106,0.35)] px-2 pb-[22px] pt-1 no-underline"
          href="/admin"
          aria-label="Ruang kelola katalog desa"
        >
          <div>
            <strong className="block text-sm leading-[1.2] text-paper">Ruang Kelola</strong>
            <span className="mt-0.5 block text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#C7B094]">
              Desa Padurenan
            </span>
          </div>
        </Link>
        <nav className="admin-nav grid gap-[5px] py-5" aria-label="Navigasi admin">
          <Link
            href="/admin"
            className={joinClasses(
              NAV_BASE,
              isListActive
                ? "is-active border-accent bg-primary text-paper"
                : "border-transparent text-[#E5D5BF] hover:bg-[rgba(255,253,246,0.08)] hover:text-paper"
            )}
          >
            <Icon name="store" />
            Daftar usaha
          </Link>
        </nav>
        <div className="admin-sidebar-foot mt-auto border-t-[1.5px] border-dashed border-[rgba(240,200,106,0.35)] pt-4">
          <div className="admin-user flex items-center gap-2.5 px-2 pb-3 pt-2">
            <span
              className="admin-avatar grid size-[34px] shrink-0 place-items-center rounded-[3px] border-[1.5px] border-accent bg-primary text-[11px] font-black text-paper"
              aria-hidden="true"
            >
              {initial}
            </span>
            <div className="admin-user-copy min-w-0">
              <strong className="block overflow-hidden text-ellipsis whitespace-nowrap text-[11px] leading-[1.35] text-paper">
                {email}
              </strong>
              <span className="block text-[9.5px] font-extrabold uppercase tracking-[0.1em] text-[#BFA98C]">
                Admin desa
              </span>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-logout flex min-h-11 w-full items-center justify-center gap-2 rounded-[4px] border-[1.5px] border-[rgba(240,200,106,0.4)] bg-transparent text-[12.5px] font-extrabold text-[#E5D5BF] transition-colors duration-150 hover:border-error hover:bg-[rgba(184,74,50,0.25)] hover:text-paper disabled:cursor-wait disabled:opacity-70"
            onClick={logout}
            disabled={pending}
            aria-label="Keluar dari ruang kelola"
          >
            <Icon name="logout" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>
      <main
        id="main-content"
        className="admin-main min-w-0 px-9 pb-[66px] pt-[30px]"
        tabIndex={-1}
      >
        {children}
      </main>
    </div>
  );
}
