"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { DragEvent, FormEvent } from "react";
import type { Business, BusinessSlug, BusinessStatus, Category } from "@/types";
import { BusinessPhoto } from "@/components/public/business-photo";
import { Button, buttonClasses } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import {
  codeClasses,
  errorClasses,
  fieldClasses,
  hintClasses,
  inputClasses,
  labelClasses,
  textareaClasses,
} from "@/components/ui/forms";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useToast } from "@/components/providers/toast-provider";
import { saveBusiness } from "@/lib/actions/business";
import { compressPhoto, validatePhotoFile } from "@/lib/photo";
import { businessFormSchema } from "@/lib/validation/business";
import { isValidMapsUrl, joinClasses, missingFields, normalizePhone, uniqueSlug } from "@/lib/utils";
import { useAdminActions } from "./use-admin-actions";

const CHECK_TILE =
  "check-tile group relative flex min-h-16 cursor-pointer items-start gap-2.5 rounded-[3px] border-[1.5px] border-border bg-cream px-3 py-[11px] transition-[border-color,background-color] duration-150 hover:border-ink-soft";
const CHECK_BOX =
  "check-box mt-px grid size-5 shrink-0 place-items-center rounded-[2px] border-[1.5px] border-ink-soft bg-paper text-paper";
const PREVIEW_IMAGE = "h-[72px] w-24 shrink-0 rounded-[2px] border-[1.5px] border-ink bg-paper object-cover";
const PREVIEW_FRAME = "upload-preview-art relative h-[72px] w-24 shrink-0 overflow-hidden rounded-[2px] border-[1.5px] border-ink bg-paper";

export function BusinessForm({
  id,
  business,
  slugs,
}: {
  id: string | null;
  business: Business | null;
  slugs: BusinessSlug[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const { publishMissingDialog, deleteBusinessFlow, confirmUnpublish } = useAdminActions();
  const existing = business;

  const [name, setName] = useState(existing?.name ?? "");
  const [categories, setCategories] = useState<Category[]>(existing?.categories ?? []);
  const [description, setDescription] = useState(existing?.description ?? "");
  const [address, setAddress] = useState(existing?.address ?? "");
  const [phone, setPhone] = useState(existing?.phone ?? "");
  const [maps, setMaps] = useState(existing?.maps_url ?? "");
  const [photoPath, setPhotoPath] = useState(existing?.photo_path ?? "");
  const [photoName, setPhotoName] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showProgress, setShowProgress] = useState(false);
  const [dragging, setDragging] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const mapsRef = useRef<HTMLInputElement>(null);
  const progressTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const title = existing ? "Edit usaha" : "Tambah usaha";
  useDocumentTitle(
    id && !existing
      ? "Data tidak ditemukan — Ruang Kelola Padurenan"
      : `${title} — Ruang Kelola Padurenan`
  );

  const slugPreview = useMemo(() => {
    if (!name.trim() && existing) return existing.slug;
    if (!name.trim()) return "nama-usaha";
    return uniqueSlug(name, slugs, existing?.id ?? null);
  }, [name, slugs, existing]);

  const phonePreview = useMemo(() => {
    if (!phone.trim()) return null;
    return normalizePhone(phone);
  }, [phone]);

  const done = {
    name: Boolean(name.trim()),
    categories: categories.length > 0,
    description: Boolean(description.trim()),
    address: Boolean(address.trim()),
    phone: Boolean(phone.trim() ? normalizePhone(phone) : null),
    maps_url: isValidMapsUrl(maps),
    photo: Boolean(photoFile || photoPath),
  };
  const doneCount = Object.values(done).filter(Boolean).length;

  const photoStatus = photoName
    ? photoName
    : photoPath
      ? "Foto tersimpan"
      : "Belum ada foto";

  function clearError(field: string) {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function toggleCategory(category: Category) {
    setCategories((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category]
    );
  }

  function validate() {
    const parsed = businessFormSchema.safeParse({
      name,
      categories,
      description,
      address,
      phone,
      maps_url: maps,
      photo_path: photoPath,
    });
    if (parsed.success) return {};
    const next: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] || "form");
      if (!next[field]) next[field] = issue.message;
    }
    return next;
  }

  function showErrors(next: Record<string, string>) {
    setErrors(next);
    const first = ["name", "phone", "maps_url"].find((field) => next[field]);
    if (!first) return;
    const node =
      first === "name" ? nameRef.current : first === "phone" ? phoneRef.current : mapsRef.current;
    node?.focus();
    node?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function uploadPhoto(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file, file.name);
    const response = await fetch("/api/upload", { method: "POST", body: formData });
    const result = (await response.json().catch(() => null)) as
      | { path?: string; error?: string }
      | null;
    if (!response.ok || !result?.path) {
      throw new Error(result?.error || "Foto gagal diunggah.");
    }
    return result.path;
  }

  async function cleanupUploadedPhoto(path: string) {
    try {
      await fetch("/api/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path }),
      });
    } catch {
      // The upload is orphaned if cleanup fails; the save error still reaches the admin.
    }
  }

  async function commit(status: BusinessStatus) {
    setSaving(true);
    let uploadedPath = "";

    try {
      if (photoFile) {
        setShowProgress(true);
        setProgress(0.9);
        uploadedPath = await uploadPhoto(photoFile);
        setProgress(1);
      }

      const result = await saveBusiness({
        id: existing?.id ?? id,
        status,
        name,
        categories,
        description,
        address,
        phone,
        maps_url: maps,
        photo_path: uploadedPath || photoPath,
      });

      if (!result.ok) {
        if (uploadedPath) await cleanupUploadedPhoto(uploadedPath);
        if (result.fieldErrors) {
          const next: Record<string, string> = {};
          Object.entries(result.fieldErrors).forEach(([field, messages]) => {
            if (messages?.[0]) next[field] = messages[0];
          });
          showErrors(next);
        }
        showToast(result.error, "error");
        setSaving(false);
        return;
      }

      setPhotoPath(uploadedPath || photoPath);
      showToast(
        status === "published"
          ? `${name.trim()} dipublikasikan ke katalog.`
          : `${name.trim()} disimpan sebagai Draft.`
      );
      router.push("/admin");
      router.refresh();
    } catch (error) {
      if (uploadedPath) await cleanupUploadedPhoto(uploadedPath);
      const message =
        error instanceof Error ? error.message : "Data usaha gagal disimpan. Coba lagi.";
      setErrors((current) => ({ ...current, photo: message }));
      showToast(message, "error");
      setSaving(false);
    } finally {
      if (progressTimer.current) window.clearTimeout(progressTimer.current);
      progressTimer.current = window.setTimeout(() => {
        setShowProgress(false);
        setProgress(0);
      }, 500);
    }
  }

  function save(status: BusinessStatus) {
    if (uploading || saving) {
      showToast("Data masih diproses. Tunggu sebentar lalu simpan lagi.", "error");
      return;
    }
    const validation = validate();
    if (Object.keys(validation).length) {
      showErrors(validation);
      return;
    }
    setErrors({});
    const missing = missingFields({
      categories,
      description,
      address,
      whatsapp_number: phone.trim() ? "pending" : "",
      phone,
      maps_url: maps,
      photo_path: photoFile ? "pending" : photoPath,
    });
    const needsWarning =
      status === "published" &&
      missing.length > 0 &&
      (!existing || existing.status !== "published");
    if (needsWarning) {
      publishMissingDialog(name, missing, () => {
        void commit(status);
      });
      return;
    }
    void commit(status);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save("published");
  }

  async function handlePhoto(file: File) {
    clearError("photo");
    const validation = validatePhotoFile(file);
    if (validation) {
      setErrors((current) => ({ ...current, photo: validation }));
      return;
    }
    setUploading(true);
    setShowProgress(true);
    setProgress(0.28);
    try {
      const compressed = await compressPhoto(file);
      setProgress(0.76);
      setPhotoFile(compressed);
      setPhotoPreview(URL.createObjectURL(compressed));
      setPhotoName(file.name);
      setProgress(1);
      showToast("Foto siap disimpan.");
    } catch (error) {
      setErrors((current) => ({
        ...current,
        photo:
          error instanceof Error && error.message === "too-big"
            ? "Setelah dikecilkan, foto masih terlalu besar. Gunakan file lain."
            : "Foto gagal dibaca. Coba file JPG atau PNG lain.",
      }));
    } finally {
      setUploading(false);
      if (progressTimer.current) window.clearTimeout(progressTimer.current);
      progressTimer.current = window.setTimeout(() => {
        setShowProgress(false);
        setProgress(0);
      }, 500);
    }
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) void handlePhoto(file);
  }

  if (id && !existing) {
    return (
      <>
        <div className="admin-breadcrumb mb-3 flex items-center gap-[7px] text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink-soft">
          <Link href="/admin" className="text-ink-soft no-underline hover:text-primary hover:underline">
            Daftar usaha
          </Link>
          <Icon name="chevron-right" size="12" />
          <span>Data tidak ditemukan</span>
        </div>
        <div className="table-shell mt-6 overflow-hidden rounded-[5px] border-[1.5px] border-ink bg-paper shadow-card">
          <div className="admin-empty flex flex-col items-center px-6 py-[54px] text-center">
            <span
              className="mb-4 grid size-12 place-items-center rounded-[4px] border-[1.5px] border-ink bg-surface text-primary"
              aria-hidden="true"
            >
              <Icon name="search" />
            </span>
            <h3 className="mb-1.5 mt-0 font-display text-[clamp(1.55rem,2.8vw,1.9rem)] font-semibold leading-[1.12] tracking-[-0.02em]">
              Data usaha tidak ditemukan
            </h3>
            <p className="mb-[18px] mt-0 max-w-[40ch] text-[13px] text-ink-soft">
              Data mungkin sudah dihapus. Kembali ke daftar untuk memilih usaha lain.
            </p>
            <Link className={buttonClasses("primary")} href="/admin">
              <Icon name="arrow-left" />
              Kembali ke daftar
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="admin-breadcrumb mb-3 flex items-center gap-[7px] text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink-soft">
        <Link href="/admin" className="text-ink-soft no-underline hover:text-primary hover:underline">
          Daftar usaha
        </Link>
        <Icon name="chevron-right" size="12" />
        <span>{title}</span>
      </div>
      <div className="admin-title-row relative flex items-end justify-between gap-5 border-b-[1.5px] border-ink pb-5">
        <div>
          <h1 className="admin-title m-0 font-display text-[clamp(2rem,3.6vw,2.65rem)] font-semibold leading-[1.05] tracking-[-0.022em]">
            {title}
          </h1>
          <p className="admin-subtitle mb-0 mt-[5px] text-[13px] text-ink-soft">
            {existing
              ? `Perbarui data ${existing.name} lalu simpan.`
              : "Isi nama usaha dulu. Field lain boleh dilengkapi sambil berjalan."}
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <Link className={buttonClasses("secondary", { size: "sm" })} href="/admin">
          <Icon name="arrow-left" size="16" />
          Kembali
        </Link>
        {existing && (
          <Button
            variant="danger"
            size="sm"
            disabled={saving}
            onClick={() =>
              deleteBusinessFlow(existing, () => router.push("/admin"))
            }
          >
            <Icon name="trash" size="16" />
            Hapus usaha
          </Button>
        )}
      </div>

      <div className="form-layout mt-4 grid grid-cols-[minmax(0,1fr)_320px] items-start gap-6">
        <form className="form-card overflow-hidden rounded-[5px] border-[1.5px] border-ink bg-paper shadow-card" id="business-form" noValidate onSubmit={handleSubmit}>
          {Object.keys(errors).length > 0 && (
            <div className="form-alert form-alert--error flex items-start gap-2 rounded-[3px] border-[1.5px] border-error bg-error-soft px-3 py-2.5 text-[12.5px] font-bold leading-[1.45] text-[#7C2C1D]" role="alert">
              <Icon name="alert" size="16" className="mt-px text-error" />
              <span>Periksa kembali field yang ditandai.</span>
            </div>
          )}

          <section className="form-section border-b-[1.5px] border-dashed border-border px-6 py-[22px]" aria-labelledby="section-identity">
            <div className="form-section-head mb-1 flex items-center gap-[9px]">
              <Icon name="store" className="text-primary" />
              <h2 id="section-identity" className="m-0 text-[15px] font-black">
                Identitas lapak
              </h2>
            </div>
            <p className="form-section-desc mb-[18px] mt-0 text-[12.5px] leading-[1.5] text-ink-soft">
              Nama usaha wajib diisi. Kategori menentukan lapak muncul saat pembeli memfilter.
            </p>

            <div className={fieldClasses}>
              <label className={labelClasses} htmlFor="business-name">
                Nama usaha <span className="req ml-0.5 text-error" aria-hidden="true">*</span>
              </label>
              <input
                ref={nameRef}
                className={inputClasses}
                id="business-name"
                name="name"
                type="text"
                maxLength={80}
                value={name}
                required
                autoComplete="organization"
                aria-describedby="name-hint name-error"
                aria-invalid={Boolean(errors.name)}
                onChange={(event) => {
                  setName(event.target.value);
                  clearError("name");
                }}
              />
              <p className={hintClasses} id="name-hint">
                Dipakai untuk membuat alamat halaman usaha.
              </p>
              {errors.name && (
                <p className={errorClasses} id="name-error">
                  <Icon name="alert" size="16" className="mt-px" />
                  <span>{errors.name}</span>
                </p>
              )}
              <div className="slug-preview mt-1.5 flex items-center gap-1.5 overflow-hidden rounded-[2px] border border-dashed border-border bg-surface px-2.5 py-1.5 text-[11px] text-ink-soft">
                <span>Slug</span>
                <code className="overflow-hidden text-ellipsis whitespace-nowrap font-body font-extrabold text-primary">
                  {slugPreview}
                </code>
              </div>
            </div>

            <fieldset className="field m-0 mb-[17px] min-w-0 border-0 p-0" aria-describedby="category-hint">
              <legend className={`${labelClasses} p-0`}>Kategori</legend>
              <div className="check-grid grid grid-cols-2 gap-2.5">
                {(
                  [
                    ["bordir", "Bordir", "Sulam, monogram, dan hiasan kain."],
                    ["konveksi", "Konveksi", "Jahit pakaian, seragam, dan pesanan kain."],
                  ] as const
                ).map(([value, label, copy]) => (
                  <label key={value} className={CHECK_TILE}>
                    <input
                      className="absolute size-px opacity-0"
                      type="checkbox"
                      name="categories"
                      value={value}
                      checked={categories.includes(value)}
                      onChange={() => toggleCategory(value)}
                    />
                    <span className={CHECK_BOX}>
                      <Icon name="check" size="13" strokeWidth={2.6} />
                    </span>
                    <span className="check-copy">
                      <strong className="block text-[13px] font-black leading-[1.25]">{label}</strong>
                      <span className="mt-0.5 block text-[11px] leading-[1.4] text-ink-soft">{copy}</span>
                    </span>
                  </label>
                ))}
              </div>
              <p className={hintClasses} id="category-hint">
                Draft boleh kosong. Pilih minimal satu agar data siap tampil.
              </p>
            </fieldset>
          </section>

          <section className="form-section border-b-[1.5px] border-dashed border-border px-6 py-[22px]" aria-labelledby="section-story">
            <div className="form-section-head mb-1 flex items-center gap-[9px]">
              <Icon name="edit" className="text-primary" />
              <h2 id="section-story" className="m-0 text-[15px] font-black">
                Cerita lapak
              </h2>
            </div>
            <p className="form-section-desc mb-[18px] mt-0 text-[12.5px] leading-[1.5] text-ink-soft">
              Tulis singkat dan konkret. Field kosong tidak akan tampil di halaman publik.
            </p>

            <div className={fieldClasses}>
              <label className={labelClasses} htmlFor="business-description">
                Deskripsi singkat
              </label>
              <textarea
                className={textareaClasses}
                id="business-description"
                name="description"
                maxLength={320}
                placeholder="Contoh: Sulam bunga dan monogram nama untuk mukena, seragam, dan kain souvenir."
                aria-describedby="description-hint"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
              <p className={hintClasses} id="description-hint">
                Maksimal 320 karakter.{" "}
                <span className="char-count tabular-nums">{description.length}/320</span>
              </p>
            </div>

            <div className={fieldClasses}>
              <label className={labelClasses} htmlFor="business-address">
                Alamat
              </label>
              <div className="input-wrap relative">
                <Icon
                  name="map-pin"
                  size="16"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft"
                />
                <input
                  className={`${inputClasses} pl-10`}
                  id="business-address"
                  name="address"
                  type="text"
                  maxLength={160}
                  value={address}
                  placeholder="Dusun, RT/RW, Desa Padurenan"
                  autoComplete="street-address"
                  onChange={(event) => setAddress(event.target.value)}
                />
              </div>
              <p className={hintClasses}>Alamat ringkas yang aman ditampilkan ke pembeli.</p>
            </div>
          </section>

          <section className="form-section border-b-[1.5px] border-dashed border-border px-6 py-[22px]" aria-labelledby="section-contact">
            <div className="form-section-head mb-1 flex items-center gap-[9px]">
              <Icon name="phone" className="text-primary" />
              <h2 id="section-contact" className="m-0 text-[15px] font-black">
                Kontak dan lokasi
              </h2>
            </div>
            <p className="form-section-desc mb-[18px] mt-0 text-[12.5px] leading-[1.5] text-ink-soft">
              Keduanya opsional. Nomor dinormalkan; tautan Maps harus dari Google Maps.
            </p>

            <div className={fieldClasses}>
              <label className={labelClasses} htmlFor="business-phone">
                Nomor HP
              </label>
              <div className="input-wrap relative">
                <Icon
                  name="whatsapp"
                  size="16"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft"
                />
                <input
                  ref={phoneRef}
                  className={`${inputClasses} pl-10`}
                  id="business-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  maxLength={22}
                  value={phone}
                  placeholder="0812-3456-7890"
                  autoComplete="tel"
                  aria-describedby="phone-hint phone-error"
                  aria-invalid={Boolean(errors.phone)}
                  onChange={(event) => {
                    setPhone(event.target.value);
                    clearError("phone");
                  }}
                  onBlur={() => {
                    const trimmed = phone.trim();
                    if (!trimmed) {
                      clearError("phone");
                      return;
                    }
                    const normalized = normalizePhone(trimmed);
                    if (normalized) {
                      setPhone(normalized.local);
                      clearError("phone");
                    }
                  }}
                />
              </div>
              <p className={hintClasses} id="phone-hint">
                Format Indonesia: 08xx, +62xx, atau 62xx.{" "}
                <span className={joinClasses(phonePreview ? "text-secondary-dark" : "text-error")}>
                  {phone.trim()
                    ? phonePreview
                      ? `Tampil ${phonePreview.local}; WhatsApp ${phonePreview.whatsapp}.`
                      : "Format belum valid."
                    : ""}
                </span>
              </p>
              {errors.phone && (
                <p className={errorClasses} id="phone-error">
                  <Icon name="alert" size="16" className="mt-px" />
                  <span>{errors.phone}</span>
                </p>
              )}
            </div>

            <div className={fieldClasses}>
              <label className={labelClasses} htmlFor="business-maps">
                Tautan Google Maps
              </label>
              <div className="input-wrap relative">
                <Icon
                  name="map-pin"
                  size="16"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft"
                />
                <input
                  ref={mapsRef}
                  className={`${inputClasses} pl-10`}
                  id="business-maps"
                  name="maps_url"
                  type="url"
                  inputMode="url"
                  maxLength={300}
                  value={maps}
                  placeholder="https://maps.app.goo.gl/..."
                  autoComplete="url"
                  aria-describedby="maps-hint maps-error"
                  aria-invalid={Boolean(errors.maps_url)}
                  onChange={(event) => {
                    setMaps(event.target.value);
                    clearError("maps_url");
                  }}
                  onBlur={() => {
                    const trimmed = maps.trim();
                    setMaps(trimmed);
                    if (trimmed && !isValidMapsUrl(trimmed)) {
                      setErrors((current) => ({
                        ...current,
                        maps_url:
                          "Tautan harus diawali https://maps.app.goo.gl/, https://www.google.com/maps/, atau https://goo.gl/maps/.",
                      }));
                    } else {
                      clearError("maps_url");
                    }
                  }}
                />
              </div>
              <p className={hintClasses} id="maps-hint">
                Diterima: <code className={codeClasses}>https://maps.app.goo.gl/</code>,{" "}
                <code className={codeClasses}>https://www.google.com/maps/</code>, atau{" "}
                <code className={codeClasses}>https://goo.gl/maps/</code>.
              </p>
              {errors.maps_url && (
                <p className={errorClasses} id="maps-error">
                  <Icon name="alert" size="16" className="mt-px" />
                  <span>{errors.maps_url}</span>
                </p>
              )}
            </div>
          </section>

          <section className="form-section px-6 py-[22px]" aria-labelledby="section-photo">
            <div className="form-section-head mb-1 flex items-center gap-[9px]">
              <Icon name="image" className="text-primary" />
              <h2 id="section-photo" className="m-0 text-[15px] font-black">
                Foto lapak
              </h2>
            </div>
            <p className="form-section-desc mb-[18px] mt-0 text-[12.5px] leading-[1.5] text-ink-soft">
              Satu foto JPG atau PNG, maksimal 2 MB. Foto dikecilkan otomatis sebelum disimpan.
            </p>

            <div className={fieldClasses}>
              <span className={labelClasses} id="photo-label">
                Foto usaha
              </span>
              <div
                className={joinClasses(
                  "upload-zone relative flex flex-col items-center rounded-[4px] border-2 border-dashed px-[18px] py-6 text-center transition-[border-color,background-color] duration-150",
                  errors.photo
                    ? "has-error border-error bg-error-soft"
                    : "border-border bg-cream hover:border-primary hover:bg-[#FDF1E0]",
                  dragging && !errors.photo && "border-primary bg-[#FDF1E0]"
                )}
                onDragEnter={(event) => {
                  event.preventDefault();
                  setDragging(true);
                }}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={(event) => {
                  event.preventDefault();
                  setDragging(false);
                }}
                onDrop={onDrop}
              >
                <input
                  className="absolute inset-0 cursor-pointer opacity-0"
                  type="file"
                  id="photo-input"
                  accept="image/jpeg,image/png"
                  aria-labelledby="photo-label"
                  aria-describedby="photo-hint photo-error"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void handlePhoto(file);
                    event.target.value = "";
                  }}
                />
                <span
                  className="mb-[9px] grid size-11 place-items-center rounded-[3px] border-[1.5px] border-ink bg-surface text-primary"
                  aria-hidden="true"
                >
                  <Icon name="upload" />
                </span>
                <strong className="text-[13px] font-black">Letakkan foto di sini</strong>
                <p className="mt-[3px] text-[11.5px] text-ink-soft">atau klik untuk memilih file</p>
                <span className={buttonClasses("secondary", { size: "sm", className: "pointer-events-none mt-2.5" })}>
                  Pilih foto
                </span>
              </div>
              <p className={hintClasses} id="photo-hint">
                Jika kosong, katalog memakai penanda “Belum ada foto” di publik.
              </p>
              {showProgress && (
                <div className="upload-progress mt-2.5 h-2 overflow-hidden rounded-[2px] border-[1.5px] border-ink bg-paper">
                  <span
                    className="block h-full origin-left bg-accent transition-transform duration-200"
                    style={{ transform: `scaleX(${progress})` }}
                  />
                </div>
              )}
              <div id="photo-preview">
                {(photoPreview || photoPath) && (
                  <div className="upload-preview mt-3 flex items-center gap-3 rounded-[3px] border-[1.5px] border-border bg-surface p-[9px]">
                    {photoPreview ? (
                      <img
                        className={PREVIEW_IMAGE}
                        src={photoPreview}
                        alt={`Pratinjau foto ${existing?.name ?? "usaha baru"}`}
                      />
                    ) : (
                      <div className={PREVIEW_FRAME}>
                        <BusinessPhoto
                          photoUrl={existing?.photo_url || ""}
                          name={existing?.name ?? "usaha baru"}
                          className="h-full w-full object-cover"
                          sizes="96px"
                          compact
                        />
                      </div>
                    )}
                    <div className="upload-preview-copy min-w-0 flex-1">
                      <strong className="block overflow-hidden text-ellipsis whitespace-nowrap text-xs font-black">
                        {photoStatus}
                      </strong>
                      <span className="block text-[11px] text-ink-soft">
                        {photoFile
                          ? "Foto baru siap diunggah saat disimpan"
                          : "Foto tersimpan di storage"}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="upload-remove grid size-11 place-items-center rounded-[3px] border-[1.5px] border-border bg-paper text-error hover:border-error hover:bg-error-soft"
                      aria-label="Hapus foto"
                      disabled={saving}
                      onClick={() => {
                        setPhotoPath("");
                        setPhotoFile(null);
                        setPhotoPreview(null);
                        setPhotoName("");
                        clearError("photo");
                        showToast("Foto akan dihapus saat data disimpan.", "success");
                      }}
                    >
                      <Icon name="trash" />
                    </button>
                  </div>
                )}
              </div>
              {errors.photo && (
                <p className={errorClasses} id="photo-error">
                  <Icon name="alert" size="16" className="mt-px" />
                  <span>{errors.photo}</span>
                </p>
              )}
            </div>
          </section>
        </form>

        <aside className="form-side sticky top-6 grid gap-3.5" aria-label="Status dan aksi penyimpanan">
          <div className="publish-card relative rounded-[5px] border-[1.5px] border-ink bg-surface p-[18px] [&>*]:relative [&>*]:z-[1]">
            <h2 className="mb-1 mt-0 font-display text-[clamp(1.4rem,2.2vw,1.65rem)] font-semibold leading-[1.12] tracking-[-0.02em]">Status data</h2>
            <p className={joinClasses(hintClasses, "mb-3.5")}>
              {existing?.status === "published"
                ? "Data ini tampil di katalog publik."
                : "Data ini belum tampil di katalog publik."}
            </p>
            <div className="publish-status mb-[13px] flex items-center justify-between gap-2.5 border-b border-dashed border-border pb-[13px] pt-[9px]">
              <span className="text-[11px] font-black uppercase tracking-[0.08em] text-ink-soft">
                Status saat ini
              </span>
              <span>
                <span
                  className={joinClasses(
                    "inline-flex min-h-[25px] items-center gap-[5px] rounded-[2px] border-[1.5px] px-2 text-[9.5px] font-black uppercase tracking-[0.08em] whitespace-nowrap",
                    existing?.status === "published"
                      ? "border-success bg-success-soft text-[#3F6230]"
                      : "border-ink-soft bg-surface text-ink-soft"
                  )}
                >
                  <span className="size-1.5 rounded-[1px] bg-current" aria-hidden="true" />
                  {existing?.status === "published" ? "Published" : "Draft"}
                </span>
              </span>
            </div>
            <ul className="completeness-list mb-4 grid list-none gap-[7px] p-0">
              {(
                [
                  ["name", "Nama usaha", done.name],
                  ["categories", "Kategori", done.categories],
                  ["description", "Deskripsi", done.description],
                  ["address", "Alamat", done.address],
                  ["phone", "Nomor HP", done.phone],
                  ["maps_url", "Tautan Maps", done.maps_url],
                  ["photo", "Foto", done.photo],
                ] as const
              ).map(([key, label, isDone]) => (
                <li
                  key={key}
                  className={joinClasses(
                    "flex items-center gap-2 text-xs font-bold",
                    isDone ? "is-done text-ink" : "text-ink-soft"
                  )}
                >
                  <span
                    className={joinClasses(
                      "check-dot grid size-[18px] shrink-0 place-items-center rounded-[2px] border-[1.5px] bg-paper",
                      isDone
                        ? "border-success bg-success-soft text-success"
                        : "border-border text-ink-soft"
                    )}
                  >
                    <Icon name={isDone ? "check" : "x"} size="11" strokeWidth={2.6} />
                  </span>
                  {label}
                </li>
              ))}
            </ul>
            <p className={joinClasses(hintClasses, "mb-3.5")}>
              {doneCount} dari 7 field terisi. Field kosong disembunyikan di publik.
            </p>
            <div className="publish-actions grid gap-2">
              {existing?.status === "published" ? (
                <>
                  <Button
                    type="submit"
                    form="business-form"
                    variant="primary"
                    block
                    loading={saving}
                  >
                    <Icon name="check" />
                    Simpan perubahan
                  </Button>
                  <Button
                    variant="secondary"
                    block
                    disabled={saving}
                    onClick={() =>
                      confirmUnpublish(existing, () => router.push("/admin"))
                    }
                  >
                    Tarik ke draft
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="primary"
                    block
                    loading={saving}
                    onClick={() => save("published")}
                  >
                    <Icon name="send" />
                    Publikasikan
                  </Button>
                  <Button
                    variant="secondary"
                    block
                    disabled={saving}
                    onClick={() => save("draft")}
                  >
                    Simpan draft
                  </Button>
                </>
              )}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
