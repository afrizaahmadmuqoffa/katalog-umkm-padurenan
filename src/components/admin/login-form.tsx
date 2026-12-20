"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import type { FormEvent } from "react";
import { Button, buttonClasses } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { inputClasses, labelClasses } from "@/components/ui/forms";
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
      className="login-shell route-enter flex min-h-screen flex-col items-center justify-center px-7 py-12 animate-route-in"
      tabIndex={-1}
    >
      <div className="login-wrap flex w-full max-w-[430px] flex-col items-start">
        <Link
          className={buttonClasses("ghost", { size: "sm", className: "login-back mb-3 min-h-11 justify-start px-2" })}
          href="/"
        >
          <Icon name="arrow-left" size="16" />
          Kembali ke katalog
        </Link>
        <div className="login-card relative w-full rounded-[5px] border-2 border-ink bg-paper px-[34px] pb-[30px] pt-[34px] shadow-soft [&>*]:relative [&>*]:z-[1]">
          <div className="login-brand mb-[22px] flex items-center gap-2.5">
            <div>
              <strong className="block text-[13px] leading-[1.3]">Katalog UMKM</strong>
              <span className="block text-[9.5px] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                Desa Padurenan
              </span>
            </div>
          </div>
          <div className="login-head">
            <h1 className="mb-[7px] mt-0 font-display text-[clamp(2rem,4.2vw,2.65rem)] font-semibold leading-[1.06] tracking-[-0.022em]">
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
        <p className="login-main-foot mt-[18px] w-full text-center text-[11px] text-ink-soft">
          Akses admin tidak ditampilkan di halaman publik.
        </p>
      </div>
    </main>
  );
}
