"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import type { FormEvent } from "react";
import { RawArt } from "@/components/art/art";
import { ledger, spoolMark } from "@/components/art/pixel-art";
import { Button, buttonClasses } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { inputClasses, labelClasses } from "@/components/ui/forms";
import { useBodyClass } from "@/hooks/use-body-class";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { signInAdmin } from "@/lib/actions/auth";
import { useToast } from "@/components/providers/toast-provider";

export function LoginForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  useBodyClass("login-body");
  useDocumentTitle("Masuk ruang kelola — Katalog UMKM Padurenan");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setError("");
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Email dan password wajib diisi.");
      (trimmedEmail ? passwordRef : emailRef).current?.focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Format email belum benar. Contoh: nama@desa.id.");
      emailRef.current?.focus();
      return;
    }
    startTransition(async () => {
      const result = await signInAdmin({ email: trimmedEmail, password });
      if (!result.ok) {
        setError(result.error);
        setPassword("");
        passwordRef.current?.focus();
        return;
      }
      showToast("Selamat datang di ruang kelola desa.");
      router.replace("/admin");
    });
  }

  return (
    <main
      id="main-content"
      className="login-shell route-enter grid min-h-screen grid-cols-[minmax(340px,0.92fr)_minmax(420px,1.08fr)] animate-route-in"
      tabIndex={-1}
    >
      <aside
        className="login-aside relative flex flex-col justify-between gap-10 overflow-hidden bg-ink px-12 pb-9 pt-11 text-paper"
        aria-label="Ruang kelola katalog desa"
      >
        <div className="login-aside-brand relative z-[1]">
          <div>
            <strong className="block text-sm tracking-[0.01em]">Katalog UMKM</strong>
            <span className="block text-[10.5px] font-extrabold uppercase tracking-[0.15em] text-[#D8C4A9]">
              Desa Padurenan
            </span>
          </div>
        </div>
        <div className="login-aside-copy relative z-[1] max-w-[390px]">
          <h1 className="mb-3.5 mt-0 font-pixel text-[clamp(1.5rem,2.8vw,2.15rem)] leading-[1.3] tracking-[-0.035em] text-paper">
            Catatan lapak warga.
          </h1>
          <p className="m-0 text-sm leading-[1.65] text-[#D8C4A9]">
            Ruang ini dipakai admin desa untuk menambah, memperbarui, dan mempublikasikan
            data lapak. Tidak ada pendaftaran akun.
          </p>
          <div
            className="login-art relative z-[1] mt-2 max-w-[430px] rounded-[3px] border-[1.5px] border-[rgba(240,200,106,0.55)] bg-surface p-2.5 [&_.pixel-art]:border [&_.pixel-art]:border-dashed [&_.pixel-art]:border-[rgba(59,42,30,0.35)]"
            aria-hidden="true"
          >
            <RawArt html={ledger()} />
          </div>
        </div>
        <div className="login-aside-foot relative z-[1] flex items-center justify-between gap-3.5 text-[11px] tracking-[0.03em] text-[#BFA98C]">
          <span>Data Draft tidak tampil di katalog publik.</span>
          <span className="block h-5 w-[18px]" aria-hidden="true">
            <RawArt html={spoolMark()} className="h-full w-full" />
          </span>
        </div>
      </aside>

      <section className="login-main flex min-h-screen flex-col items-center justify-center px-7 py-12">
        <div className="login-wrap flex w-full max-w-[430px] flex-col items-start">
          <Link
            className={buttonClasses("ghost", { size: "sm", className: "login-back mb-3 min-h-11 justify-start px-2" })}
            href="/"
          >
            <Icon name="arrow-left" size="16" />
            Kembali ke katalog
          </Link>
          <div className="login-card relative w-full rounded-[5px] border-2 border-ink bg-paper px-[34px] pb-[30px] pt-[34px] shadow-soft [&>*]:relative [&>*]:z-[1]">
          <div className="login-brand-mobile mb-[22px] hidden">
            <div>
              <strong>Katalog UMKM</strong>
              <span>Desa Padurenan</span>
            </div>
          </div>
          <div className="login-head">
            <h1 className="mb-[7px] mt-0 font-display text-[clamp(2.25rem,4.8vw,3rem)] font-normal leading-[0.95]">
              Masuk ruang kelola
            </h1>
            <p className="mb-6 mt-0 max-w-[40ch] text-[13.5px] leading-[1.55] text-ink-soft">
              Halaman ini hanya untuk admin desa. Gunakan akun yang sudah terdaftar.
            </p>
          </div>
          {error && (
            <p
              className="login-error mb-4 mt-0 flex items-start gap-2 rounded-[3px] border-[1.5px] border-error bg-error-soft px-3 py-2.5 text-[12.5px] font-extrabold leading-[1.45] text-[#7C2C1D]"
              role="alert"
            >
              <Icon name="alert" size="16" className="mt-px text-error" />
              <span>{error}</span>
            </p>
          )}
          <form id="login-form" noValidate onSubmit={handleSubmit}>
            <div className="field mb-[17px]">
              <label className={labelClasses} htmlFor="login-email">
                Email admin
              </label>
              <input
                ref={emailRef}
                className={inputClasses}
                id="login-email"
                name="email"
                type="email"
                autoComplete="username"
                inputMode="email"
                placeholder="nama@desa.id"
                value={email}
                disabled={pending}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <div className="field mb-[17px]">
              <label className={labelClasses} htmlFor="login-password">
                Password
              </label>
              <div className="password-wrap relative">
                <input
                  ref={passwordRef}
                  className={`${inputClasses} pr-[52px]`}
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Masukkan password"
                  value={password}
                  disabled={pending}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle absolute right-1 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-[3px] border-0 bg-transparent text-ink-soft hover:bg-surface hover:text-ink"
                  aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                  disabled={pending}
                  onClick={() => {
                    setShowPassword((current) => !current);
                    passwordRef.current?.focus();
                  }}
                >
                  <Icon name={showPassword ? "eye-off" : "eye"} />
                </button>
              </div>
            </div>
            <Button
              type="submit"
              variant="primary"
              block
              loading={pending}
              className="login-submit mt-1.5 min-h-[50px]"
            >
              {!pending && <Icon name="lock" />}
              <span className="btn-label">{pending ? "Memeriksa..." : "Masuk"}</span>
            </Button>
          </form>
        </div>
      </div>
        <p className="login-main-foot mt-[18px] text-center text-[11px] text-ink-soft">
          Akses admin tidak ditampilkan di halaman publik.
        </p>
      </section>
    </main>
  );
}
