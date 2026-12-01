import type { Currency, Cycle, Subscription } from "../../domain";
import type { CancelStep } from "../../domain";

interface Sample {
  key: string;
  name: string;
  /** Minor units for USD, rupiah for IDR. */
  usd: number;
  idr: number;
  cycle: Cycle;
  startedDaysAgo: number;
  /** undefined means never used. */
  usedDaysAgo?: number;
}

const SAMPLES: readonly Sample[] = [
  { key: "stream", name: "Streamflix", usd: 1599, idr: 186000, cycle: "monthly", startedDaysAgo: 900, usedDaysAgo: 2 },
  { key: "cloud", name: "CloudVault Pro", usd: 9900, idr: 1150000, cycle: "yearly", startedDaysAgo: 520, usedDaysAgo: 40 },
  { key: "gym", name: "Iron Pulse Gym", usd: 4500, idr: 450000, cycle: "monthly", startedDaysAgo: 410, usedDaysAgo: 75 },
  { key: "software", name: "PixelPro Suite", usd: 2299, idr: 265000, cycle: "monthly", startedDaysAgo: 300, usedDaysAgo: 20 },
  { key: "vpn", name: "TunnelShield VPN", usd: 1200, idr: 140000, cycle: "weekly", startedDaysAgo: 150 },
  { key: "game", name: "GameLoop Pass", usd: 1499, idr: 170000, cycle: "monthly", startedDaysAgo: 60, usedDaysAgo: 5 },
];

function isoDaysAgo(now: Date, days: number): string {
  return new Date(now.getTime() - days * 86_400_000).toISOString().slice(0, 10);
}

/**
 * Six realistic sample subscriptions, all alive, with dates relative to `now`
 * so pulses vary. `idSuffix` keeps ids unique across repeated loads.
 */
export function buildSampleSubscriptions(
  currency: Currency,
  now: Date,
  buildSteps: (name: string) => CancelStep[],
  idSuffix: string,
): Subscription[] {
  return SAMPLES.map((s) => {
    const sub: Subscription = {
      id: `demo-${s.key}-${idSuffix}`,
      name: s.name,
      amount: currency === "IDR" ? s.idr : s.usd,
      currency,
      cycle: s.cycle,
      startedAt: isoDaysAgo(now, s.startedDaysAgo),
      status: "alive",
      steps: buildSteps(s.name),
    };
    if (s.usedDaysAgo !== undefined) sub.lastUsedAt = isoDaysAgo(now, s.usedDaysAgo);
    return sub;
  });
}
