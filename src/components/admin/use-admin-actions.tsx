"use client";

import { useRouter } from "next/navigation";
import type { Business } from "@/types";
import { useDialog } from "@/components/providers/dialog-provider";
import { useToast } from "@/components/providers/toast-provider";
import { deleteBusiness, setBusinessStatus } from "@/lib/actions/business";
import { missingFields } from "@/lib/utils";

export function useAdminActions() {
  const router = useRouter();
  const { openDialog } = useDialog();
  const { showToast } = useToast();

  function publishMissingDialog(
    name: string,
    missing: string[],
    onConfirm: () => void
  ) {
    openDialog({
      title: "Beberapa field masih kosong",
      subtitle: "Publikasi tetap bisa dilanjutkan.",
      confirmLabel: "Tetap publikasikan",
      body: (
        <>
          <p>
            Lapak <strong>{name}</strong> akan tampil di katalog publik. Field yang kosong
            tidak akan ditampilkan ke pembeli.
          </p>
          <ul className="dialog-list my-2 mb-3 flex list-none flex-wrap gap-1.5 p-0">
            {missing.map((item) => (
              <li
                key={item}
                className="inline-flex min-h-[25px] items-center gap-1 rounded-[2px] border-[1.5px] border-warning bg-warning-soft px-2 text-[10.5px] font-black uppercase tracking-[0.04em] text-[#6B4D14]"
              >
                {item}
              </li>
            ))}
          </ul>
          <p>Kamu bisa melengkapinya nanti lewat halaman edit.</p>
        </>
      ),
      onConfirm,
    });
  }

  function quickPublish(business: Business) {
    const missing = missingFields(business);
    const commit = () => {
      void (async () => {
        const result = await setBusinessStatus(business.id, "published");
        if (result.ok) {
          showToast(`${business.name} berhasil dipublikasikan.`);
          router.refresh();
        } else {
          showToast(result.error, "error");
        }
      })();
    };
    if (missing.length) publishMissingDialog(business.name, missing, commit);
    else commit();
  }

  function deleteBusinessFlow(business: Business, onDeleted?: () => void) {
    openDialog({
      title: "Hapus usaha permanen?",
      subtitle: "Tindakan ini tidak bisa dibatalkan.",
      tone: "danger",
      confirmLabel: "Hapus permanen",
      body: (
        <p>
          Data <strong>{business.name}</strong> beserta fotonya akan dihapus. Data yang
          sudah dihapus tidak bisa dikembalikan.
        </p>
      ),
      onConfirm: () => {
        void (async () => {
          const result = await deleteBusiness(business.id);
          if (result.ok) {
            showToast(`${business.name} dihapus dari daftar.`);
            onDeleted?.();
            router.refresh();
          } else {
            showToast(result.error, "error");
          }
        })();
      },
    });
  }

  function confirmUnpublish(business: Business, onConfirmed?: () => void) {
    openDialog({
      title: "Tarik usaha ke draft?",
      subtitle: "Data tidak akan tampil di katalog publik.",
      confirmLabel: "Tarik ke draft",
      body: (
        <p>
          <strong>{business.name}</strong> akan berhenti tampil di katalog sampai
          dipublikasikan lagi. Perubahan yang belum disimpan tidak ikut tersimpan.
        </p>
      ),
      onConfirm: () => {
        void (async () => {
          const result = await setBusinessStatus(business.id, "draft");
          if (result.ok) {
            showToast(`${business.name} ditarik ke Draft.`);
            onConfirmed?.();
            router.refresh();
          } else {
            showToast(result.error, "error");
          }
        })();
      },
    });
  }

  return { publishMissingDialog, quickPublish, deleteBusinessFlow, confirmUnpublish };
}
