import type { Language, Subscription } from "../../domain";
import type { TFn } from "../../i18n";

/** STUB. Owned by the Certificate bot. Keep these exported signatures stable. */
export interface DownloadButtonProps {
  subscription: Subscription;
  language: Language;
  t: TFn;
  /** Injected for tests and deterministic output. Defaults to new Date(). */
  now?: Date;
}

export function DownloadButton(_props: DownloadButtonProps) {
  return null;
}
