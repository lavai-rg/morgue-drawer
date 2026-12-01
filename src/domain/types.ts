export type Cycle = "weekly" | "monthly" | "yearly";
export type Currency = "USD" | "IDR";
export type Status =
  | "alive"
  | "life_support"
  | "deceased"
  | "zombie"
  | "resuscitated";

export interface CancelStep {
  text: string;
  done: boolean;
}

export interface Subscription {
  id: string;
  name: string;
  /** Smallest currency unit: cents for USD, rupiah for IDR. Integer. */
  amount: number;
  currency: Currency;
  cycle: Cycle;
  /** ISO date (YYYY-MM-DD) */
  startedAt: string;
  lastUsedAt?: string;
  nextChargeAt?: string;
  status: Status;
  declaredDeadAt?: string;
  note?: string;
  cancelUrl?: string;
  steps: CancelStep[];
}

export type Language = "en" | "id";

export interface AppState {
  version: 1;
  language: Language;
  currency: Currency;
  subscriptions: Subscription[];
}
