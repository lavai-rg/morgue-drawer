import { useState } from "react";
import type { Language, Subscription } from "../../domain";
import type { TFn } from "../../i18n";
import { certificateLayout } from "./layout";
import { renderCertificate } from "./render";

export interface DownloadButtonProps {
  subscription: Subscription;
  language: Language;
  t: TFn;
  /** Injected for tests and deterministic output. Defaults to new Date(). */
  now?: Date;
}

/** Lowercase a-z0-9 and dashes only, max 40 chars, never empty or path-like. */
export function filenameSlug(name: string): string {
  const slug = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+/, "")
    .slice(0, 40)
    .replace(/-+$/, "");
  return slug === "" ? "subscription" : slug;
}

export function DownloadButton({ subscription, language, t, now }: DownloadButtonProps) {
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  if (subscription.status !== "deceased") return null;

  const onClick = async () => {
    setFailed(false);
    setBusy(true);
    let url: string | undefined;
    try {
      const layout = certificateLayout(subscription, language, now ?? new Date());
      const blob = await renderCertificate(layout);
      url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `death-certificate-${filenameSlug(subscription.name)}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      setFailed(true);
    } finally {
      if (url) URL.revokeObjectURL(url);
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" onClick={onClick} disabled={busy}>
        {t("cert.download")}
      </button>
      <span role="status" aria-live="polite">
        {failed ? t("cert.error") : ""}
      </span>
    </>
  );
}

