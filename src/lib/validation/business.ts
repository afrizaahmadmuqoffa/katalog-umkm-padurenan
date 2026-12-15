import { z } from "zod";
import { isValidMapsUrl, normalizePhone } from "@/lib/utils";

const noHtml = (value: string) => !/[<>]/.test(value);

export const businessFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama usaha wajib diisi.")
    .max(80, "Nama usaha maksimal 80 karakter.")
    .refine(noHtml, "Nama usaha tidak boleh mengandung karakter < atau >."),
  categories: z
    .array(z.enum(["bordir", "konveksi"]))
    .max(2, "Pilih kategori yang tersedia.")
    .default([]),
  description: z
    .string()
    .trim()
    .max(320, "Deskripsi maksimal 320 karakter.")
    .default(""),
  address: z.string().trim().max(160, "Alamat maksimal 160 karakter.").default(""),
  phone: z
    .string()
    .trim()
    .max(22, "Nomor HP maksimal 22 karakter.")
    .default("")
    .refine(
      (value) => !value || Boolean(normalizePhone(value)),
      "Gunakan nomor HP Indonesia, misalnya 0812-3456-7890 atau +62 812-3456-7890."
    ),
  maps_url: z
    .string()
    .trim()
    .max(300, "Tautan Google Maps maksimal 300 karakter.")
    .default("")
    .refine(
      (value) => !value || isValidMapsUrl(value),
      "Tautan harus diawali https://maps.app.goo.gl/, https://www.google.com/maps/, atau https://goo.gl/maps/."
    ),
  photo_path: z
    .string()
    .trim()
    .max(200, "Path foto terlalu panjang.")
    .default("")
    .refine(
      (value) => !value || /^businesses\/[0-9a-f-]+\.(?:jpe?g|png)$/i.test(value),
      "Path foto tidak valid."
    ),
});

export type BusinessFormValues = z.infer<typeof businessFormSchema>;
