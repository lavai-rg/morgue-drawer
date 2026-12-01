import { uiEn } from "./parts/ui.en";
import { autopsyEn } from "./parts/autopsy.en";
import { certEn } from "./parts/cert.en";

export const en = {
  ...uiEn,
  ...autopsyEn,
  ...certEn,
  "app.title": "Morgue Drawer",
  "app.tagline": "Pull a drawer. Meet the subscription you forgot.",
  "lang.switch": "Language",
  "currency.label": "Currency",

  "status.alive": "Alive",
  "status.life_support": "On life support",
  "status.deceased": "Deceased",
  "status.zombie": "Zombie",
  "status.resuscitated": "Resuscitated",

  "action.autopsy": "Autopsy",
  "action.declare_dead": "Declare dead",
  "action.resuscitate": "Resuscitate",
  "action.report_zombie": "Still charging?",
  "action.recancel": "Cancelled again",
  "action.add": "Add a body",

  "tag.perMonth": "{amount} / month",
  "tag.age": "{months} months old",
  "tag.lastUsed": "Last used {date}",
  "tag.neverUsed": "Never used",

  "board.monthly": "Spent per month",
  "board.yearly": "Spent per year",
  "board.saved": "Saved per year",

  "autopsy.title": "Autopsy report",
  "autopsy.disclaimer":
    "General guidance only. Check the service's own cancellation page.",
  "autopsy.script": "Message you can send",

  "cert.title": "Certificate of Death",
  "cert.download": "Download certificate",

  "form.name": "Name",
  "form.amount": "Amount",
  "form.cycle": "Billing cycle",
  "form.paste": "Paste a list (one per line)",
  "form.submit": "Add",

  "cycle.weekly": "Weekly",
  "cycle.monthly": "Monthly",
  "cycle.yearly": "Yearly",

  "empty.title": "The morgue is empty.",
  "empty.hint": "Add your first subscription to open a drawer.",
} as const;

export type TranslationKey = keyof typeof en;
