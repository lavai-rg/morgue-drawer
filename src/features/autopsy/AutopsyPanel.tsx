import type { CancelStep, Language, Subscription } from "../../domain";
import type { TFn } from "../../i18n";

/** STUB. Owned by the Autopsy/Import bot. Keep these exported signatures stable. */
export interface AutopsyPanelProps {
  subscription: Subscription;
  language: Language;
  t: TFn;
  onToggleStep: (index: number) => void;
  onClose: () => void;
}

export function AutopsyPanel(_props: AutopsyPanelProps) {
  return null;
}

/** Initial checklist for a new subscription, chosen by name keywords. STUB: returns []. */
export function buildInitialSteps(_name: string): CancelStep[] {
  return [];
}
