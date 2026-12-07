import React from "react";
import { Check, Clock, AlertCircle } from "lucide-react";
import { money } from "../lib/data";
import { cn } from "./ui";

// Payment in several times: deposit then the balance in 1, 2 or 3 instalments (set per price in Gestion).
// The amounts and dates are computed the same way as in the database (create_registration / reg_next_due).

export type PlanItem = { date: string; amount_cents: number };

const W: Record<string, Record<string, string>> = {
  fr: { once: "En une fois", several: "En plusieurs fois", today: "aujourd'hui", then: "puis", deposit: "Acompte", first: "Premier versement", due: "Échéance", balance: "Solde", paid: "Payé", late: "En retard", next: "Prochaine échéance", of: "sur", rest: "Reste à payer", before: "au plus tard le", history: "Paiements reçus", payNext: "Payer l'échéance", payAll: "Tout régler", how: "Comment souhaitez-vous payer ?", cash: "Espèces", transfer: "Virement", card: "Carte" },
  en: { once: "In one payment", several: "In several payments", today: "today", then: "then", deposit: "Deposit", first: "First payment", due: "Instalment", balance: "Balance", paid: "Paid", late: "Overdue", next: "Next instalment", of: "of", rest: "Left to pay", before: "by", history: "Payments received", payNext: "Pay the instalment", payAll: "Pay everything", how: "How would you like to pay?", cash: "Cash", transfer: "Bank transfer", card: "Card" },
  nl: { once: "In één keer", several: "In meerdere keren", today: "vandaag", then: "daarna", deposit: "Voorschot", first: "Eerste betaling", due: "Termijn", balance: "Saldo", paid: "Betaald", late: "Te laat", next: "Volgende termijn", of: "van", rest: "Nog te betalen", before: "uiterlijk op", history: "Ontvangen betalingen", payNext: "Termijn betalen", payAll: "Alles betalen", how: "Hoe wilt u betalen?", cash: "Contant", transfer: "Overschrijving", card: "Kaart" },
};
export const iw = (lang: string) => (k: string) => (W[lang] ?? W.fr)[k] ?? W.fr[k] ?? k;

const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const fmtDay = (s: string, lang = "fr") => new Date(s + "T12:00:00").toLocaleDateString(lang, { day: "numeric", month: "long", year: "numeric" });

/** The plan offered for a price: null when it can only be paid at once. */
export function computePlan({ total, deposit, installments, startsAt, balanceDays }: { total: number; deposit: number; installments: number; startsAt: string; balanceDays: number }) {
  const n = Math.max(1, Math.min(3, installments || 1));
  const dep = deposit > 0 && deposit < total ? deposit : 0;
  if (!total || (!dep && n === 1)) return null;
  const first = dep || Math.ceil(total / n);
  const parts = dep ? n : n - 1;
  const rest = total - first;
  const today = day(new Date());
  const start = day(new Date(startsAt));
  const dueMs = Math.max(+today + 86400e3, +start - Math.max(0, balanceDays) * 86400e3);
  const span = Math.round((dueMs - +today) / 86400e3);
  const plan: PlanItem[] = Array.from({ length: parts }, (_, i) => ({
    date: iso(new Date(+today + Math.round((span * (i + 1)) / parts) * 86400e3)),
    amount_cents: i < parts - 1 ? Math.floor(rest / parts) : rest - Math.floor(rest / parts) * (parts - 1),
  }));
  return { first, firstIsDeposit: Boolean(dep), plan };
}

/** What is due next on a registration (same rule as reg_next_due in the database). */
export function nextDue(r: { total_cents: number; paid_cents: number; plan?: PlanItem[] }) {
  const total = r.total_cents || 0;
  if ((r.paid_cents || 0) >= total) return null;
  const plan = r.plan || [];
  let cum = total - plan.reduce((s, p) => s + p.amount_cents, 0);
  for (const p of plan) {
    cum += p.amount_cents;
    if (cum > r.paid_cents) return { amount: cum - r.paid_cents, due: p.date };
  }
  return { amount: total - r.paid_cents, due: null as string | null };
}

export const isLate = (due: string | null | undefined) => Boolean(due && due < iso(new Date()));

/** Progress bar « 300 € payés sur 1 200 € ». */
export function PaidBar({ paid, total, lang = "fr" }: { paid: number; total: number; lang?: string }) {
  const w = iw(lang);
  const pct = total ? Math.min(100, Math.round((paid / total) * 100)) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
        <span className="font-medium text-neutral-900 dark:text-neutral-100">{w("paid")} : {money(paid, lang)} {w("of")} {money(total, lang)}</span>
        {paid < total && <span className="text-neutral-600 dark:text-neutral-400">{w("rest")} : {money(total - paid, lang)}</span>}
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-[var(--brand)] transition-all" style={{ width: pct + "%" }} />
      </div>
    </div>
  );
}

/** The schedule: first payment then each instalment, ticked when covered by what was paid. */
export function Schedule({ total, plan, paid, firstLabel, lang = "fr" }: { total: number; plan: PlanItem[]; paid?: number; firstLabel: string; lang?: string }) {
  const w = iw(lang);
  const first = total - plan.reduce((s, p) => s + p.amount_cents, 0);
  const rows = [{ label: firstLabel, date: null as string | null, amount: first }, ...plan.map((p, i) => ({ label: `${w("due")} ${i + 1}/${plan.length}`, date: p.date, amount: p.amount_cents }))];
  let cum = 0;
  const known = paid != null;
  return (
    <ol className="divide-y divide-neutral-200 rounded-2xl border border-neutral-200 text-sm dark:divide-neutral-800 dark:border-neutral-800">
      {rows.map((r, i) => {
        cum += r.amount;
        const done = known && (paid as number) >= cum;
        const late = known && !done && isLate(r.date);
        return (
          <li key={i} className="flex items-center gap-3 px-4 py-2.5">
            <span className={cn("grid size-6 shrink-0 place-items-center rounded-full", done ? "bg-green-600 text-white" : late ? "bg-red-600 text-white" : "bg-neutral-200 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300")}>
              {done ? <Check className="size-3.5" /> : late ? <AlertCircle className="size-3.5" /> : <Clock className="size-3.5" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-medium text-neutral-900 dark:text-neutral-100">{r.label}</span>
              <span className={cn("block text-xs", late ? "text-red-600" : "text-neutral-600 dark:text-neutral-400")}>{r.date ? `${w("before")} ${fmtDay(r.date, lang)}` : known ? (done ? w("paid") : "") : w("today")}{late ? ` · ${w("late")}` : ""}</span>
            </span>
            <span className="shrink-0 font-semibold text-neutral-900 dark:text-neutral-100">{money(r.amount, lang)}</span>
          </li>
        );
      })}
    </ol>
  );
}
