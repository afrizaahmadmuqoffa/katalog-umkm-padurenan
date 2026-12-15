# Katalog UMKM Bordir dan Konveksi Desa Padurenan

Website katalog UMKM berbasis Next.js App Router, Tailwind CSS, dan Supabase.

## Fitur

- Daftar usaha Published dengan pencarian nama dan filter kategori.
- Halaman detail usaha dengan WhatsApp, Google Maps, dan foto.
- Login admin melalui Supabase Auth.
- Tambah, edit, publikasikan, tarik ke draft, dan hapus usaha.
- Upload satu foto JPG/PNG maksimal 2 MB ke Supabase Storage.
- RLS untuk memisahkan akses publik dan admin.
- Data mock/localStorage sudah dihapus; katalog kosong sampai admin menambah data.

## Setup

1. Install dependency.

```bash
npm install
```

2. Isi `.env.local`.

```env
NEXT_PUBLIC_SUPABASE_URL=https://project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=anon-public-key
```

`SUPABASE_SERVICE_ROLE_KEY` tidak dipakai aplikasi. Jangan menaruh service role key di client.

3. Jalankan migrasi database.

Buka Supabase Dashboard > SQL Editor, lalu jalankan seluruh isi:

```text
supabase/migrations/20261215000000_init.sql
```

Atau gunakan Supabase CLI:

```bash
supabase login
supabase init
supabase link --project-ref <project-ref>
supabase db push
```

Jalankan `supabase init` hanya jika `supabase/config.toml` belum ada.

Migrasi membuat tabel `businesses`, `admin_users`, RLS, trigger `updated_at`, bucket publik `usaha-foto`, dan policy Storage khusus admin.

4. Buat akun admin.

Di Supabase Dashboard > Authentication > Users, tambahkan user dengan email dan password. Aktifkan konfirmasi email bila diminta.

5. Daftarkan user sebagai admin.

```sql
insert into public.admin_users (user_id)
select id from auth.users where email = 'email-admin-kamu';
```

6. Jalankan aplikasi.

```bash
npm run dev
```

Buka `http://localhost:3000` dan masuk melalui `/admin/login`. Isi environment sebelum `npm run build` karena host gambar Supabase dibaca saat build.

## Script

```bash
npm run lint
npm run test
npm run build
npm run start
```

## Keepalive Supabase

Supabase Free dapat dipause bila tidak ada aktivitas database/API selama sekitar 7 hari. Cron harian di `vercel.json` memanggil `/api/cron/keepalive`; route ini menjalankan query ringan ke tabel `businesses` agar project tetap aktif.

Set `CRON_SECRET` minimal 32 karakter di `.env.local` dan di environment variables Vercel:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Vercel mengirim nilai tersebut sebagai `Authorization: Bearer <CRON_SECRET>`. Tanpa secret yang cocok, endpoint menolak request.

Uji lokal setelah env Supabase terisi:

```bash
curl -H "Authorization: Bearer <CRON_SECRET>" http://localhost:3000/api/cron/keepalive
```

Jadwal `0 3 * * *` berarti sekali sehari sekitar pukul 03:00 UTC atau 10:00 WIB. Vercel Hobby hanya mendukung cron sekali sehari dan hanya menjalankannya di production. Setelah deploy, cek dengan `vercel crons ls`.

## Deploy

Tambahkan environment variable yang sama di Vercel, termasuk `CRON_SECRET`. Jalankan migrasi pada project Supabase yang dipakai production sebelum deploy pertama.
