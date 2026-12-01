import type { Currency, Subscription } from "../../domain";
import type { TFn } from "../../i18n";

/** STUB. Owned by the Autopsy/Import bot. Keep these exported signatures stable. */
export interface AddPanelProps {
  t: TFn;
  currency: Currency;
  onAddMany: (subscriptions: Subscription[]) => void;
}

/** Contains both the single-item form and the paste-a-list import. */
export function AddPanel(_props: AddPanelProps) {
  return null;
}
