import type { certEn } from "./cert.en";

export const certId: Record<keyof typeof certEn, string> = {
  "cert.certifies": "Dengan ini dinyatakan bahwa langganan",
  "cert.monthlyCost": "Biaya per bulan: {amount}",
  "cert.age": "Usia saat wafat: {months} bulan",
  "cert.date": "Tanggal wafat: {date}",
  "cert.savings": "Dihemat per tahun: {amount}",
  "cert.causeLabel": "Sebab kematian",
  "cert.cause.0": "Terlalu lama tak dipakai",
  "cert.cause.1": "Terlalu mahal untuk manfaatnya",
  "cert.cause.2": "Terlupakan dalam gelap",
  "cert.cause.3": "Masa percobaan gratisnya habis",
  "cert.cause.4": "Digantikan yang lebih baik",
  "cert.signature": "Morgue Drawer",
  "cert.error": "Surat kematian gagal dibuat. Silakan coba lagi.",
};
