import type { CancelStep, Language } from "../../domain";

export type Category = "streaming" | "cloud" | "fitness" | "software" | "other";

export const CATEGORIES: readonly Category[] = [
  "streaming",
  "cloud",
  "fitness",
  "software",
  "other",
];

export interface CategoryTemplate {
  /** 3-5 generic steps. Never brand-specific menu paths or URLs. */
  steps: readonly string[];
  /** Copyable message. `{name}` is replaced with the subscription name. */
  message: string;
}

export type TemplateSet = Record<Category, CategoryTemplate>;

const KEYWORDS: ReadonlyArray<readonly [Category, readonly string[]]> = [
  ["streaming", ["netflix", "spotify", "disney", "youtube", "hbo", "stream"]],
  ["cloud", ["icloud", "google one", "dropbox", "onedrive", "cloud"]],
  ["fitness", ["gym", "fit", "yoga"]],
  ["software", ["adobe", "office", "vpn", "antivirus", "app"]],
];

/** Pick a category from keywords in the name (case-insensitive). */
export function detectCategory(name: string): Category {
  const lower = String(name).toLowerCase();
  for (const [category, words] of KEYWORDS) {
    if (words.some((w) => lower.includes(w))) return category;
  }
  return "other";
}

const COMMON_EN = {
  open: "Open the account or billing settings.",
  find: "Look for Manage, Cancel or End subscription.",
  shot: "Screenshot the confirmation.",
  check: "Check your statement next month for new charges.",
} as const;

const COMMON_ID = {
  open: "Buka pengaturan akun atau tagihan.",
  find: "Cari Kelola, Batalkan atau Akhiri langganan.",
  shot: "Tangkap layar konfirmasinya.",
  check: "Cek mutasi bulan depan untuk melihat tagihan baru.",
} as const;

export const TEMPLATES: Record<Language, TemplateSet> = {
  en: {
    streaming: {
      steps: [
        COMMON_EN.open,
        COMMON_EN.find,
        "Note the date when access ends, since it may run to the end of the paid period.",
        COMMON_EN.shot,
        COMMON_EN.check,
      ],
      message:
        "Hello, I would like to cancel my {name} subscription and stop all future charges. Please confirm the cancellation and the date my access ends.",
    },
    cloud: {
      steps: [
        "Download or back up your files before cancelling.",
        COMMON_EN.open,
        COMMON_EN.find,
        COMMON_EN.shot,
        COMMON_EN.check,
      ],
      message:
        "Hello, I would like to cancel my {name} storage plan and stop all future charges. Please confirm the cancellation and what happens to my stored files.",
    },
    fitness: {
      steps: [
        "Read your contract for notice periods or cancellation fees.",
        "Open the account or billing settings, or ask the front desk how to cancel.",
        "Ask for the cancellation in writing.",
        COMMON_EN.check,
      ],
      message:
        "Hello, I would like to cancel my {name} membership. Please confirm in writing the end date and that no further payments will be taken.",
    },
    software: {
      steps: [
        "Export or save any work you still need.",
        COMMON_EN.open,
        COMMON_EN.find,
        COMMON_EN.shot,
        COMMON_EN.check,
      ],
      message:
        "Hello, I would like to cancel my {name} subscription and turn off auto-renewal. Please confirm the cancellation and any refund I am entitled to.",
    },
    other: {
      steps: [
        COMMON_EN.open,
        COMMON_EN.find,
        COMMON_EN.shot,
        COMMON_EN.check,
      ],
      message:
        "Hello, I would like to cancel my {name} subscription and stop all future charges. Please confirm the cancellation in writing.",
    },
  },
  id: {
    streaming: {
      steps: [
        COMMON_ID.open,
        COMMON_ID.find,
        "Catat tanggal akses berakhir, karena bisa berlaku sampai akhir periode yang sudah dibayar.",
        COMMON_ID.shot,
        COMMON_ID.check,
      ],
      message:
        "Halo, saya ingin membatalkan langganan {name} dan menghentikan semua tagihan berikutnya. Mohon konfirmasi pembatalan dan tanggal akses saya berakhir.",
    },
    cloud: {
      steps: [
        "Unduh atau cadangkan file Anda sebelum membatalkan.",
        COMMON_ID.open,
        COMMON_ID.find,
        COMMON_ID.shot,
        COMMON_ID.check,
      ],
      message:
        "Halo, saya ingin membatalkan paket penyimpanan {name} dan menghentikan semua tagihan berikutnya. Mohon konfirmasi pembatalan dan nasib file yang tersimpan.",
    },
    fitness: {
      steps: [
        "Baca kontrak Anda untuk masa pemberitahuan atau biaya pembatalan.",
        "Buka pengaturan akun atau tagihan, atau tanyakan ke resepsionis cara membatalkan.",
        "Minta pembatalan secara tertulis.",
        COMMON_ID.check,
      ],
      message:
        "Halo, saya ingin membatalkan keanggotaan {name}. Mohon konfirmasi tertulis tanggal berakhir dan bahwa tidak ada pembayaran lagi yang diambil.",
    },
    software: {
      steps: [
        "Ekspor atau simpan pekerjaan yang masih Anda perlukan.",
        COMMON_ID.open,
        COMMON_ID.find,
        COMMON_ID.shot,
        COMMON_ID.check,
      ],
      message:
        "Halo, saya ingin membatalkan langganan {name} dan mematikan perpanjangan otomatis. Mohon konfirmasi pembatalan dan pengembalian dana bila saya berhak.",
    },
    other: {
      steps: [
        COMMON_ID.open,
        COMMON_ID.find,
        COMMON_ID.shot,
        COMMON_ID.check,
      ],
      message:
        "Halo, saya ingin membatalkan langganan {name} dan menghentikan semua tagihan berikutnya. Mohon konfirmasi pembatalan secara tertulis.",
    },
  },
};

/** English steps as an unchecked checklist for a new subscription. */
export function buildStepsFor(name: string): CancelStep[] {
  return TEMPLATES.en[detectCategory(name)].steps.map((text) => ({
    text,
    done: false,
  }));
}

/** Fill `{name}` in a message template. Plain text only. */
export function fillMessage(template: string, name: string): string {
  return template.split("{name}").join(name);
}
