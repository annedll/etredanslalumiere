// Injected by Usin (booking block: services and prices, slots and sessions, online booking, payment in one or several
// times, the customer's bookings, the manager's agenda). Do not edit. Its tables (usin_*) are installed by Usin.
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { CalendarCheck, CalendarDays, Check, Clock, AlertCircle, FolderTree, ListChecks, MapPin, Settings2, Sparkles, Users, Video } from "lucide-react";
import { Paragraphs, plainText, RichText, useContent, useData, invalidate, useContact, Sections, manager } from "./content";
import { AgendaCalendar, CrudTable, WeeklyPlanner, SectionTitle, type AdminSection, type CalendarEvent } from "./admin";
import { AddressInput, Badge, Button, ButtonLink, Card, Dialog, EmptyState, Field, FormGrid, Input, Select, Skeleton, Switch, Textarea, cn, confirmAction, toast, StickyColumn, ToColumn } from "./ui";
import { notify, scheduleReminder } from "./notify";
import { AddToCalendar, scheduleReviewRequest, WaitlistButton, releaseWaitlist } from "./engage";
import { Navigate, useParams } from "react-router-dom";
import { useSeo } from "./seo";
import { startCheckout } from "./payments";
import { GiftCodeField } from "./gift";
import { AccountInvite, rememberGuest } from "./auth";
import { ProductExtrasButton, ProductList, ProductPage, useProducts } from "./shop";

// ------------------------------------------------------------------ texts

const T: Record<string, Record<string, string>> = {
  fr: {
    levelsHint: "Une date par niveau. Votre place est gardée à chaque date choisie, en un seul paiement.", later: "À fixer plus tard", noLevelDate: "Pas encore de date : à fixer plus tard.", includes: "Comprend", save: "vous économisez", nextDate: "prochaine date", noDate: "pas encore de date", pickOne: "Choisissez au moins une date.", toFix: "Date à fixer", setDate: "Choisir cette date", dateSet: "C'est noté : votre place est gardée.", bookPack: "Réserver",
    service: "Prestation", price: "Formule", change: "Changer", goPrices: "Tarifs et réservation", mode: "Comment", place: "Où", slot: "Quand", you: "Vos coordonnées", pay: "Paiement",
    onsite: "Sur place", online: "En ligne (visio)", home: "À domicile", distance: "À distance", tabSlot: "Choisir un créneau", tabCallback: "Être rappelé(e)", callbackHint: "Laissez vos coordonnées : nous vous rappelons pour fixer le moment ensemble.", callbackSend: "Demander à être rappelé(e)", callbackDone: "Demande envoyée : nous vous rappelons très vite.", more: "En savoir plus", nextDates: "Prochaines dates", noDates: "Pas de date prévue pour le moment.", notifyDates: "Me prévenir des prochaines dates", prices: "Tarifs", with: "avec", min: "min", from: "à partir de",
    firstName: "Prénom", lastName: "Nom", email: "Email", phone: "Téléphone", message: "Message (facultatif)",
    payOnsite: "Je paie sur place", payFull: "Je paie en ligne maintenant", paySplit: "Je paie en plusieurs fois",
    today: "aujourd'hui", then: "puis", deposit: "Acompte", first: "Premier versement", due: "Échéance", before: "au plus tard le",
    book: "Réserver", bookPay: "Réserver et payer", noSlot: "Aucun créneau disponible pour le moment.", contact: "Nous contacter",
    pickSlot: "Choisissez un créneau.", taken: "Ce créneau vient d'être pris : choisissez-en un autre.", error: "Une erreur est survenue, réessayez.",
    required: "Champ obligatoire", badEmail: "Email invalide", placesLeft: "{n} place(s) restante(s)", full: "Complet",
    done: "C'est réservé !", doneText: "Un email de confirmation vous a été envoyé.", doneOnsite: "Le paiement se fait sur place.", home2: "Retour à l'accueil",
    mine: "Mes réservations", none: "Aucune réservation pour le moment.", upcoming: "À venir", past: "Passées",
    paid: "Payé", of: "sur", rest: "Reste à payer", payNext: "Payer l'échéance", payAll: "Tout régler", cancel: "Annuler la réservation",
    cancelAsk: "Annuler cette réservation ?", cancelled: "Réservation annulée", tooLate: "Il est trop tard pour annuler en ligne : contactez-nous.",
    s_pending: "Paiement en attente", s_confirmed: "Confirmée", s_partial: "Paiement en cours", s_paid: "Payée", s_done: "Terminée", s_cancelled: "Annulée",
    late: "En retard", session: "Groupe", appointment: "Rendez-vous",
    giftPaid: "Payé avec la carte cadeau", giftRefused: "Cette carte cadeau ne peut pas être utilisée (déjà utilisée ou expirée).", payGift: "Payer avec une carte cadeau", useGift: "Utiliser sur cette réservation",
  },
  en: {
    levelsHint: "One date per level. Your place is kept on each date you choose, with a single payment.", later: "To be set later", noLevelDate: "No date yet: to be set later.", includes: "Includes", save: "you save", nextDate: "next date", noDate: "no date yet", pickOne: "Choose at least one date.", toFix: "Date to be set", setDate: "Choose this date", dateSet: "Done: your place is kept.", bookPack: "Book",
    service: "Service", price: "Option", change: "Change", goPrices: "Prices and booking", mode: "How", place: "Where", slot: "When", you: "Your details", pay: "Payment",
    onsite: "In person", online: "Online (video)", home: "At home", distance: "Remote", tabSlot: "Choose a slot", tabCallback: "Call me back", callbackHint: "Leave your details: we call you back to set a time together.", callbackSend: "Ask to be called back", callbackDone: "Request sent: we will call you back very soon.", more: "Learn more", nextDates: "Next dates", noDates: "No date planned yet.", notifyDates: "Tell me about the next dates", prices: "Prices", with: "with", min: "min", from: "from",
    firstName: "First name", lastName: "Last name", email: "Email", phone: "Phone", message: "Message (optional)",
    payOnsite: "I pay on site", payFull: "I pay online now", paySplit: "I pay in several instalments",
    today: "today", then: "then", deposit: "Deposit", first: "First payment", due: "Instalment", before: "by",
    book: "Book", bookPay: "Book and pay", noSlot: "No slot available at the moment.", contact: "Contact us",
    pickSlot: "Choose a slot.", taken: "This slot was just taken: choose another one.", error: "Something went wrong, try again.",
    required: "Required", badEmail: "Invalid email", placesLeft: "{n} place(s) left", full: "Full",
    done: "You're booked!", doneText: "A confirmation email has been sent to you.", doneOnsite: "Payment is made on site.", home2: "Back to home",
    mine: "My bookings", none: "No booking yet.", upcoming: "Upcoming", past: "Past",
    paid: "Paid", of: "of", rest: "Left to pay", payNext: "Pay the instalment", payAll: "Pay everything", cancel: "Cancel the booking",
    cancelAsk: "Cancel this booking?", cancelled: "Booking cancelled", tooLate: "It is too late to cancel online: contact us.",
    s_pending: "Payment pending", s_confirmed: "Confirmed", s_partial: "Being paid", s_paid: "Paid", s_done: "Done", s_cancelled: "Cancelled",
    late: "Overdue", session: "Group", appointment: "Appointment",
    giftPaid: "Paid with the gift card", giftRefused: "This gift card cannot be used (already used or expired).", payGift: "Pay with a gift card", useGift: "Use it on this booking",
  },
  nl: {
    levelsHint: "Eén datum per niveau. Uw plaats wordt bij elke gekozen datum bewaard, met één betaling.", later: "Later te bepalen", noLevelDate: "Nog geen datum: later te bepalen.", includes: "Omvat", save: "u bespaart", nextDate: "volgende datum", noDate: "nog geen datum", pickOne: "Kies minstens één datum.", toFix: "Datum te bepalen", setDate: "Deze datum kiezen", dateSet: "Genoteerd: uw plaats is bewaard.", bookPack: "Reserveren",
    service: "Dienst", price: "Formule", change: "Wijzigen", goPrices: "Prijzen en reservatie", mode: "Hoe", place: "Waar", slot: "Wanneer", you: "Uw gegevens", pay: "Betaling",
    onsite: "Ter plaatse", online: "Online (video)", home: "Aan huis", distance: "Op afstand", tabSlot: "Kies een tijdstip", tabCallback: "Bel me terug", callbackHint: "Laat uw gegevens achter: we bellen u terug om samen een moment te kiezen.", callbackSend: "Vraag om teruggebeld te worden", callbackDone: "Aanvraag verzonden: we bellen u snel terug.", more: "Meer weten", nextDates: "Volgende data", noDates: "Nog geen datum gepland.", notifyDates: "Verwittig me bij nieuwe data", prices: "Tarieven", with: "met", min: "min", from: "vanaf",
    firstName: "Voornaam", lastName: "Naam", email: "E-mail", phone: "Telefoon", message: "Bericht (optioneel)",
    payOnsite: "Ik betaal ter plaatse", payFull: "Ik betaal nu online", paySplit: "Ik betaal in meerdere keren",
    today: "vandaag", then: "daarna", deposit: "Voorschot", first: "Eerste betaling", due: "Termijn", before: "uiterlijk op",
    book: "Reserveren", bookPay: "Reserveren en betalen", noSlot: "Momenteel geen vrij tijdstip.", contact: "Contacteer ons",
    pickSlot: "Kies een tijdstip.", taken: "Dit tijdstip is net genomen: kies een ander.", error: "Er ging iets mis, probeer opnieuw.",
    required: "Verplicht veld", badEmail: "Ongeldig e-mailadres", placesLeft: "Nog {n} plaats(en)", full: "Volzet",
    done: "Gereserveerd!", doneText: "U ontving een bevestigingsmail.", doneOnsite: "U betaalt ter plaatse.", home2: "Terug naar home",
    mine: "Mijn reservaties", none: "Nog geen reservatie.", upcoming: "Komend", past: "Voorbij",
    paid: "Betaald", of: "van", rest: "Nog te betalen", payNext: "Termijn betalen", payAll: "Alles betalen", cancel: "Reservatie annuleren",
    cancelAsk: "Deze reservatie annuleren?", cancelled: "Reservatie geannuleerd", tooLate: "Online annuleren kan niet meer: contacteer ons.",
    s_pending: "Betaling in afwachting", s_confirmed: "Bevestigd", s_partial: "Betaling bezig", s_paid: "Betaald", s_done: "Afgerond", s_cancelled: "Geannuleerd",
    late: "Te laat", session: "Groep", appointment: "Afspraak",
    giftPaid: "Betaald met de cadeaubon", giftRefused: "Deze cadeaubon kan niet gebruikt worden (al gebruikt of verlopen).", payGift: "Betalen met een cadeaubon", useGift: "Gebruiken voor deze reservatie",
  },
};
function useT() {
  const { lang } = useContent();
  return (k: string) => (T[lang] ?? T.en)[k] ?? T.fr[k] ?? k;
}

// ------------------------------------------------------------------ types and helpers

export type BookingPrice = { id: string; service_id: string; label: string; amount_cents: number; deposit_cents: number | null; installments: number; sort_order: number; /** Groups these other prices of the same service (a full course): one date each, one payment. */ includes?: string[]; /** « 2 jours »: how long this one lasts (empty = the service's own). */ duration_label?: string | null };
export type BookingService = {
  id: string; title: string; slug: string | null; summary: string | null; image_url: string | null; duration_min: number;
  kind: "appointment" | "session"; modes: string[]; places: string[]; deposit_cents: number | null; is_published: boolean; sort_order: number;
  /** Group shown together (« Soins », « Formations »…); body = the long text of its page; duration_label e.g. « 2 week-ends ». */
  category?: string | null; body?: string | null; duration_label?: string | null;
  /** How it is paid: onsite, online or both (empty = the setting booking.payment). */
  payment?: "onsite" | "online" | "both" | null;
  prices: BookingPrice[];
  /** Former addresses, and the service it was brought into (« Réunir »). */
  old_slugs?: string[]; merged_into?: string | null;
};
export type SlotDate = { label?: string; starts_at: string; ends_at: string };
export type OpenSlot = { id: string; service_id: string | null; price_id: string | null; starts_at: string; ends_at: string; location: string | null; is_online: boolean; capacity: number; places_left: number; /** A course on several dates: each of them. */ sessions?: SlotDate[] | null; co_host?: string | null };
type PlanItem = { date: string; amount_cents: number };

export const money = (cents: number, lang = "fr") => new Intl.NumberFormat(lang, { style: "currency", currency: "EUR" }).format((cents || 0) / 100);
const dayIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const fmtDay = (s: string, lang: string) => new Date(s.length === 10 ? s + "T12:00:00" : s).toLocaleDateString(lang, { weekday: "long", day: "numeric", month: "long" });
const fmtShort = (s: string, lang: string) => new Date(s.length === 10 ? s + "T12:00:00" : s).toLocaleDateString(lang, { day: "numeric", month: "long", year: "numeric" });
const fmtTime = (s: string, lang: string) => new Date(s).toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" });
const fmtDateTime = (s: string, lang: string) => `${fmtDay(s, lang)} · ${fmtTime(s, lang)}`;
const lasts = (s: { starts_at: string; ends_at: string }) => +new Date(s.ends_at) - +new Date(s.starts_at) > 16 * 3600e3;
/** With its last day and its hours: « samedi 3 avril → dimanche 4 avril · 09:00 – 17:00 ». */
const stepsOf = (s?: { sessions?: SlotDate[] | null } | null) => (Array.isArray(s?.sessions) ? s!.sessions! : []);
/** The first date alone: what a reminder, a calendar or an email is about. */
const firstOf = (s: { starts_at: string; ends_at: string; sessions?: SlotDate[] | null }) => stepsOf(s)[0] ?? s;
const DATES: Record<string, string> = { fr: "{n} dates, du {a} au {b}", en: "{n} dates, from {a} to {b}", nl: "{n} data, van {a} tot {b}" };
export const fmtSpan = (s: { starts_at: string; ends_at?: string; sessions?: SlotDate[] | null }, lang: string): string =>
  stepsOf(s).length > 1 && s.ends_at ? (DATES[lang] ?? DATES.fr).replace("{n}", String(stepsOf(s).length)).replace("{a}", fmtShort(s.starts_at, lang)).replace("{b}", fmtShort(s.ends_at, lang))
  : !s.ends_at ? fmtDateTime(s.starts_at, lang) : `${fmtDay(s.starts_at, lang)}${lasts(s as OpenSlot) ? ` → ${fmtDay(s.ends_at, lang)}` : ""} · ${fmtTime(s.starts_at, lang)} – ${fmtTime(s.ends_at, lang)}`;

const PROGRAM: Record<string, [string, string]> = { fr: ["Voir les {n} dates", "Voir moins"], en: ["See the {n} dates", "See less"], nl: ["Bekijk de {n} data", "Minder tonen"] };
/** The dates of a course that has several (« Week-end 1 : samedi 6 mars → dimanche 7 mars »); nothing for the others. */
export function SlotProgram({ slot, open, className }: { slot?: { sessions?: SlotDate[] | null } | null; /** All the dates at once. */ open?: boolean; className?: string }) {
  const { lang } = useContent();
  const [all, setAll] = useState(Boolean(open));
  const list = stepsOf(slot);
  if (list.length < 2) return null;
  const w = PROGRAM[lang] ?? PROGRAM.fr;
  const short = list.length > 4 && !all;
  return (
    <div className={cn("space-y-1 text-sm normal-case", className)}>
      <ol className="space-y-1.5 border-l-2 border-[var(--brand)]/30 pl-3">
        {(short ? list.slice(0, 3) : list).map((d, i) => (
          <li key={i} className="min-w-0 break-words text-neutral-700 dark:text-neutral-300">
            {d.label && <span className="font-semibold text-neutral-900 dark:text-neutral-100">{d.label} : </span>}{fmtSpan(d, lang)}
          </li>
        ))}
      </ol>
      {list.length > 4 && !open && <button type="button" className="min-h-9 font-medium text-[var(--brand)] underline underline-offset-4" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setAll(!all); }}>{all ? w[1] : w[0].replace("{n}", String(list.length))}</button>}
    </div>
  );
}

/** Loads the published services with their prices (sorted). */
export function useServices() {
  const { supabase } = useContent();
  return useData<BookingService[]>("booking:services", async () => {
    if (!supabase) return { data: [], error: null };
    const { data, error } = await supabase.from("usin_services").select("*, prices:usin_service_prices(*)").order("sort_order").order("created_at");
    // A service brought into another one is no longer shown on its own (its address leads there: useServiceAt).
    const list = ((data ?? []) as BookingService[]).filter((s) => !s.merged_into).map((s) => ({ ...s, prices: [...(s.prices ?? [])].sort((a, b) => a.sort_order - b.sort_order || a.amount_cents - b.amount_cents) }));
    return { data: list, error };
  });
}

/** A price that groups others: what it includes, and what it saves (null for an ordinary price). */
export function packOf(prices: BookingPrice[], p?: BookingPrice | null): { levels: BookingPrice[]; saving: number } | null {
  const levels = p?.includes?.length ? prices.filter((x) => x.id !== p.id && p.includes!.includes(x.id)) : [];
  return p && levels.length ? { levels, saving: Math.max(0, levels.reduce((t, x) => t + x.amount_cents, 0) - p.amount_cents) } : null;
}
/** « Comprend : Niveau 1, Niveau 2 · vous économisez 85 € » under the name of a pack. */
export function PackLine({ prices, price, className }: { prices: BookingPrice[]; price: BookingPrice; className?: string }) {
  const t = useT();
  const { lang } = useContent();
  const pack = packOf(prices, price);
  if (!pack) return null;
  return (
    <span className={cn("block text-sm font-normal text-neutral-600 dark:text-neutral-400", className)}>
      {t("includes")} : {pack.levels.map((x) => x.label).join(", ")}
      {pack.saving > 0 && <span className="font-semibold text-green-700 dark:text-green-400"> · {t("save")} {money(pack.saving, lang)}</span>}
    </span>
  );
}
/** Name of a booked price: « Reiki Usui – Cursus complet » (never the same words twice). */
const fullName = (title: string, label?: string | null) => (label && label !== title ? `${title} – ${label}` : title);

/**
 * The service of an address, even a former one: address changed, or service brought into another (then price = the one
 * it became). moved: the page should lead to the current address (serviceUrl).
 */
export function useServiceAt(slug: string): { service?: BookingService; price?: string; moved: boolean; loading: boolean } {
  const { supabase } = useContent();
  const services = useServices();
  const all = services.data ?? [];
  const direct = all.find((x) => x.slug === slug || x.id === slug);
  const renamed = direct ? undefined : all.find((x) => x.old_slugs?.includes(slug));
  const search = Boolean(slug && supabase && services.data && !direct && !renamed);
  const q = useData<{ id: string; slug: string | null; old_slugs?: string[]; merged_into: string | null; merged?: { prices?: { id: string }[] } | null }[]>(search ? "booking:moves" : null, async () => {
    const { data, error } = await supabase!.from("usin_services").select("id, slug, old_slugs, merged_into, merged").not("merged_into", "is", null).limit(500);
    return { data: error ? [] : data ?? [], error: null };
  });
  if (direct || renamed || !slug) return { service: direct ?? renamed, moved: Boolean(renamed), loading: services.loading };
  const from = (q.data ?? []).find((x) => x.slug === slug || x.id === slug || x.old_slugs?.includes(slug));
  const service = from && all.find((x) => x.id === from.merged_into);
  return { service, price: service?.prices.find((p) => p.id === from?.merged?.prices?.[0]?.id)?.id, moved: Boolean(service), loading: services.loading || (search && q.loading) };
}

export type BookingCategory = {
  id: string; key: string; slug: string; old_slugs: string[]; label: string; intro: string | null; image_url: string | null; path: string | null;
  seo_title: string | null; seo_description: string | null; is_published: boolean; sort_order: number;
};

/** The categories managed in « Catégories » (sorted): renamed, hidden or added by the manager, never written in the code. */
export function useCategories() {
  const { supabase } = useContent();
  return useData<BookingCategory[]>("booking:categories", async () => {
    if (!supabase) return { data: [], error: null };
    const { data } = await supabase.from("usin_service_categories").select("*").order("sort_order").order("label");
    return { data: data ?? [], error: null };
  });
}

/** Address of a category page: its own page (path, e.g. /soins) or the automatic one (base/slug). */
export const categoryUrl = (c: Pick<BookingCategory, "path" | "slug">, base = "/prestations") => c.path || `${base}/${c.slug}`;
/** Address of a service page: under its category (so renaming or moving keeps one clear address per service). */
export function serviceUrl(s: Pick<BookingService, "slug" | "id" | "category">, categories: BookingCategory[] = [], base = "/prestations") {
  const c = categories.find((x) => x.key === s.category);
  return `${c ? categoryUrl(c, base) : base}/${s.slug || s.id}`;
}
/** Links for a menu: the published categories, in their order (a category added in Gestion appears by itself). */
export function useCategoryLinks(base = "/prestations") {
  const cats = useCategories();
  return (cats.data ?? []).filter((c) => c.is_published).map((c) => ({ label: c.label, to: categoryUrl(c, base), key: c.key }));
}

/** Same plan as the database (usin_bk_plan): first payment, then the balance spread until N days before the date. */
export function computePlan(total: number, deposit: number, installments: number, startsAt: string, balanceDays = 7): { first: number; firstIsDeposit: boolean; plan: PlanItem[] } | null {
  const n = Math.max(1, Math.min(3, installments || 1));
  const dep = deposit > 0 && deposit < total ? deposit : 0;
  if (!total || (!dep && n === 1)) return null;
  const first = dep || Math.ceil(total / n);
  const parts = dep ? n : n - 1;
  const rest = total - first;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const s = new Date(startsAt);
  const start = new Date(s.getFullYear(), s.getMonth(), s.getDate());
  const due = Math.max(+today + 86400e3, +start - Math.max(0, balanceDays) * 86400e3);
  const span = Math.round((due - +today) / 86400e3);
  const plan = Array.from({ length: parts }, (_, i) => ({
    date: dayIso(new Date(+today + Math.round((span * (i + 1)) / parts) * 86400e3)),
    amount_cents: i < parts - 1 ? Math.floor(rest / parts) : rest - Math.floor(rest / parts) * (parts - 1),
  }));
  return { first, firstIsDeposit: Boolean(dep), plan };
}

/** The schedule: first payment then each instalment, ticked when covered by what was paid. */
export function PaymentSchedule({ total, plan, paid, firstLabel }: { total: number; plan: PlanItem[]; paid?: number; firstLabel: string }) {
  const t = useT();
  const { lang } = useContent();
  const first = total - plan.reduce((s, p) => s + p.amount_cents, 0);
  const rows = [{ label: firstLabel, date: null as string | null, amount: first }, ...plan.map((p, i) => ({ label: `${t("due")} ${i + 1}/${plan.length}`, date: p.date, amount: p.amount_cents }))];
  const today = dayIso(new Date());
  let cum = 0;
  return (
    <ol className="divide-y divide-neutral-200 rounded-2xl border border-neutral-200 text-sm dark:divide-neutral-800 dark:border-neutral-800">
      {rows.map((r, i) => {
        cum += r.amount;
        const done = paid != null && paid >= cum;
        const late = paid != null && !done && Boolean(r.date && r.date < today);
        return (
          <li key={i} className="flex items-center gap-3 px-4 py-2.5">
            <span className={cn("grid size-6 shrink-0 place-items-center rounded-full", done ? "bg-green-600 text-white" : late ? "bg-red-600 text-white" : "bg-neutral-200 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300")}>
              {done ? <Check className="size-3.5" /> : late ? <AlertCircle className="size-3.5" /> : <Clock className="size-3.5" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-medium text-neutral-900 dark:text-neutral-100">{r.label}</span>
              <span className={cn("block text-xs", late ? "text-red-600" : "text-neutral-600 dark:text-neutral-400")}>
                {r.date ? `${t("before")} ${fmtShort(r.date, lang)}` : paid != null ? (done ? t("paid") : "") : t("today")}
                {late ? ` · ${t("late")}` : ""}
              </span>
            </span>
            <span className="shrink-0 font-semibold text-neutral-900 dark:text-neutral-100">{money(r.amount, lang)}</span>
          </li>
        );
      })}
    </ol>
  );
}

function Choice({ on, onClick, title, sub, icon }: { on: boolean; onClick: () => void; title: ReactNode; sub?: ReactNode; icon?: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cn(
        "flex min-h-12 w-full min-w-0 items-start gap-3 rounded-2xl border p-3.5 text-left transition active:scale-[0.99]",
        on ? "border-[var(--brand)] bg-[var(--brand)]/10 ring-1 ring-[var(--brand)]" : "border-neutral-200 hover:border-[var(--brand)]/50 dark:border-neutral-800",
      )}
    >
      {icon && <span className={cn("mt-0.5 shrink-0", on ? "text-[var(--brand)]" : "text-neutral-500")}>{icon}</span>}
      <span className="min-w-0">
        <span className="block break-words font-semibold text-neutral-900 dark:text-neutral-100">{title}</span>
        {sub && <span className="block break-words text-sm text-neutral-600 dark:text-neutral-400">{sub}</span>}
      </span>
    </button>
  );
}

/** A reminder before each date of a course, or the only one of an appointment. */
function remindAll(s: OpenSlot, data: Parameters<typeof scheduleReminder>[1], supabase: Parameters<typeof scheduleReminder>[2]) {
  const list = stepsOf(s);
  if (list.length < 2) return void scheduleReminder(s.starts_at, { ...data, date: s.starts_at }, supabase);
  for (const d of list) void scheduleReminder(d.starts_at, { ...data, service: [data.service, d.label].filter(Boolean).join(" – "), date: d.starts_at }, supabase);
}

/** Something already chosen on another page: read, and changed on demand. */
function Picked({ title, sub, onChange }: { title: string; sub?: string; onChange?: () => void }) {
  const t = useT();
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <span className="min-w-0">
        <span className="block break-words font-semibold text-neutral-900 dark:text-neutral-100">{title}</span>
        {sub && <span className="block text-sm text-neutral-600 dark:text-neutral-400">{sub}</span>}
      </span>
      {onChange && <button type="button" onClick={onChange} aria-label={`${t("change")} : ${title}`} className="min-h-11 shrink-0 px-1 text-sm font-medium text-[var(--brand)] underline underline-offset-4">{t("change")}</button>}
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="flex items-center gap-2.5 text-lg font-semibold text-neutral-900 dark:text-neutral-100">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--brand)] text-sm text-white">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

const MODE_ICON: Record<string, ReactNode> = { onsite: <MapPin className="size-4" />, online: <Video className="size-4" />, home: <MapPin className="size-4" />, distance: <Sparkles className="size-4" /> };

/** An option of the booking settings (on unless the manager switched it off). */
const isOn = (v: unknown) => v !== false && v !== "false";

/** Gift cards installed in this app (the gift cards block is used): the « J'ai une carte cadeau » field is offered. */
function useGiftsOn() {
  const { supabase, get } = useContent();
  return isOn(get("booking.gifts")) && (
    useData<boolean>("booking:gifts-on", async () => {
      if (!supabase) return { data: false, error: null };
      const { error } = await supabase.rpc("usin_gift_check", { p_code: "" });
      return { data: !error, error: null };
    }).data === true
  );
}

/** One date per level of a pack, in order (level 2 after level 1), or « à fixer plus tard ». */
function LevelDates({ levels, slots, value, onChange }: { levels: BookingPrice[]; slots: OpenSlot[]; value: Record<string, OpenSlot | null>; onChange: (v: Record<string, OpenSlot | null>) => void }) {
  const t = useT();
  const { lang } = useContent();
  return (
    <div className="space-y-5">
      <p className="rounded-2xl bg-[var(--brand)]/10 p-3 text-sm text-neutral-800 dark:text-neutral-200">{t("levelsHint")}</p>
      {levels.map((l, i) => {
        const before = levels.slice(0, i).map((x) => value[x.id]?.starts_at ?? "").sort().pop() ?? "";
        const list = slots.filter((s) => (!s.price_id || s.price_id === l.id) && s.starts_at > before && !levels.some((x) => x.id !== l.id && value[x.id]?.id === s.id));
        const pick = (s: OpenSlot | null) => {
          const next = { ...value, [l.id]: s };
          // The following levels come after this one.
          if (s) for (const x of levels.slice(i + 1)) if (next[x.id] && next[x.id]!.starts_at <= s.starts_at) next[x.id] = null;
          onChange(next);
        };
        return (
          <fieldset key={l.id} className="space-y-2">
            <legend className="mb-1 font-semibold text-neutral-900 dark:text-neutral-100">{l.label}{l.duration_label && <span className="font-normal text-neutral-600 dark:text-neutral-400"> · {l.duration_label}</span>}</legend>
            {list.length ? (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {list.slice(0, 12).map((s) => (
                  <Choice key={s.id} on={value[l.id]?.id === s.id} onClick={() => pick(s)} title={<span className="first-letter:uppercase">{fmtSpan(s, lang)}</span>} sub={[s.is_online ? t("online") : s.location, s.capacity > 1 ? t("placesLeft").replace("{n}", String(s.places_left)) : ""].filter(Boolean).join(" · ")} />
                ))}
                <Choice on={!value[l.id]} onClick={() => pick(null)} title={t("later")} />
                <SlotProgram slot={value[l.id]} className="sm:col-span-2" />
              </div>
            ) : (
              <p className="text-sm text-neutral-600 dark:text-neutral-400">{t("noLevelDate")}</p>
            )}
          </fieldset>
        );
      })}
    </div>
  );
}

// ------------------------------------------------------------------ public booking page

/**
 * The whole booking journey on one page: service, option, how / where, slot, details, payment.
 * <Route path="/reserver" element={<BookingPage />} />  (?prestation=slug or ?creneau=id preselect)
 * Payment: « booking.payment » setting (onsite | online | both, default onsite); deposit and instalments per price.
 */
export function BookingPage({
  contactPath = "/contact",
  aside,
  category,
  callback,
}: {
  contactPath?: string;
  aside?: ReactNode;
  /** Only the services of these categories (e.g. "soin" or ["soin", "numerologie"]). */
  category?: string | string[];
  /** « Être rappelé(e) » tab (default: setting booking.callback, on). */
  callback?: boolean;
}) {
  const t = useT();
  const { supabase, lang, user, session, get } = useContent();
  const contact = useContact();
  const [sp] = useSearchParams();
  const services = useServices();
  const cats = category === undefined ? null : Array.isArray(category) ? category : [category];
  const list = (services.data ?? []).filter((s) => s.is_published && (!cats || cats.includes(s.category ?? "")));
  const [tab, setTab] = useState<"slot" | "callback">("slot");
  const [serviceId, setServiceId] = useState("");
  // Came from the page of a service: only this one is shown, the others on demand. Its prices always stay to choose from.
  const [others, setOthers] = useState(false);
  // ?prestation= also takes a former address (service renamed, or brought into another one: its price is then chosen).
  const asked = useServiceAt(sp.get("prestation") ?? "");
  const service = list.find((s) => s.id === serviceId) ?? list.find((s) => s.id === asked.service?.id) ?? list[0];
  const [priceId, setPriceId] = useState("");
  // A pack: the date chosen for each of its prices ("" = to be set later).
  const [levels, setLevels] = useState<Record<string, OpenSlot | null>>({});
  const [mode, setMode] = useState("");
  const [place, setPlace] = useState("");
  const [slot, setSlot] = useState<OpenSlot | null>(null);
  const [day, setDay] = useState("");
  const [f, setF] = useState({ first_name: "", last_name: "", email: "", phone: "", message: "" });
  const [pay, setPay] = useState<"onsite" | "full" | "split">("onsite");
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ dates?: { label: string; slot: OpenSlot | null }[]; slot: OpenSlot | null; title: string; onsite: boolean; gift: number; callback?: boolean } | null>(null);
  const giftsOn = useGiftsOn();
  const [gift, setGift] = useState({ code: "", balance: 0 });

  useEffect(() => {
    if (user?.email) setF((x) => (x.email ? x : { ...x, email: user.email ?? "" }));
  }, [user?.email]);
  const modes = service?.modes?.length ? service.modes : ["onsite"];
  const currentMode = modes.includes(mode) ? mode : modes[0];
  const places = currentMode === "onsite" ? (service?.places ?? []).filter(Boolean) : [];
  const chosenPlace = places.length === 1 ? places[0] : places.includes(place) ? place : "";

  const slots = useData<OpenSlot[]>(`booking:slots:${service?.id ?? ""}`, async () => {
    if (!supabase || !service) return { data: [], error: null };
    const from = new Date();
    // Groups (courses, workshops) are planned long ahead.
    const to = new Date(Date.now() + (service.kind === "session" ? 400 : 120) * 86400e3);
    return supabase.rpc("usin_open_slots", { p_from: from.toISOString(), p_to: to.toISOString(), p_service: service.id });
  });
  const home = contact.address;
  const open = (slots.data ?? []).filter((s) => s.places_left > 0 && (!chosenPlace || samePlace(s.location || home, chosenPlace)));
  const prices = service?.prices ?? [];
  const datesOf = (p: BookingPrice) => open.filter((s) => !s.price_id || s.price_id === p.id);
  // The price asked for, else the first one that has a date.
  const price = prices.find((p) => p.id === priceId) ?? prices.find((p) => p.id === slot?.price_id) ?? prices.find((p) => p.id === (sp.get("tarif") || asked.price)) ?? prices.find((p) => !packOf(prices, p) && datesOf(p).length) ?? prices[0];
  const pack = packOf(prices, price);
  const oneService = Boolean(!others && asked.service && service?.id === asked.service.id);
  const shown = price && !pack ? datesOf(price) : pack ? [] : open;
  const days = useMemo(() => [...new Set(shown.map((s) => dayIso(new Date(s.starts_at))))], [shown]);
  const currentDay = days.includes(day) ? day : days[0] ?? "";

  // Preselected slot (?creneau=id): its service and day.
  useEffect(() => {
    const id = sp.get("creneau");
    const s = id && (slots.data ?? []).find((x) => x.id === id);
    if (s) {
      setSlot(s);
      setDay(dayIso(new Date(s.starts_at)));
      if (s.price_id) setLevels({ [s.price_id]: s });
    }
  }, [slots.data]);

  const total = price?.amount_cents ?? 0;
  const payment = String(service?.payment || get("booking.payment") || "onsite");
  const canOnline = (payment === "online" || payment === "both") && total > 0;
  const canOnsite = payment !== "online" || total === 0;
  const pct = Math.min(100, Math.max(0, Number(get("booking.deposit_percent")) || 0));
  const deposit = price?.deposit_cents ?? service?.deposit_cents ?? Math.round((total * pct) / 100);
  const balance = Number(orDefault(get("booking.balance_days"), "7"));
  // A pack is one payment for everything: its instalments are monthly, not tied to the date of each level.
  const packEnd = () => {
    const n = Math.max(1, Math.min(3, price?.installments ?? 1));
    const d = new Date();
    const month = d.getMonth() + Math.max(1, deposit > 0 && deposit < total ? n : n - 1);
    // The 31st, two months later: the last day of that month (as the database counts).
    const end = new Date(d.getFullYear(), month, Math.min(d.getDate(), new Date(d.getFullYear(), month + 1, 0).getDate()), 12);
    return new Date(end.getFullYear(), end.getMonth(), end.getDate() + balance, 12).toISOString();
  };
  const plan = (slot || pack) && canOnline ? computePlan(total, deposit, price?.installments ?? 1, pack ? packEnd() : slot!.starts_at, balance) : null;
  const payMode = !canOnline ? "onsite" : !canOnsite && pay === "onsite" ? "full" : pay === "split" && !plan ? "full" : pay;
  // What the card pays first (on the whole price), then what is left to pay now online.
  const giftUse = gift.code ? Math.min(gift.balance, total) : 0;
  const firstNow = payMode === "split" && plan ? plan.first : total;
  const dueNow = Math.max(0, firstNow - giftUse);

  if (services.loading) return <Skeleton className="h-96" />;
  if (!list.length) return <EmptyState title={t("noSlot")} action={<ButtonLink to={contactPath} variant="secondary">{t("contact")}</ButtonLink>} />;

  if (done)
    return (
      <Card className="mx-auto max-w-xl space-y-4 p-8 text-center">
        <CalendarCheck className="mx-auto size-14 text-[var(--brand)]" />
        <h2 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">{t("done")}</h2>
        <p className="text-neutral-700 dark:text-neutral-300">
          {done.title}
          {done.slot && !done.dates ? ` · ${fmtSpan(done.slot, lang)}` : ""}
        </p>
        {done.dates && (
          <ul className="space-y-2 text-left">
            {done.dates.map((d, i) => (
              <li key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-neutral-200 p-3 text-sm dark:border-neutral-800">
                <span className="min-w-0">
                  <span className="block font-semibold">{d.label}</span>
                  <span className="block text-neutral-600 dark:text-neutral-400">{d.slot ? fmtSpan(d.slot, lang) : t("toFix")}</span>
                </span>
                {d.slot && <AddToCalendar title={d.label} start={new Date(d.slot.starts_at)} end={new Date(firstOf(d.slot).ends_at)} dates={stepsOf(d.slot)} location={d.slot.location || home || undefined} />}
              </li>
            ))}
          </ul>
        )}
        {done.slot && !done.dates && (
          <div className="flex justify-center">
            <AddToCalendar title={done.title} start={new Date(done.slot.starts_at)} end={new Date(firstOf(done.slot).ends_at)} dates={stepsOf(done.slot)} location={done.slot.location || home || undefined} />
          </div>
        )}
        {done.gift > 0 && (
          <p className="text-sm font-medium text-green-700 dark:text-green-400">
            {t("giftPaid")} : {money(done.gift, lang)}
          </p>
        )}
        <p className="text-sm text-neutral-600 dark:text-neutral-400">{done.callback ? t("callbackDone") : `${t("doneText")} ${done.onsite ? t("doneOnsite") : ""}`}</p>
        <AccountInvite email={f.email} />
        <ButtonLink to="/" variant="secondary">
          {t("home2")}
        </ButtonLink>
      </Card>
    );

  const withCallback = callback ?? isOn(get("booking.callback"));
  const isCallback = withCallback && tab === "callback";
  const submit = async () => {
    const e: Record<string, string> = {};
    if (!f.first_name.trim()) e.first_name = t("required");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) e.email = t("badEmail");
    if (isCallback && f.phone.trim().length < 6) e.phone = t("required");
    const chosen = pack ? (pack.levels.map((l) => levels[l.id]).filter(Boolean) as OpenSlot[]).sort((a, b) => a.starts_at.localeCompare(b.starts_at)) : [];
    if (!isCallback && (pack ? !chosen.length : !slot)) e.slot = t(pack ? "pickOne" : "pickSlot");
    setErrs(e);
    if (Object.keys(e).length || !service || !supabase) return;
    if (isCallback) {
      setBusy(true);
      const { data, error } = await supabase.rpc("usin_book", {
        p_slot: null, p_service: service.id, p_price: price?.id ?? null, p_first_name: f.first_name, p_last_name: f.last_name, p_email: f.email,
        p_phone: f.phone, p_message: f.message, p_mode: currentMode, p_location: chosenPlace, p_pay: "onsite", p_gift: null,
      });
      setBusy(false);
      if (error) return setErrs({ pay: t("error") });
      notify("contact.new", { name: `${f.first_name} ${f.last_name}`.trim(), email: f.email, phone: f.phone, message: `${t("tabCallback")} · ${service.title}\n${f.message}`, reference: (data as { id: string }).id }, supabase);
      invalidate("booking:");
      setDone({ slot: null, title: service.title, onsite: false, gift: 0, callback: true });
      return;
    }
    setErrs(e);
    if (Object.keys(e).length || !service || !supabase) return;
    setBusy(true);
    // Everything that follows is about the first date.
    const first = pack ? chosen[0] : slot!;
    const where = currentMode === "onsite" ? chosenPlace || first.location || home : "";
    const { data, error } = await supabase.rpc("usin_book", {
      ...(pack ? { p_slots: Object.fromEntries(pack.levels.map((l) => [l.id, levels[l.id]?.id ?? null])) } : {}),
      p_slot: pack ? null : first.id, p_service: service.id, p_price: price?.id ?? null, p_first_name: f.first_name, p_last_name: f.last_name, p_email: f.email,
      p_phone: f.phone, p_message: f.message, p_mode: currentMode, p_location: where, p_pay: payMode, p_gift: gift.code || null,
    });
    if (error) {
      setBusy(false);
      if (/gift/i.test(error.message)) {
        setGift({ code: "", balance: 0 });
        setErrs({ pay: t("giftRefused") });
        return;
      }
      setErrs({ slot: /taken|not found/i.test(error.message) ? t("taken") : t("error") });
      invalidate("booking:slots");
      setSlot(null);
      setLevels({});
      return;
    }
    const res = data as { id: string; payment_id?: string; amount_cents?: number; label?: string; status: string; gift_cents?: number };
    const title = service.prices.length > 1 ? fullName(service.title, price?.label) : service.title;
    const planned = pack?.levels.map((l) => ({ label: l.label, slot: levels[l.id] ?? null }));
    const base = { name: `${f.first_name} ${f.last_name}`.trim(), email: f.email, phone: f.phone, service: title, reference: res.id, url: "/compte" };
    // Paid online: the booking is announced by Usin once Stripe confirms the payment (never for an abandoned payment).
    const paysOnline = res.status === "pending" && !!res.payment_id && !!res.amount_cents;
    if (!paysOnline) notify("booking.new", { ...base, date: first.starts_at, end: firstOf(first).ends_at, message: [where || (first.is_online ? t("online") : ""), ...(planned ?? []).map((d) => `${d.label} : ${d.slot ? fmtSpan(d.slot, lang) : t("toFix")}`), ...(planned ? [] : stepsOf(first).map((d) => [d.label, fmtSpan(d, lang)].filter(Boolean).join(" : "))), f.message].filter(Boolean).join("\n") }, supabase);
    if (planned) {
      // A reminder before each date; the review is asked once everything is over.
      for (const d of planned) if (d.slot) remindAll(d.slot, { ...base, service: d.label }, supabase);
      if (planned.every((d) => d.slot)) scheduleReviewRequest(chosen[chosen.length - 1].ends_at, base, supabase);
    } else {
      remindAll(first, base, supabase);
      scheduleReviewRequest(first.ends_at, base, supabase);
    }
    invalidate("booking:");
    if (res.status === "pending" && res.payment_id && res.amount_cents) {
      try {
        rememberGuest(f.email);
        await startCheckout({
          amount: res.amount_cents / 100,
          description: pack ? `${title} – ${res.label}` : `${title} – ${fmtShort(first.starts_at, "fr")} – ${res.label}`,
          reference: "bkp:" + res.payment_id,
          email: f.email,
          accessToken: session?.access_token,
        });
        return;
      } catch (err) {
        setBusy(false);
        setErrs({ pay: (err as Error).message || t("error") });
        return;
      }
    }
    setBusy(false);
    setDone({ slot: first, dates: planned, title, onsite: payMode === "onsite" && total - (res.gift_cents ?? 0) > 0, gift: res.gift_cents ?? 0 });
  };

  let n = 0;
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <Card className="min-w-0 space-y-8 p-5 sm:p-7 lg:col-span-2">
        {oneService && service && (
          <div className="rounded-2xl bg-[var(--brand)]/8 px-4">
            <Picked title={service.title} sub={service.duration_label || `${service.duration_min} ${t("min")}`} onChange={list.length > 1 ? () => setOthers(true) : undefined} />
          </div>
        )}
        {list.length > 1 && !oneService && (
          <Step n={++n} title={t("service")}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {list.map((s) => {
                const min = Math.min(...s.prices.map((p) => p.amount_cents).filter((c) => c > 0));
                return (
                  <Choice
                    key={s.id}
                    on={s.id === service?.id}
                    onClick={() => {
                      setServiceId(s.id);
                      setSlot(null);
                      setPriceId("");
                      setLevels({});
                    }}
                    icon={s.kind === "session" ? <Users className="size-5" /> : <Sparkles className="size-5" />}
                    title={s.title}
                    sub={[s.duration_label || `${s.duration_min} ${t("min")}`, Number.isFinite(min) ? `${t("from")} ${money(min, lang)}` : ""].filter(Boolean).join(" · ")}
                  />
                );
              })}
            </div>
            {service?.summary && <p className="text-sm text-neutral-600 dark:text-neutral-400">{service.summary}</p>}
          </Step>
        )}
        {service && service.prices.length > 1 && (
          <Step n={++n} title={t("price")}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {service.prices.map((p) => (
                <Choice
                  key={p.id}
                  on={p.id === price?.id}
                  onClick={() => {
                    setPriceId(p.id);
                    // The date chosen stays only if it is one of this price.
                    if (slot && (packOf(prices, p) || (slot.price_id && slot.price_id !== p.id))) setSlot(null);
                    if (slot?.price_id && packOf(prices, p)?.levels.some((l) => l.id === slot.price_id)) setLevels((x) => ({ [slot.price_id!]: slot, ...x }));
                  }}
                  title={p.label || service.title}
                  sub={
                    <>
                      <span className="font-semibold">{money(p.amount_cents, lang)}</span>
                      {p.duration_label && ` · ${p.duration_label}`}
                      {service.kind === "session" && !packOf(prices, p) && open.some((x) => x.price_id) && ` · ${datesOf(p)[0] ? `${t("nextDate")} : ${fmtShort(datesOf(p)[0].starts_at, lang)}` : t("noDate")}`}
                      <PackLine prices={prices} price={p} />
                    </>
                  }
                />
              ))}
            </div>
          </Step>
        )}
        {(modes.length > 1 || places.length > 1) && (
          <Step n={++n} title={places.length > 1 && modes.length === 1 ? t("place") : t("mode")}>
            {modes.length > 1 && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {modes.map((m) => (
                  <Choice key={m} on={m === currentMode} onClick={() => setMode(m)} icon={MODE_ICON[m]} title={t(m)} />
                ))}
              </div>
            )}
            {places.length > 1 && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {places.map((p) => (
                  <Choice
                    key={p}
                    on={p === chosenPlace}
                    onClick={() => {
                      setPlace(p);
                      setSlot(null);
                    }}
                    icon={<MapPin className="size-4" />}
                    title={p}
                  />
                ))}
              </div>
            )}
          </Step>
        )}
        {withCallback && service?.kind !== "session" && (
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-neutral-100 p-1 dark:bg-neutral-800">
            {(["slot", "callback"] as const).map((k) => (
              <button key={k} type="button" onClick={() => setTab(k)} aria-pressed={tab === k} className={cn("min-h-11 rounded-xl px-3 text-sm font-semibold transition", tab === k ? "bg-white text-[var(--brand)] shadow dark:bg-neutral-900" : "text-neutral-600 dark:text-neutral-300")}>
                {t(k === "slot" ? "tabSlot" : "tabCallback")}
              </button>
            ))}
          </div>
        )}
        {isCallback ? (
          <p className="rounded-2xl bg-[var(--brand)]/10 p-4 text-sm text-neutral-800 dark:text-neutral-200">{t("callbackHint")}</p>
        ) : (
        <Step n={++n} title={t("slot")}>
          {slots.loading ? (
            <Skeleton className="h-32" />
          ) : pack ? (
            <LevelDates levels={pack.levels} slots={open} value={levels} onChange={setLevels} />
          ) : !shown.length ? (
            <EmptyState title={t("noSlot")} action={<ButtonLink to={contactPath} variant="secondary">{t("contact")}</ButtonLink>} />
          ) : (
            <div className="space-y-4">
              <div className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1">
                {days.map((d) => {
                  const date = new Date(d + "T12:00:00");
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDay(d)}
                      className={cn(
                        "flex min-w-16 shrink-0 snap-start flex-col items-center rounded-2xl border px-3 py-2 transition",
                        d === currentDay ? "border-[var(--brand)] bg-[var(--brand)] text-white" : "border-neutral-200 text-neutral-800 dark:border-neutral-800 dark:text-neutral-200",
                      )}
                    >
                      <span className="text-xs uppercase opacity-80">{date.toLocaleDateString(lang, { weekday: "short" })}</span>
                      <span className="text-lg font-bold leading-tight">{date.getDate()}</span>
                      <span className="text-xs opacity-80">{date.toLocaleDateString(lang, { month: "short" })}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-sm font-medium capitalize text-neutral-700 dark:text-neutral-300">{currentDay && fmtDay(currentDay, lang)}</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
                {shown
                  .filter((s) => dayIso(new Date(s.starts_at)) === currentDay)
                  .map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSlot(s)}
                      className={cn(
                        "min-h-12 min-w-0 rounded-xl border px-3 py-2 text-left transition active:scale-95",
                        slot?.id === s.id ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)] ring-1 ring-[var(--brand)]" : "border-neutral-200 text-neutral-800 dark:border-neutral-800 dark:text-neutral-200",
                      )}
                    >
                      <span className="block font-semibold">{fmtTime(s.starts_at, lang)}</span>
                      {s.capacity > 1 && <span className="block text-xs opacity-75">{t("placesLeft").replace("{n}", String(s.places_left))}</span>}
                      {s.location && !chosenPlace && <span className="block truncate text-xs opacity-75">{s.location}</span>}
                    </button>
                  ))}
              </div>
              <SlotProgram slot={slot} open className="rounded-2xl bg-[var(--brand)]/8 p-4" />
            </div>
          )}
          {errs.slot && <p className="text-sm text-red-600">{errs.slot}</p>}
        </Step>
        )}
        <Step n={++n} title={t("you")}>
          <FormGrid>
            <Field label={t("firstName")} error={errs.first_name}>
              <Input autoComplete="given-name" value={f.first_name} onChange={(e) => setF({ ...f, first_name: e.target.value })} />
            </Field>
            <Field label={t("lastName")}>
              <Input autoComplete="family-name" value={f.last_name} onChange={(e) => setF({ ...f, last_name: e.target.value })} />
            </Field>
            <Field label={t("email")} error={errs.email}>
              <Input type="email" inputMode="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
            </Field>
            <Field label={t("phone")} error={errs.phone}>
              <Input type="tel" inputMode="tel" autoComplete="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
            </Field>
          </FormGrid>
          <Field label={t("message")}>
            <Textarea maxLength={2000} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
          </Field>
        </Step>
        {!isCallback && (canOnline || (giftsOn && total > 0)) && (
          <Step n={++n} title={t("pay")}>
            <div className="space-y-3">
              {giftsOn && total > 0 && <GiftCodeField value={gift.code} total={total} onChange={(code, balance) => setGift({ code, balance })} />}
              {canOnline && canOnsite && <Choice on={payMode === "onsite"} onClick={() => setPay("onsite")} title={t("payOnsite")} sub={money(total, lang)} />}
              {canOnline && <Choice on={payMode === "full"} onClick={() => setPay("full")} title={t("payFull")} sub={money(Math.max(0, total - giftUse), lang)} />}
              {canOnline && plan && plan.first > giftUse && (
                <Choice
                  on={payMode === "split"}
                  onClick={() => setPay("split")}
                  title={t("paySplit")}
                  sub={`${plan.firstIsDeposit ? t("deposit") : t("first")} ${money(plan.first, lang)} ${t("today")}, ${t("then")} ${plan.plan.length} × ${money(plan.plan[0].amount_cents, lang)}`}
                />
              )}
              {payMode === "split" && plan && <PaymentSchedule total={total} plan={plan.plan} firstLabel={plan.firstIsDeposit ? t("deposit") : t("first")} />}
            </div>
          </Step>
        )}
        {errs.pay && <p className="text-sm text-red-600">{errs.pay}</p>}
        <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-20 -mx-5 border-t border-neutral-200 bg-white/95 px-5 py-3 sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0 md:bottom-0 dark:border-neutral-800 dark:bg-neutral-900/95 sm:dark:bg-transparent">
          <Button size="lg" className="w-full sm:w-auto" loading={busy} onClick={submit}>
            {isCallback ? t("callbackSend") : payMode === "onsite" || dueNow === 0 ? t("book") : `${t("bookPay")} ${money(dueNow, lang)}`}
          </Button>
        </div>
      </Card>
      <StickyColumn>
        {service && (
          <Card className="space-y-2 p-5">
            <p className="font-semibold text-neutral-900 dark:text-neutral-100">{service.title}</p>
            <p className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
              <Clock className="size-4 shrink-0" />
              {price?.duration_label || service.duration_label || `${service.duration_min} ${t("min")}`}
            </p>
            {service.prices.length > 1 && price?.label && price.label !== service.title && <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">{price.label}</p>}
            {pack
              ? pack.levels.map((l) => (
                  <p key={l.id} className="flex items-start gap-2 text-sm text-neutral-600 dark:text-neutral-400">
                    <CalendarDays className="mt-0.5 size-4 shrink-0" />
                    <span className="min-w-0">{l.label} : {levels[l.id] ? fmtSpan(levels[l.id]!, lang) : t("later").toLowerCase()}</span>
                  </p>
                ))
              : slot && (
              <p className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
                <CalendarDays className="size-4 shrink-0" />
                {fmtSpan(slot, lang)}
              </p>
            )}
            {!pack && (chosenPlace || slot?.location) && currentMode === "onsite" && (
              <p className="flex items-start gap-2 break-words text-sm text-neutral-600 dark:text-neutral-400">
                <MapPin className="mt-0.5 size-4 shrink-0" />
                {chosenPlace || slot?.location}
              </p>
            )}
            {total > 0 && <p className="pt-1 text-xl font-bold text-[var(--brand)]">{money(total, lang)}</p>}
          </Card>
        )}
        {aside}
      </StickyColumn>
    </div>
  );
}

const fromPrice = (s: BookingService) => {
  const c = s.prices.map((p) => p.amount_cents).filter((x) => x > 0);
  return c.length ? Math.min(...c) : 0;
};

/**
 * Services of one or several categories as cards (photo, summary, duration, price « à partir de »), each opening its page.
 * <ServiceList category="soin" path={(s) => "/soins/" + s.slug} />
 */
export function ServiceList({ category, path, limit = 50, base = "/prestations" }: { category?: string | string[]; path?: (s: BookingService) => string; limit?: number; base?: string }) {
  const t = useT();
  const { lang } = useContent();
  const services = useServices();
  const categories = useCategories();
  const hrefOf = path ?? ((s: BookingService) => serviceUrl(s, categories.data ?? [], base));
  const cats = category === undefined ? null : Array.isArray(category) ? category : [category];
  const list = (services.data ?? []).filter((s) => s.is_published && (!cats || cats.includes(s.category ?? ""))).slice(0, limit);
  if (services.loading) return <Skeleton className="h-48" />;
  if (!list.length) return <EmptyState title={t("noDates")} />;
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {list.map((s) => (
        <a key={s.id} href={hrefOf(s)} className="group flex min-w-0 flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white transition hover:shadow-lg dark:border-neutral-800 dark:bg-neutral-900">
          {s.image_url && <img src={s.image_url} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover transition group-hover:scale-[1.02]" />}
          <div className="flex flex-1 flex-col gap-2 p-5">
            <p className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">{s.title}</p>
            {s.summary && <p className="line-clamp-3 text-sm text-neutral-600 dark:text-neutral-400">{s.summary}</p>}
            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2 text-sm">
              <span className="flex items-center gap-1.5 text-neutral-600 dark:text-neutral-400">
                <Clock className="size-4" />
                {s.duration_label || `${s.duration_min} ${t("min")}`}
              </span>
              {fromPrice(s) > 0 && <span className="font-semibold text-[var(--brand)]">{t("from")} {money(fromPrice(s), lang)}</span>}
            </div>
            <span className="text-sm font-medium text-[var(--brand)]">{t("more")} →</span>
          </div>
        </a>
      ))}
    </div>
  );
}

/**
 * The page of one service: photo, text, prices, how / where, next dates (groups) or « Réserver », and « Me prévenir des
 * prochaines dates » when none is planned. <Route path="/prestations/:slug" element={<ServicePage />} />
 */
export function ServicePage({ slug: given, bookPath = "/reserver", base = "/prestations" }: { slug?: string; bookPath?: string; base?: string }) {
  const t = useT();
  const { supabase, lang, get } = useContent();
  const params = useParams();
  const slug = given ?? params.slug ?? "";
  const services = useServices();
  const categories = useCategories();
  const at = useServiceAt(slug);
  const s = at.service;
  useSeo({ title: s?.title, description: plainText(s?.summary || s?.body).slice(0, 160) || undefined });
  const dates = useData<OpenSlot[]>(`booking:dates:${s?.id ?? ""}`, async () => {
    if (!supabase || !s || s.kind !== "session") return { data: [], error: null };
    return supabase.rpc("usin_open_slots", { p_from: new Date().toISOString(), p_to: new Date(Date.now() + 365 * 86400e3).toISOString(), p_service: s.id });
  });
  if (at.loading || categories.loading) return <Skeleton className="h-96" />;
  if (!s || !s.is_published) return <EmptyState title={t("noSlot")} action={<ButtonLink to={bookPath}>{t("book")}</ButtonLink>} />;
  // A service moved to another category, or a category given a new address: the old address leads to the right page.
  const right = serviceUrl(s, categories.data ?? [], base);
  if (at.moved) return <Navigate to={params.category !== undefined || !given ? right : `${base}/${s.slug || s.id}`} replace />;
  if (params.category !== undefined && typeof window !== "undefined" && window.location.pathname !== right) return <Navigate to={right} replace />;
  const book = `${bookPath}?prestation=${encodeURIComponent(s.slug || s.id)}`;
  const upcoming = (dates.data ?? []).filter((d) => d.service_id === s.id);
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
      <div className="min-w-0 space-y-5 lg:col-span-3">
        {s.image_url && <img src={s.image_url} alt="" className="aspect-[16/10] w-full rounded-3xl object-cover" />}
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl dark:text-neutral-100">{s.title}</h1>
        {s.summary && <p className="text-lg text-neutral-700 dark:text-neutral-300">{s.summary}</p>}
        {String(s.body ?? "").length > 400 && <ToColumn>{t("goPrices")}</ToColumn>}
        {s.body && (
          <Paragraphs text={s.body} className="leading-relaxed text-neutral-700 dark:text-neutral-300 [&>p+p]:!mt-3" />
        )}
      </div>
      <StickyColumn className="lg:col-span-2">
        <Card className="space-y-4 p-5">
          <p className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
            <Clock className="size-4" />
            {s.duration_label || `${s.duration_min} ${t("min")}`}
          </p>
          {s.modes.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {s.modes.map((m) => (
                <Badge key={m} tone="neutral">
                  {t(m)}
                </Badge>
              ))}
            </div>
          )}
          {s.places.filter(Boolean).length > 0 && (
            <ul className="space-y-1 text-sm text-neutral-700 dark:text-neutral-300">
              {s.places.filter(Boolean).map((p) => (
                <li key={p} className="flex items-start gap-1.5 break-words">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-[var(--brand)]" />
                  {p}
                </li>
              ))}
            </ul>
          )}
          {s.prices.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-sm font-semibold">{t("prices")}</p>
              {s.prices.map((p) => (
                <div key={p.id} className="flex justify-between gap-3 text-sm">
                  <div className="min-w-0 space-y-1.5">
                    <span>{p.label || s.title}{p.duration_label && <span className="text-neutral-600 dark:text-neutral-400"> · {p.duration_label}</span>}</span>
                    <PackLine prices={s.prices} price={p} />
                    {s.kind === "session" && packOf(s.prices, p) && <ButtonLink size="sm" to={`${book}&tarif=${p.id}`}>{t("bookPack")}</ButtonLink>}
                  </div>
                  <span className="shrink-0 font-semibold">{money(p.amount_cents, lang)}</span>
                </div>
              ))}
            </div>
          )}
          {s.kind !== "session" && <ButtonLink to={book} className="w-full">{t("book")}</ButtonLink>}
        </Card>
        {s.kind === "session" && (
          <Card className="space-y-3 p-5">
            <p className="font-semibold">{t("nextDates")}</p>
            {dates.loading ? (
              <Skeleton className="h-20" />
            ) : upcoming.length ? (
              upcoming.map((d) => (
                <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800">
                  <span className="min-w-0 text-sm capitalize">
                    {s.prices.length > 1 && s.prices.find((p) => p.id === d.price_id)?.label && <span className="block font-semibold normal-case">{s.prices.find((p) => p.id === d.price_id)!.label}</span>}
                    {fmtSpan(d, lang)}
                    <SlotProgram slot={d} className="mt-1.5" />
                    {d.location && <span className="block truncate text-xs opacity-70">{d.location}</span>}
                  </span>
                  {d.places_left > 0 ? (
                    <ButtonLink size="sm" to={`${book}&creneau=${d.id}`}>
                      {t("book")}
                    </ButtonLink>
                  ) : isOn(get("booking.waitlist")) ? (
                    <WaitlistButton supabase={supabase} waitlistKey={d.id} />
                  ) : null}
                </div>
              ))
            ) : (
              <>
                <p className="text-sm text-neutral-600 dark:text-neutral-400">{t("noDates")}</p>
                {isOn(get("booking.waitlist")) && <WaitlistButton supabase={supabase} waitlistKey={"service:" + s.id} label={t("notifyDates")} />}
              </>
            )}
          </Card>
        )}
      </StickyColumn>
    </div>
  );
}

/**
 * Page of a category (automatic): title, introduction, its services. A former address (category renamed) redirects
 * to the new one; a hidden or deleted category shows a clear message instead of an empty page.
 * <Route path="/prestations/:category" element={<CategoryPage />} /> and <Route path="/prestations/:category/:slug" element={<ServicePage />} />
 */
export function CategoryPage({ base = "/prestations" }: { base?: string }) {
  const t = useT();
  const { category = "" } = useParams();
  const cats = useCategories();
  const c = (cats.data ?? []).find((x) => x.slug === category) ?? (cats.data ?? []).find((x) => x.old_slugs?.includes(category));
  useSeo({ title: c ? c.seo_title || c.label : undefined, description: c ? (c.seo_description || plainText(c.intro)).replace(/\s+/g, " ").slice(0, 160) || undefined : undefined, noindex: Boolean(c && !c.is_published) });
  if (cats.loading) return <Skeleton className="h-96" />;
  if (!c || !c.is_published) return <EmptyState title={t("noDates")} action={<ButtonLink to={base}>{t("more")}</ButtonLink>} />;
  if (c.slug !== category || (c.path && c.path !== `${base}/${category}`)) return <Navigate to={categoryUrl(c, base)} replace />;
  return <CategorySections c={c} base={base} />;
}

/** A category's page, editable like every page: its title and introduction, its items, and any brick added around. */
function CategorySections({ c, base }: { c: BookingCategory; base: string }) {
  const { editMode } = useContent();
  const products = useProducts();
  const services = useServices();
  const onlyProducts = (products.data ?? []).some((x) => x.category === c.key) && !(services.data ?? []).some((x) => x.category === c.key);
  return (
    <Sections
      k={`category.${c.key}.sections`}
      items={[
        {
          id: "head",
          label: "Titre et introduction",
          fixed: true,
          node: (
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-2">
              <div className="space-y-3">
                <h1 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl dark:text-neutral-100">{c.label}</h1>
                {c.intro && <div className="whitespace-pre-line text-lg text-neutral-700 dark:text-neutral-300"><RichText text={c.intro} /></div>}
                {editMode && <ButtonLink to={manager.path ? manager.path + "?p=offers" : "/admin?s=offers"} size="sm" variant="secondary" className="mb-4">Modifier le nom, l'introduction et la photo (Catalogue)</ButtonLink>}
              </div>
              {c.image_url && <img src={c.image_url} alt="" className="aspect-[16/10] w-full rounded-3xl object-cover" />}
            </div>
          ),
        },
        { id: "list", label: onlyProducts ? "Liste des produits" : "Liste des prestations et produits", block: { type: onlyProducts ? "products" : "services", layout: "cards", category: c.key, limit: 60 }, node: <CategoryItems category={c.key} base={base} /> },
      ]}
    />
  );
}

/** What a category holds: its services, then its products (a category may hold only products, e.g. Méditations). */
function CategoryItems({ category, base }: { category: string; base: string }) {
  const services = useServices();
  const products = useProducts();
  const hasServices = (services.data ?? []).some((x) => x.category === category);
  const hasProducts = (products.data ?? []).some((x) => x.category === category);
  if (services.loading) return <Skeleton className="h-40" />;
  if (!hasServices && !hasProducts) return <EmptyState title="Rien dans cette catégorie pour le moment." />;
  return (
    <>
      {hasServices && <ServiceList category={category} base={base} />}
      {hasProducts && <ProductList category={category} base="/boutique" />}
    </>
  );
}

/** /<page>/<item> of a page created from the site: the service with that address, or else the product. */
export function ItemPage({ slug, base, bookPath }: { slug: string; base: string; bookPath: string }) {
  const at = useServiceAt(slug);
  if (at.loading) return <Skeleton className="h-96" />;
  return at.service ? <ServicePage slug={slug} base={base} bookPath={bookPath} /> : <ProductPage slug={slug} base={base} />;
}

/** Upcoming group sessions (workshops, classes) with the places left and a « Réserver » button. */
export function SessionList({ bookPath = "/reserver", limit = 12 }: { bookPath?: string; limit?: number }) {
  const t = useT();
  const { supabase, lang } = useContent();
  const services = useServices();
  const slots = useData<OpenSlot[]>("booking:sessions", async () => {
    if (!supabase) return { data: [], error: null };
    return supabase.rpc("usin_open_slots", { p_from: new Date().toISOString(), p_to: new Date(Date.now() + 365 * 86400e3).toISOString(), p_service: null });
  });
  const byId = new Map((services.data ?? []).map((s) => [s.id, s]));
  const list = (slots.data ?? []).filter((s) => s.service_id && byId.get(s.service_id)?.kind === "session").slice(0, limit);
  if (slots.loading || services.loading) return <Skeleton className="h-40" />;
  if (!list.length) return <EmptyState title={t("noSlot")} />;
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {list.map((s) => {
        const sv = byId.get(s.service_id!)!;
        const price = sv.prices.find((p) => p.id === s.price_id) ?? sv.prices[0];
        return (
          <Card key={s.id} className="flex min-w-0 flex-col gap-3 p-5">
            <p className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">{sv.prices.length > 1 && s.price_id ? fullName(sv.title, price?.label) : sv.title}</p>
            <p className="flex items-center gap-2 text-sm capitalize text-neutral-700 dark:text-neutral-300">
              <CalendarDays className="size-4 shrink-0" />
              {fmtSpan(s, lang)}
            </p>
            <SlotProgram slot={s} />
            {(s.location || s.is_online) && (
              <p className="flex items-start gap-2 break-words text-sm text-neutral-600 dark:text-neutral-400">
                {s.is_online ? <Video className="mt-0.5 size-4 shrink-0" /> : <MapPin className="mt-0.5 size-4 shrink-0" />}
                {s.is_online ? t("online") : s.location}
              </p>
            )}
            {s.co_host && <p className="text-sm text-neutral-600 dark:text-neutral-400">{t("with")} {s.co_host}</p>}
            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="font-bold text-[var(--brand)]">{price ? money(price.amount_cents, lang) : ""}</span>
              <Badge tone={s.places_left ? "success" : "danger"}>{s.places_left ? t("placesLeft").replace("{n}", String(s.places_left)) : t("full")}</Badge>
            </div>
            <ButtonLink to={`${bookPath}?prestation=${encodeURIComponent(sv.slug || "")}&creneau=${s.id}`} className="w-full">
              {t("book")}
            </ButtonLink>
          </Card>
        );
      })}
    </div>
  );
}

// ------------------------------------------------------------------ customer space

type BookingRow = {
  id: string; status: string; total_cents: number; paid_cents: number; plan: PlanItem[]; first_name: string; last_name: string; email: string; phone: string | null;
  message: string | null; location: string | null; mode: string | null; created_at: string; slot_id: string | null; service_id?: string | null;
  service: { title: string; kind: string } | null; slot: { starts_at: string; ends_at: string; location: string | null; is_online: boolean; sessions?: SlotDate[] | null } | null;
  payments?: { id: string; amount_cents: number; label: string | null; method: string; status: string; paid_at: string | null }[];
};

const STATUS_TONE: Record<string, "brand" | "neutral" | "success" | "warning" | "danger"> = { pending: "warning", confirmed: "brand", partial: "warning", paid: "success", done: "neutral", cancelled: "danger" };

type PackDate = { id: string; booking_id: string; price_id: string | null; slot_id: string | null; label: string; sort_order: number; slot: { starts_at: string; ends_at: string; location: string | null; is_online: boolean; sessions?: SlotDate[] | null } | null };
/** The dates of the packs the person can see (theirs, or all of them for the manager). */
export function usePackDates() {
  const { supabase, session } = useContent();
  const q = useData<PackDate[]>(session ? `booking:packs:${session.user.id}` : null, async () => {
    if (!supabase) return { data: [], error: null };
    const { data, error } = await supabase.from("usin_booking_dates").select("*, slot:usin_slots(*)").order("sort_order").limit(2000);
    return { data: error ? [] : ((data ?? []) as PackDate[]), error: null };
  });
  const map = useMemo(() => {
    const m = new Map<string, PackDate[]>();
    for (const d of q.data ?? []) m.set(d.booking_id, [...(m.get(d.booking_id) ?? []), d]);
    return m;
  }, [q.data]);
  return { of: (id: string) => map.get(id) ?? [] };
}
/** The levels of a pack with their dates; the customer chooses the ones still to be set, the manager can change any. */
export function PackDates({ booking, dates, admin }: { booking: { id: string; status: string; service_id?: string | null; first_name: string; last_name: string; email: string; phone?: string | null }; dates: PackDate[]; admin?: boolean }) {
  const t = useT();
  const { supabase, lang } = useContent();
  const services = useServices();
  const sv = services.data?.find((x) => x.id === booking.service_id);
  const [edit, setEdit] = useState<string | null>(null);
  const [pick, setPick] = useState("");
  const [busy, setBusy] = useState(false);
  const active = ["confirmed", "partial", "paid"].includes(booking.status);
  const missing = active && dates.some((d) => !d.slot);
  const slots = useData<OpenSlot[]>(booking.service_id && active && (missing || admin) ? `booking:levels:${booking.service_id}` : null, async () => supabase!.rpc("usin_open_slots", { p_from: new Date().toISOString(), p_to: new Date(Date.now() + 400 * 86400e3).toISOString(), p_service: booking.service_id }));
  const optionsOf = (d: PackDate) => (slots.data ?? []).filter((s) => s.places_left > 0 && (!s.price_id || s.price_id === d.price_id) && !dates.some((x) => x.slot_id === s.id));
  const save = async (d: PackDate) => {
    const s = (slots.data ?? []).find((x) => x.id === pick) ?? null;
    if (!supabase || (!s && !admin)) return;
    setBusy(true);
    const { error } = await supabase.rpc("usin_booking_set_date", { p_date: d.id, p_slot: s?.id ?? null });
    setBusy(false);
    if (error) {
      invalidate("booking:levels");
      return toast(/taken|not found/.test(error.message) ? t("taken") : t("error"), "error");
    }
    toast(admin ? "Date enregistrée ✓" : t("dateSet"));
    if (s) {
      const data = { name: `${booking.first_name} ${booking.last_name}`.trim(), email: booking.email, phone: booking.phone ?? undefined, service: fullName(sv?.title ?? "", d.label), reference: booking.id, url: "/compte", date: s.starts_at };
      notify("booking.new", { ...data, end: firstOf(s).ends_at, message: [s.is_online ? t("online") : s.location ?? "", ...stepsOf(s).map((x) => [x.label, fmtSpan(x, lang)].filter(Boolean).join(" : "))].filter(Boolean).join("\n") }, supabase);
      remindAll(s, data, supabase);
      const all = dates.map((x) => (x.id === d.id ? s : x.slot));
      if (!d.slot && all.every(Boolean)) scheduleReviewRequest(all.map((x) => x!.ends_at).sort().pop()!, { ...data, service: sv?.title }, supabase);
    }
    setEdit(null);
    setPick("");
    invalidate("booking:");
    invalidate("admin:usin_bookings");
  };
  return (
    <ul className="divide-y divide-neutral-200 rounded-2xl border border-neutral-200 text-sm dark:divide-neutral-800 dark:border-neutral-800">
      {dates.map((d) => {
        const open = active && (edit === d.id || (!admin && !d.slot));
        const list = open ? optionsOf(d) : [];
        return (
          <li key={d.id} className="space-y-2 px-4 py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="min-w-0">
                <span className="block font-medium text-neutral-900 dark:text-neutral-100">{d.label}</span>
                <span className={cn("block", d.slot ? "text-neutral-600 dark:text-neutral-400" : "text-amber-700 dark:text-amber-300")}>
                  {d.slot ? `${fmtSpan(d.slot, lang)}${d.slot.is_online ? " · " + t("online") : d.slot.location ? " · " + d.slot.location : ""}` : t("toFix")}
                </span>
              </span>
              {admin && active && edit !== d.id && <Button size="sm" variant="ghost" onClick={() => { setEdit(d.id); setPick(""); }}>{d.slot ? "Changer" : "Fixer la date"}</Button>}
              {!admin && d.slot && +new Date(d.slot.starts_at) > Date.now() && active && <AddToCalendar title={d.label} start={new Date(d.slot.starts_at)} end={new Date(firstOf(d.slot).ends_at)} dates={stepsOf(d.slot)} location={d.slot.location || undefined} />}
            </div>
            {open && (list.length || (admin && d.slot) ? (
              <div className="flex flex-wrap items-center gap-2">
                <Select aria-label={d.label} className="min-w-0 flex-1" value={pick && list.some((s) => s.id === pick) ? pick : ""} onChange={(e) => setPick(e.target.value)}>
                  <option value="">{admin && d.slot ? "Retirer la date (à fixer)" : t("nextDates")}</option>
                  {list.map((s) => <option key={s.id} value={s.id}>{fmtSpan(s, lang)}</option>)}
                </Select>
                <Button size="sm" loading={busy} disabled={!list.some((s) => s.id === pick) && !(admin && d.slot)} onClick={() => save(d)}>{admin ? "Enregistrer" : t("setDate")}</Button>
                {admin && <Button size="sm" variant="ghost" onClick={() => setEdit(null)}>Annuler</Button>}
              </div>
            ) : admin ? <p className="text-neutral-600 dark:text-neutral-400">Aucune date libre pour ce niveau : ajoutez-la dans l'agenda.</p> : null)}
          </li>
        );
      })}
    </ul>
  );
}

/** The customer's bookings (« Mon compte »): upcoming / past, payments in several times, cancel, add to calendar. */
function PayWithGift({ booking, due }: { booking: string; due: number }) {
  const t = useT();
  const { supabase } = useContent();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="space-y-2">
      <GiftCodeField value={code} total={due} onChange={(c) => setCode(c)} />
      {code && (
        <Button
          size="sm"
          loading={busy}
          onClick={async () => {
            setBusy(true);
            const { error } = await supabase!.rpc("usin_pay_next", { p_booking: booking, p_all: false, p_gift: code });
            setBusy(false);
            if (error) return toast(t("giftRefused"), "error");
            toast(t("giftPaid") + " ✓");
            setCode("");
            invalidate("booking:");
          }}
        >
          {t("useGift")}
        </Button>
      )}
    </div>
  );
}

export function MyBookings() {
  const t = useT();
  const { supabase, lang, session } = useContent();
  const giftsOn = useGiftsOn();
  const [busy, setBusy] = useState("");
  const q = useData<BookingRow[]>(`booking:mine:${session?.user.id ?? ""}`, async () => {
    if (!supabase || !session) return { data: [], error: null };
    return supabase.from("usin_bookings").select("*, service:usin_services(title, kind), slot:usin_slots(*), payments:usin_booking_payments(*)").order("created_at", { ascending: false }).limit(200);
  });
  const packs = usePackDates();
  if (!session) return null;
  if (q.loading) return <Skeleton className="h-40" />;
  const rows = (q.data ?? []).filter((r) => r.status !== "pending" || r.paid_cents > 0);
  if (!rows.length) return <EmptyState title={t("none")} action={<ButtonLink to="/reserver">{t("book")}</ButtonLink>} />;
  const now = Date.now();
  const upcoming = rows.filter((r) => r.status !== "cancelled" && (!r.slot || +new Date(stepsOf(r.slot).length ? r.slot.ends_at : r.slot.starts_at) > now || packs.of(r.id).some((d) => !d.slot || +new Date(d.slot.starts_at) > now))).sort((a, b) => +new Date(a.slot?.starts_at ?? 0) - +new Date(b.slot?.starts_at ?? 0));
  const past = rows.filter((r) => !upcoming.includes(r));

  const payNext = async (r: BookingRow, all: boolean) => {
    setBusy(r.id + (all ? "a" : "n"));
    const { data, error } = await supabase!.rpc("usin_pay_next", { p_booking: r.id, p_all: all });
    if (error) {
      setBusy("");
      toast(t("error"), "error");
      return;
    }
    const d = data as { payment_id: string; amount_cents: number; label: string };
    try {
      await startCheckout({ amount: d.amount_cents / 100, description: `${r.service?.title ?? ""} – ${d.label}`, reference: "bkp:" + d.payment_id, accessToken: session.access_token });
    } catch (e) {
      toast((e as Error).message || t("error"), "error");
    }
    setBusy("");
  };
  const cancel = async (r: BookingRow) => {
    if (!(await confirmAction(t("cancelAsk")))) return;
    const { error } = await supabase!.rpc("usin_cancel_booking", { p_booking: r.id });
    if (error) toast(/too late/.test(error.message) ? t("tooLate") : t("error"), "error");
    else {
      toast(t("cancelled"));
      notify("booking.cancelled", { name: `${r.first_name} ${r.last_name}`.trim(), email: r.email, service: r.service?.title, date: r.slot?.starts_at, reference: r.id }, supabase);
      invalidate("booking:");
    }
  };

  const card = (r: BookingRow) => {
    const due = r.total_cents - r.paid_cents;
    const owes = due > 0 && ["partial", "confirmed"].includes(r.status) && (r.plan?.length > 0 || r.status === "partial");
    const pct = r.total_cents ? Math.min(100, Math.round((r.paid_cents / r.total_cents) * 100)) : 0;
    const isFuture = r.slot && +new Date(r.slot.starts_at) > now;
    return (
      <Card key={r.id} className="min-w-0 space-y-3 p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-semibold text-neutral-900 dark:text-neutral-100">{r.service?.title ?? "—"}</p>
            {r.slot && !packs.of(r.id).length && <p className="text-sm capitalize text-neutral-700 dark:text-neutral-300">{fmtSpan(r.slot, lang)}</p>}
            {r.slot && !packs.of(r.id).length && <SlotProgram slot={r.slot} className="mt-2" />}
            {!packs.of(r.id).length && (r.location || r.slot?.is_online) && <p className="break-words text-sm text-neutral-600 dark:text-neutral-400">{r.slot?.is_online ? t("online") : r.location}</p>}
          </div>
          <Badge tone={STATUS_TONE[r.status] ?? "neutral"}>{t("s_" + r.status)}</Badge>
        </div>
        {packs.of(r.id).length > 0 && <PackDates booking={r} dates={packs.of(r.id)} />}
        {r.total_cents > 0 && r.paid_cents > 0 && (
          <div className="space-y-1.5">
            <div className="flex flex-wrap justify-between gap-x-3 text-sm">
              <span className="font-medium">
                {t("paid")} : {money(r.paid_cents, lang)} {t("of")} {money(r.total_cents, lang)}
              </span>
              {due > 0 && <span className="text-neutral-600 dark:text-neutral-400">{t("rest")} : {money(due, lang)}</span>}
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
              <div className="h-full rounded-full bg-[var(--brand)]" style={{ width: pct + "%" }} />
            </div>
          </div>
        )}
        {r.plan?.length > 0 && r.status !== "cancelled" && <PaymentSchedule total={r.total_cents} plan={r.plan} paid={r.paid_cents} firstLabel={t("deposit")} />}
        <div className="flex flex-wrap gap-2">
          {owes && r.status === "partial" && (
            <Button size="sm" loading={busy === r.id + "n"} onClick={() => payNext(r, false)}>
              {t("payNext")}
            </Button>
          )}
          {owes && (
            <Button size="sm" variant="secondary" loading={busy === r.id + "a"} onClick={() => payNext(r, true)}>
              {t("payAll")} ({money(due, lang)})
            </Button>
          )}
          {isFuture && r.status !== "cancelled" && r.slot && <AddToCalendar title={r.service?.title ?? ""} start={new Date(r.slot.starts_at)} end={new Date(firstOf(r.slot).ends_at)} dates={stepsOf(r.slot)} location={r.location || undefined} />}
          {isFuture && r.status !== "cancelled" && (
            <Button size="sm" variant="ghost" onClick={() => cancel(r)}>
              {t("cancel")}
            </Button>
          )}
        </div>
        {giftsOn && due > 0 && ["partial", "confirmed"].includes(r.status) && <PayWithGift booking={r.id} due={due} />}
      </Card>
    );
  };
  return (
    <div className="space-y-6">
      {upcoming.length > 0 && (
        <section className="space-y-3">
          <h3 className="font-semibold text-neutral-900 dark:text-neutral-100">{t("upcoming")}</h3>
          <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">{upcoming.map(card)}</div>
        </section>
      )}
      {past.length > 0 && (
        <section className="space-y-3">
          <h3 className="font-semibold text-neutral-900 dark:text-neutral-100">{t("past")}</h3>
          <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">{past.map(card)}</div>
        </section>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ management

type AdminSlot = { id: string; service_id: string | null; price_id: string | null; starts_at: string; ends_at: string; location: string | null; is_online: boolean; capacity: number; status: string; note: string | null; co_host?: string | null; sessions?: SlotDate[] | null; service: { title: string; kind: string } | null; bookings: { id: string; first_name: string; last_name: string; status: string; created_at?: string }[] };

const ACTIVE = ["confirmed", "partial", "paid", "done"];
/** Really holds a place, as the site counts it: a payment never finished gives it back after 30 minutes. */
const holds = (b: { status: string; created_at?: string }) => ACTIVE.includes(b.status) || (b.status === "pending" && (!b.created_at || Date.now() - +new Date(b.created_at) < 30 * 60e3));
/** The date of a few days in a row (not a course spread over months: its days between are free), for the same service and the same level, that already contains this one. */
const holderOf = (s: Pick<AdminSlot, "service_id" | "price_id" | "starts_at" | "ends_at"> & { id?: string }, all: AdminSlot[]) =>
  s.service_id ? all.find((x) => x.id !== s.id && x.service_id === s.service_id && x.price_id === s.price_id && x.status !== "cancelled" && (stepsOf(x).length ? stepsOf(x) : lasts(x) && +new Date(x.ends_at) - +new Date(x.starts_at) < 7 * 864e5 ? [x] : []).some((d) => +new Date(d.starts_at) <= +new Date(s.starts_at) && +new Date(d.ends_at) >= +new Date(s.ends_at) && (stepsOf(x).length > 0 || +new Date(d.starts_at) < +new Date(s.starts_at)))) : undefined;

function SlotDialog({ open, onClose, initial, services, onSaved }: { open: boolean; onClose: () => void; initial: Partial<AdminSlot> & { day?: string; askDates?: boolean }; services: BookingService[]; onSaved: () => void }) {
  const { supabase } = useContent();
  const contact = useContact();
  const editing = Boolean(initial.id);
  const start0 = initial.starts_at ? new Date(initial.starts_at) : null;
  const [day, setDay] = useState(initial.day ?? (start0 ? dayIso(start0) : dayIso(new Date())));
  const [time, setTime] = useState(start0 ? start0.toTimeString().slice(0, 5) : "09:00");
  const [serviceId, setServiceId] = useState(initial.service_id ?? "");
  const sv = services.find((s) => s.id === serviceId);
  // When it ends: shown as a time (and a last day when it lasts several), never as minutes to count.
  const endOf = (d: string, h: string, min: number, label?: string | null) => {
    const e = new Date(+new Date(`${d}T${h}`) + min * 60e3);
    const days = daysOf(label);
    if (days > 1) e.setDate(e.getDate() + Math.min(31, days) - 1);
    return { day: dayIso(e), time: e.toTimeString().slice(0, 5) };
  };
  const [end, setEnd] = useState(() => {
    if (!initial.ends_at) return endOf(day, time, sv?.duration_min ?? 60, sv?.duration_label);
    const e = new Date(initial.ends_at);
    return { day: dayIso(e), time: e.toTimeString().slice(0, 5) };
  });
  // The start moves: the end follows, same length.
  const moveStart = (d: string, h: string) => {
    const gap = +new Date(`${end.day}T${end.time}`) - +new Date(`${day}T${time}`);
    setDay(d);
    setTime(h);
    const e = new Date(+new Date(`${d}T${h}`) + (gap > 0 ? gap : 3600e3));
    if (!Number.isNaN(+e)) setEnd({ day: dayIso(e), time: e.toTimeString().slice(0, 5) });
  };
  // Several dates in one course: each line is one date; the course runs from the first to the last by itself.
  const toLine = (d: SlotDate): DateLine => ({ label: d.label ?? "", from: dayIso(new Date(d.starts_at)), to: dayIso(new Date(d.ends_at)), start: new Date(d.starts_at).toTimeString().slice(0, 5), end: new Date(d.ends_at).toTimeString().slice(0, 5) });
  const nextDay = (d: string) => { const x = new Date(d + "T12:00:00"); x.setDate(x.getDate() + 1); return dayIso(x); };
  // A course spread over months starting on a Saturday: its first date is most likely the week-end.
  const firstLine = (): DateLine => ({ label: "", from: day, to: end.day >= day && +new Date(end.day) - +new Date(day) < 7 * 864e5 ? end.day : new Date(day + "T12:00:00").getDay() === 6 ? nextDay(day) : day, start: time, end: end.time > time ? end.time : "17:00" });
  const [lines, setLines] = useState<DateLine[]>(() => (stepsOf(initial).length ? stepsOf(initial).map(toLine) : initial.askDates ? [firstLine()] : []));
  const [capacity, setCapacity] = useState(initial.capacity ?? (sv?.kind === "session" ? 10 : 1));
  const [location, setLocation] = useState(initial.location ?? "");
  const [online, setOnline] = useState(initial.is_online ?? false);
  const [priceId, setPriceId] = useState(initial.price_id ?? "");
  const [coHost, setCoHost] = useState(initial.co_host ?? "");
  const [busy, setBusy] = useState(false);
  const save = async () => {
    let start = new Date(`${day}T${time}`);
    let stop = new Date(`${end.day}T${end.time}`);
    if (Number.isNaN(+start) && !lines.length) return;
    const chosen = sv?.prices.find((p) => p.id === priceId);
    if (sv && sv.prices.some((p) => packOf(sv.prices, p)) && (!chosen || packOf(sv.prices, chosen))) return toast("Choisissez le niveau de cette date.", "error");
    const sessions = lines.map((l) => ({ label: l.label.trim(), a: new Date(`${l.from}T${l.start}`), b: new Date(`${l.to || l.from}T${l.end}`) })).sort((x, y) => +x.a - +y.a);
    const wrong = sessions.findIndex((d) => Number.isNaN(+d.a) || Number.isNaN(+d.b) || +d.b <= +d.a);
    if (wrong >= 0) return toast(`${sessions[wrong].label || "Date " + (wrong + 1)} : la fin doit être après le début.`, "error");
    if (sessions.length) {
      start = sessions[0].a;
      stop = new Date(Math.max(...sessions.map((d) => +d.b)));
    }
    if (Number.isNaN(+stop) || +stop <= +start) return toast("La fin doit être après le début.", "error");
    setBusy(true);
    if (serviceId && !sessions.length) {
      const { data } = await supabase!.from("usin_slots").select("*").eq("service_id", serviceId).lte("starts_at", start.toISOString()).gte("ends_at", stop.toISOString()).limit(50);
      const whole = holderOf({ id: initial.id, service_id: serviceId, price_id: priceId || null, starts_at: start.toISOString(), ends_at: stop.toISOString() }, (data ?? []) as AdminSlot[]);
      if (whole) {
        setBusy(false);
        return toast(`Déjà prévu : la date ${fmtSpan(whole, "fr")} comprend ce jour. Rien à ajouter.`, "error");
      }
    }
    const row = { service_id: serviceId || null, price_id: priceId || null, starts_at: start.toISOString(), ends_at: stop.toISOString(), location: location.trim() || null, is_online: online, capacity: Math.max(1, capacity), co_host: coHost.trim() || null, ...(sessions.length || stepsOf(initial).length ? { sessions: sessions.map((d) => ({ label: d.label, starts_at: d.a.toISOString(), ends_at: d.b.toISOString() })) } : {}) };
    const { error } = editing ? await supabase!.from("usin_slots").update(row).eq("id", initial.id!) : await supabase!.from("usin_slots").insert(row);
    setBusy(false);
    if (error) return toast(error.message, "error");
    toast("Enregistré ✓");
    // A new date of a service: the people waiting for « the next dates » are told at once.
    if (!editing && sv) void releaseWaitlist("service:" + sv.id, { service: fullName(sv.title, sv.prices.length > 1 ? sv.prices.find((p) => p.id === priceId)?.label : null), date: start.toISOString(), url: "/reserver?prestation=" + encodeURIComponent(sv.slug || sv.id) }, supabase!);
    invalidate("booking:");
    onSaved();
    onClose();
  };
  return (
    <Dialog
      open={open}
      onClose={onClose}
      wide
      title={editing ? "Modifier le créneau" : "Nouveau créneau"}
      footer={
        <Button loading={busy} onClick={save}>
          Enregistrer
        </Button>
      }
    >
      <div className="space-y-4">
        <FormGrid>
          <Field label="Prestation" hint="Vide = tout rendez-vous individuel">
            <Select
              value={serviceId}
              onChange={(e) => {
                const next = services.find((s) => s.id === e.target.value);
                setServiceId(e.target.value);
                setPriceId("");
                if (next) {
                  setEnd(endOf(day, time, next.duration_min, next.duration_label));
                  setCapacity(next.kind === "session" ? Math.max(capacity, 10) : 1);
                }
              }}
            >
              <option value="">Tout rendez-vous</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </Select>
          </Field>
          {sv && sv.prices.length > 1 ? (
            <Field label={sv.prices.some((p) => packOf(sv.prices, p)) ? "Niveau de cette date" : "Tarif de cette date"} hint={sv.prices.some((p) => packOf(sv.prices, p)) ? "Le pack utilise les dates de ses niveaux" : "Vide = au choix du client"}>
              <Select value={packOf(sv.prices, sv.prices.find((p) => p.id === priceId)) ? "" : priceId} onChange={(e) => { setPriceId(e.target.value); const l = sv.prices.find((p) => p.id === e.target.value)?.duration_label; if (l) setEnd(endOf(day, time, writeDuration(readDuration(l).n, readDuration(l).u).min ?? sv.duration_min, l)); }}>
                <option value="">{sv.prices.some((p) => packOf(sv.prices, p)) ? "Choisir le niveau…" : "Au choix du client"}</option>
                {sv.prices.filter((p) => !packOf(sv.prices, p)).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label} · {money(p.amount_cents)}
                  </option>
                ))}
              </Select>
            </Field>
          ) : (
            <div className="hidden sm:block" />
          )}
          {!lines.length && <><Field label="Jour">
            <Input type="date" value={day} onChange={(e) => moveStart(e.target.value, time)} />
          </Field>
          <Field label="Heure de début">
            <Input type="time" value={time} onChange={(e) => moveStart(day, e.target.value)} />
          </Field>
          <Field label="Heure de fin">
            <Input type="time" value={end.time} onChange={(e) => setEnd({ ...end, time: e.target.value })} />
          </Field>
          {(capacity > 1 || end.day !== day) && (
            <Field label="Dernier jour" hint="Le même jour, ou plus tard si ça dure plusieurs jours">
              <Input type="date" min={day} value={end.day} onChange={(e) => setEnd({ ...end, day: e.target.value })} />
            </Field>
          )}</>}
          <Field label="Places" hint="1 = rendez-vous individuel">
            <Input type="number" min={1} value={capacity} onChange={(e) => setCapacity(Math.max(1, Number(e.target.value) || 1))} />
          </Field>
          <div className="flex min-w-0 flex-col gap-1.5">
              <span className="text-sm font-medium text-neutral-800 dark:text-neutral-200">Lieu</span>
            <PlacePicker value={location} onChange={setLocation} home={contact.address || undefined} />
          </div>
          <div className="flex items-end pb-2">
            <Switch checked={online} onChange={setOnline} label="En ligne (visio)" />
          </div>
          {capacity > 1 && (
            <Field label="Avec (co-animation, facultatif)">
              <Input value={coHost} maxLength={120} onChange={(e) => setCoHost(e.target.value)} />
            </Field>
          )}
        </FormGrid>
        {(sv?.kind === "session" || capacity > 1) && <DatesEditor lines={lines} onChange={setLines} first={firstLine} />}
        <datalist id="usin-bk-places">
          {[...new Set(services.flatMap((s) => s.places))].map((p) => (
            <option key={p} value={p} />
          ))}
        </datalist>
      </div>
    </Dialog>
  );
}

type DateLine = { label: string; from: string; to: string; start: string; end: string };
/** « Week-end 1, week-end 2, atelier du soir… »: the dates of one course, booked and paid once. */
function DatesEditor({ lines, onChange, first }: { lines: DateLine[]; onChange: (l: DateLine[]) => void; first: () => DateLine }) {
  const set = (i: number, p: Partial<DateLine>) => onChange(lines.map((l, k) => (k === i ? { ...l, ...p } : l)));
  const add = () => {
    const last = lines[lines.length - 1];
    if (!last) return onChange([first()]);
    const move = (d: string) => {
      const x = new Date(d + "T12:00:00");
      if (Number.isNaN(+x)) return "";
      x.setDate(x.getDate() + 7);
      return dayIso(x);
    };
    // The same line a week later, its number one higher: only what differs is left to change.
    onChange([...lines, { ...last, label: last.label.replace(/(\d+)\s*$/, (n) => String(Number(n) + 1)), from: move(last.from), to: move(last.to || last.from) }]);
  };
  return (
    <div className="space-y-3 rounded-2xl border border-black/10 p-4 dark:border-white/15">
      <Switch checked={lines.length > 0} onChange={async (on) => {
        if (on) return onChange([{ ...first(), label: "" }]);
        if (lines.length < 2 || (await confirmAction("Revenir à une seule date ? Les autres dates de la liste seront retirées."))) onChange([]);
      }} label="Plusieurs dates (week-ends, ateliers en soirée…)" />
      {lines.length > 0 && (
        <>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">Une seule inscription et un seul paiement pour toutes ces dates.</p>
          {lines.map((l, i) => (
            <div key={i} className="space-y-2 rounded-xl bg-black/[0.03] p-3 dark:bg-white/5">
              <div className="flex items-center gap-2">
                <Input aria-label={`Nom de la date ${i + 1}`} value={l.label} maxLength={120} placeholder={`Nom, ex. Week-end ${i + 1} ou Atelier ${i + 1}`} onChange={(e) => set(i, { label: e.target.value })} />
                <button type="button" aria-label={`Retirer la date ${i + 1}`} className="grid size-11 shrink-0 place-items-center rounded-full text-xl text-neutral-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40" onClick={() => onChange(lines.filter((_, k) => k !== i))}>×</button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Du"><Input type="date" value={l.from} onChange={(e) => { const from = e.target.value; const gap = +new Date(l.to || l.from) - +new Date(l.from); const to = new Date(+new Date(from + "T12:00:00") + (gap > 0 ? gap : 0)); set(i, { from, to: Number.isNaN(+to) ? from : dayIso(to) }); }} /></Field>
                <Field label="Au"><Input type="date" min={l.from} value={l.to} onChange={(e) => set(i, { to: e.target.value })} /></Field>
                <Field label="De"><Input type="time" value={l.start} onChange={(e) => set(i, { start: e.target.value })} /></Field>
                <Field label="À"><Input type="time" value={l.end} onChange={(e) => set(i, { end: e.target.value })} /></Field>
              </div>
            </div>
          ))}
          <Button size="sm" variant="secondary" disabled={lines.length >= 60} onClick={add}>+ Ajouter une date</Button>
        </>
      )}
    </div>
  );
}

function PaymentDialog({ booking, onClose }: { booking: BookingRow | null; onClose: () => void }) {
  const { supabase } = useContent();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("cash");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (booking) setAmount(String((booking.total_cents - booking.paid_cents) / 100));
  }, [booking?.id]);
  if (!booking) return null;
  const save = async () => {
    setBusy(true);
    const { error } = await supabase!.rpc("usin_admin_add_payment", { p_booking: booking.id, p_amount_cents: Math.round(Number(amount.replace(",", ".")) * 100), p_method: method });
    setBusy(false);
    if (error) return toast(error.message.includes("invalid amount") ? "Montant invalide" : error.message, "error");
    toast("Paiement enregistré ✓");
    invalidate("admin:usin_bookings");
    invalidate("booking:");
    onClose();
  };
  return (
    <Dialog open onClose={onClose} title="Encaisser un paiement" footer={<Button loading={busy} onClick={save}>Enregistrer</Button>}>
      <div className="space-y-4">
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {booking.first_name} {booking.last_name} · reste {money(booking.total_cents - booking.paid_cents)}
        </p>
        <FormGrid>
          <Field label="Montant (€)">
            <Input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </Field>
          <Field label="Moyen">
            <Select value={method} onChange={(e) => setMethod(e.target.value)}>
              <option value="cash">Espèces</option>
              <option value="transfer">Virement</option>
              <option value="card">Carte (terminal)</option>
              <option value="other">Autre</option>
            </Select>
          </Field>
        </FormGrid>
      </div>
    </Dialog>
  );
}

/** Manager's agenda: month calendar (slots, bookings, sessions, closed days, holidays), add / edit / block slots, plan weeks. */
export function BookingAgenda() {
  const homeAddress = useContact().address;
  const { supabase, lang } = useContent();
  const services = useServices();
  const [tick, setTick] = useState(0);
  const [dialog, setDialog] = useState<(Partial<AdminSlot> & { day?: string; askDates?: boolean }) | null>(null);
  const [plannerService, setPlannerService] = useState("");
  const [plannerPlace, setPlannerPlace] = useState("");
  const reload = () => setTick((x) => x + 1);
  const list = services.data ?? [];
  const servicesRef = useRef(list);
  servicesRef.current = list;
  // The names of the levels are known a moment later: drawn again then.
  useEffect(() => { if (list.length) setTick((x) => x + 1); }, [list.length]);
  const slotsRef = useMemo(() => ({ current: new Map<string, AdminSlot>() }), []);
  const specialRef = useMemo(() => ({ current: new Map<string, { id: string; label: string; closed: boolean }>() }), []);

  const load = async (from: Date, to: Date): Promise<CalendarEvent[]> => {
    if (!supabase) return [];
    const [slots, special] = await Promise.all([
      supabase.from("usin_slots").select("*, service:usin_services(title, kind), bookings:usin_bookings(id, first_name, last_name, status, created_at)").gt("ends_at", from.toISOString()).lt("starts_at", to.toISOString()).order("starts_at").limit(1000),
      supabase.from("usin_special_days").select("*").gte("day", dayIso(from)).lt("day", dayIso(to)),
    ]);
    slotsRef.current = new Map(((slots.data ?? []) as AdminSlot[]).map((s) => [s.id, s]));
    // People who come with a pack are on each of its dates.
    const ids = [...slotsRef.current.keys()];
    for (let i = 0; i < ids.length; i += 100) {
      const { data } = await supabase.from("usin_booking_dates").select("slot_id, booking:usin_bookings(id, first_name, last_name, status, created_at, price:usin_service_prices(label))").in("slot_id", ids.slice(i, i + 100));
      for (const d of (data ?? []) as unknown as { slot_id: string; booking: (AdminSlot["bookings"][number] & { price: { label: string } | null }) | null }[]) {
        const s = slotsRef.current.get(d.slot_id);
        if (!s || !d.booking) continue;
        s.bookings = [...(s.bookings ?? []).filter((b) => b.id !== d.booking!.id), { ...d.booking, last_name: `${d.booking.last_name}${d.booking.price?.label ? ` (${d.booking.price.label})` : ""}` }];
      }
    }
    specialRef.current = new Map(((special.data ?? []) as { id: string; day: string; label: string; closed: boolean }[]).map((d) => [d.day, d]));
    const out: CalendarEvent[] = [];
    for (const d of specialRef.current.entries()) out.push({ id: "sd-" + d[1].id, start: d[0], allDay: true, title: d[1].label || (d[1].closed ? "Fermé" : "Événement"), tone: d[1].closed ? "closed" : "special" });
    for (const s of slotsRef.current.values()) {
      const active = (s.bookings ?? []).filter(holds);
      const unpaid = (s.bookings ?? []).filter((b) => b.status === "pending" && !holds(b)).length;
      const names = active.map((b) => `${b.first_name} ${b.last_name}`.trim()).join(", ");
      const levels = servicesRef.current.find((x) => x.id === s.service_id)?.prices ?? [];
      const title = fullName(s.service?.title ?? "Rendez-vous", levels.length > 1 ? levels.find((p) => p.id === s.price_id)?.label : null) + (packOf(levels, levels.find((p) => p.id === s.price_id)) ? " (niveau à choisir)" : "");
      const tone: CalendarEvent["tone"] = s.status === "cancelled" ? "cancelled" : s.status === "blocked" ? "blocked" : s.capacity > 1 ? "session" : active.length ? "booked" : "free";
      const steps = stepsOf(s);
      const detail = (s.capacity > 1 ? `${active.length}/${s.capacity} inscrits${names ? " · " + names : ""}` : names || (s.status === "blocked" ? "Bloqué" : "Libre") + (s.location ? " · " + s.location : "")) + (unpaid ? ` · ${unpaid} paiement${unpaid > 1 ? "s" : ""} non terminé${unpaid > 1 ? "s" : ""} (sans place)` : "");
      const base = { tone, onClick: () => setDialog(s) };
      // Each date of a course on its own day; the id keeps the slot it belongs to.
      if (steps.length) steps.forEach((d, i) => out.push({ ...base, id: `${s.id}#${i}`, start: d.starts_at, end: d.ends_at, title: d.label ? `${d.label} – ${title}` : title, detail: `Date ${i + 1} sur ${steps.length} · ${detail}` }));
      else out.push({ ...base, id: s.id, start: s.starts_at, end: s.ends_at, title, detail });
    }
    return out;
  };

  const toggleDay = async (day: Date, closed: boolean) => {
    const key = dayIso(day);
    const cur = specialRef.current.get(key);
    if (cur && cur.closed === closed) await supabase!.from("usin_special_days").delete().eq("id", cur.id);
    else if (cur) await supabase!.from("usin_special_days").update({ closed }).eq("id", cur.id);
    else {
      const label = closed ? "Fermé" : window.prompt("Nom de l'événement") || "";
      if (!closed && !label) return;
      await supabase!.from("usin_special_days").insert({ day: key, label, closed });
    }
    invalidate("booking:");
    reload();
  };
  const setStatus = async (s: AdminSlot, status: string) => {
    const { error } = await supabase!.from("usin_slots").update({ status }).eq("id", s.id);
    if (error) toast(error.message, "error");
    invalidate("booking:");
    reload();
  };
  const remove = async (s: AdminSlot) => {
    if ((s.bookings ?? []).some(holds)) return toast("Ce créneau a des réservations : bloquez-le ou annulez-les d'abord.", "error");
    if (!(await confirmAction(`Supprimer la date ${fmtSpan(s, "fr")} ?`))) return;
    await supabase!.from("usin_slots").delete().eq("id", s.id);
    invalidate("booking:");
    reload();
  };

  return (
    <div className="space-y-6">
      <SectionTitle title="Agenda" hint="Touchez un jour pour y ajouter un créneau, le fermer ou y noter un événement. Les jours fériés et les fêtes s'affichent tout seuls.">
        <Button onClick={() => setDialog({})}>Nouveau créneau</Button>
      </SectionTitle>
      <AgendaCalendar
        load={load}
        reloadKey={tick}
        eventActions={(e) => {
          const s = slotsRef.current.get(e.id.split("#")[0]);
          if (!s) return null;
          const whole = holderOf(s, [...slotsRef.current.values()]);
          return (
            <div className="space-y-2 px-1 pt-1.5">
              {!whole && s.capacity > 1 && !stepsOf(s).length && +new Date(s.ends_at) - +new Date(s.starts_at) > 7 * 864e5 && (
                <div className="space-y-2 rounded-xl bg-[var(--brand)]/8 p-3 text-sm">
                  <p>Les dates entre le début et la fin ne sont pas encore notées.</p>
                  <Button size="sm" onClick={() => setDialog({ ...s, askDates: true })}>Ajouter ses dates</Button>
                </div>
              )}
              {whole && (
                <div className="space-y-2 rounded-xl bg-amber-500/15 p-3 text-sm">
                  <p>En double : la date {fmtSpan(whole, "fr")} comprend déjà ce jour. Sur le site, on peut s'inscrire à ce seul jour.</p>
                  {!(s.bookings ?? []).some(holds) && <Button size="sm" onClick={() => remove(s)}>Supprimer ce doublon</Button>}
                </div>
              )}
              <div className="flex flex-wrap gap-1.5">
                <Button size="sm" variant="secondary" onClick={() => setDialog(s)}>Modifier</Button>
                <Button size="sm" variant="ghost" onClick={() => setStatus(s, s.status === "blocked" ? "open" : "blocked")}>{s.status === "blocked" ? "Débloquer" : "Bloquer"}</Button>
                {!whole && <Button size="sm" variant="ghost" onClick={() => remove(s)}>Supprimer</Button>}
              </div>
            </div>
          );
        }}
        renderDay={(day) => {
          const key = dayIso(day);
          const sp = specialRef.current.get(key);
          return (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => setDialog({ day: key })}>
                  Ajouter un créneau
                </Button>
                <Button size="sm" variant="secondary" onClick={() => toggleDay(day, true)}>
                  {sp?.closed ? "Rouvrir ce jour" : "Fermer ce jour"}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => toggleDay(day, false)}>
                  {sp && !sp.closed ? "Retirer l'événement" : "Noter un événement"}
                </Button>
              </div>
            </div>
          );
        }}
      />
      <WeeklyPlanner
        onCreate={async (slots) => {
          const sv = list.find((s) => s.id === plannerService);
          if (sv && sv.prices.some((p) => packOf(sv.prices, p))) throw new Error("Cette prestation a plusieurs niveaux : ajoutez ses dates avec « Nouveau créneau », en choisissant le niveau.");
          const { error } = await supabase!.from("usin_slots").insert(
            slots.map((s) => ({ ...(sv ? { ends_at: new Date(+new Date(s.start) + sv.duration_min * 60e3).toISOString() } : { ends_at: s.end }), starts_at: s.start, service_id: sv?.id ?? null, capacity: sv?.kind === "session" ? 10 : 1, location: plannerPlace.trim() || null })),
          );
          if (error) throw new Error(error.message);
          if (sv) void releaseWaitlist("service:" + sv.id, { service: sv.title, date: slots[0]?.start, url: "/reserver?prestation=" + encodeURIComponent(sv.slug || sv.id) }, supabase!);
          invalidate("booking:");
          reload();
        }}
        extra={
          <FormGrid>
            <Field label="Prestation" hint="Vide = tout rendez-vous individuel (durée ci-dessus)">
              <Select value={plannerService} onChange={(e) => setPlannerService(e.target.value)}>
                <option value="">Tout rendez-vous</option>
                {list.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="flex min-w-0 flex-col gap-1.5">
              <span className="text-sm font-medium text-neutral-800 dark:text-neutral-200">Lieu</span>
              <PlacePicker value={plannerPlace} onChange={setPlannerPlace} home={homeAddress || undefined} />
              <datalist id="usin-bk-places2">
                {[...new Set(list.flatMap((s) => s.places))].map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
            </div>
          </FormGrid>
        }
      />
      {dialog && <SlotDialog open onClose={() => setDialog(null)} initial={dialog} services={list} onSaved={reload} />}
    </div>
  );
}

// ------------------------------------------------------------------ places (« Lieux »)
type Place = { id: string; name: string; address: string; is_active: boolean; sort_order: number };
/** How a place is written on a service or a date: « Name, address » (the same text the booking shows). */
const placeLine = (p: Pick<Place, "name" | "address">) => (p.address ? `${p.name}, ${p.address}` : p.name);
/** The places saved in « Lieux », as lines, in their order. */
export function usePlaceLines(): string[] {
  return usePlaces().map(placeLine);
}
function usePlaces(): Place[] {
  const { supabase } = useContent();
  const { data } = useData<Place[]>(supabase ? "booking:places" : null, async () => {
    const res = await supabase!.from("usin_places").select("id, name, address, is_active, sort_order").eq("is_active", true).order("sort_order");
    return { data: res.error ? [] : res.data ?? [], error: null };
  });
  return data ?? [];
}
/** Choices for a service's « Lieux »: the saved places, plus any place already written on a service (never lost). */
function usePlaceOptions(services: { places?: string[] | null }[] | undefined) {
  const lines = usePlaceLines();
  const used = (services ?? []).flatMap((x) => x.places ?? []);
  return [...new Set([...lines, ...used])].filter(Boolean).map((v) => ({ value: v, label: v }));
}
const samePlace = (a: string, b: string) => { const f = (x: string) => x.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, ""); return f(a) === f(b); };
/** Where a service takes place: ticked in one list, the business's own address first (none ticked = that one). */
function PlacesField({ value, onChange, options }: { value: unknown; onChange: (v: string[]) => void; options: string[] }) {
  const home = useContact().address;
  const places = usePlaces();
  const list = Array.isArray(value) ? (value as string[]) : [];
  const isHome = (x: string) => Boolean(home) && samePlace(x, home);
  const homeOn = !list.length || list.some(isHome);
  const others = [...new Set([...options, ...list])].filter((x) => !isHome(x));
  const chosen = list.filter((x) => !isHome(x));
  // The business's address alone is kept empty: it follows if the business moves.
  const save = (withHome: boolean, rest: string[]) => onChange(rest.length ? [...(withHome && home ? [home] : []), ...rest] : []);
  const row = (key: string, on: boolean, title: string, sub: string, pick: () => void) => (
    <button key={key} type="button" role="checkbox" aria-checked={on} onClick={pick} className={cn("flex min-h-12 w-full items-start gap-3 rounded-2xl border p-3 text-left text-sm transition", on ? "border-[var(--brand)] bg-[var(--brand)]/10" : "border-neutral-200 hover:border-[var(--brand)]/50 dark:border-neutral-800")}>
      <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border", on ? "border-[var(--brand)] bg-[var(--brand)] text-white" : "border-neutral-300 dark:border-neutral-600")}>{on && <Check className="size-3.5" />}</span>
      <span className="min-w-0"><span className="block break-words font-medium text-neutral-900 dark:text-neutral-100">{title}</span>{sub && <span className="block break-words text-neutral-600 dark:text-neutral-400">{sub}</span>}</span>
    </button>
  );
  const n = chosen.length + (homeOn ? 1 : 0);
  return (
    <div className="space-y-2">
      {row("home", homeOn, "Adresse de l'entreprise", home, () => save(!homeOn, chosen))}
      {others.map((x) => {
        const p = places.find((k) => placeLine(k) === x);
        const on = chosen.includes(x);
        return row(x, on, p?.name ?? x, p?.address ?? "", () => save(homeOn, on ? chosen.filter((k) => k !== x) : [...chosen, x]));
      })}
      <p className="text-xs text-neutral-500">{n > 1 ? `Le client choisira parmi ces ${n} lieux.` : "Cochez-en plusieurs pour laisser le client choisir."}</p>
    </div>
  );
}
/** « + Nouveau lieu » (kept for next time) and « Modifier mes lieux », under any choice of a place. */
function PlaceTools({ onAdd, onRename }: { onAdd: (line: string) => void; /** A place corrected in « Mes lieux » while this form is open. */ onRename: (was: string, now: string) => void }) {
  const { supabase } = useContent();
  const lines = usePlaceLines();
  const [adding, setAdding] = useState(false);
  const [managing, setManaging] = useState(false);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const add = async () => {
    const p = { name: name.trim(), address: address.trim() };
    if (!p.name) return toast("Donnez un nom à ce lieu.", "error");
    const line = placeLine(p);
    if (!lines.includes(line)) {
      setBusy(true);
      const { error } = await supabase!.from("usin_places").insert({ ...p, is_active: true, sort_order: lines.length });
      setBusy(false);
      if (error) return toast(error.message, "error");
      invalidate("booking:places");
      invalidate("admin:usin_places");
      toast("Lieu retenu pour la prochaine fois");
    }
    onAdd(line);
    setAdding(false);
    setName("");
    setAddress("");
  };
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {!adding && <button type="button" className="min-h-9 text-sm font-medium text-[var(--brand)]" onClick={() => setAdding(true)}>+ Nouveau lieu</button>}
        {lines.length > 0 && <button type="button" className="min-h-9 text-sm font-medium text-neutral-600 underline underline-offset-4 dark:text-neutral-400" onClick={() => setManaging(true)}>Modifier mes lieux</button>}
      </div>
      {adding && (
        <div className="space-y-3 rounded-2xl border border-black/10 p-3 dark:border-white/10">
          <Field label="Nom du lieu"><Input value={name} placeholder="Cabinet, Salle Zen, En plein air…" maxLength={80} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Adresse (facultatif)"><AddressInput value={address} onChange={setAddress} /></Field>
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => setAdding(false)}>Annuler</Button>
            <Button size="sm" loading={busy} onClick={() => void add()}>Ajouter ce lieu</Button>
          </div>
        </div>
      )}
      <Dialog open={managing} onClose={() => setManaging(false)} title="Mes lieux" wide><PlacesAdmin onRename={onRename} /></Dialog>
    </div>
  );
}
/** One place for a date: picked in the list (or the business address), or a new one, kept for next time. */
function PlacePicker({ value, onChange, home }: { value: string; onChange: (v: string) => void; home?: string }) {
  const lines = usePlaceLines();
  // A place written before on this date and no longer in the list stays shown and kept.
  const all = value && value !== home && !lines.includes(value) ? [value, ...lines] : lines;
  return (
    <div className="space-y-2">
      <Select aria-label="Lieu" value={value === home ? "" : value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{home ? `Adresse de l'entreprise (${home})` : "Adresse de l'entreprise"}</option>
        {all.map((l) => <option key={l} value={l}>{l}</option>)}
      </Select>
      <PlaceTools onAdd={onChange} onRename={(was, now) => value === was && onChange(now)} />
    </div>
  );
}
/** The manager's list of places, chosen afterwards in services and dates. */
export function PlacesAdmin({ onRename }: { onRename?: (was: string, now: string) => void } = {}) {
  const { supabase } = useContent();
  // A corrected place follows in the services that use it; the dates to come only if the manager says so.
  const follow = async (saved: any, created: boolean, before?: any): Promise<string | null> => {
    if (created || !before || !supabase) return null;
    const was = placeLine(before), now = placeLine(saved);
    if (was === now) return null;
    // Compared here: an address holds commas, which a filter on a list would cut.
    const { data, error } = await supabase.from("usin_services").select("id, places");
    if (error) return error.message;
    for (const s of ((data ?? []) as { id: string; places: string[] | null }[]).filter((x) => x.places?.includes(was))) {
      const r = await supabase.from("usin_services").update({ places: s.places!.map((p) => (p === was ? now : p)) }).eq("id", s.id);
      if (r.error) return r.error.message;
    }
    const at = new Date().toISOString();
    const { data: next } = await supabase.from("usin_slots").select("id").eq("location", was).gte("starts_at", at).limit(1000);
    const ids = ((next ?? []) as { id: string }[]).map((x) => x.id);
    const count = ids.length;
    if (count && (await confirmAction(`Changer aussi l'adresse de ${count} date${count > 1 ? "s" : ""} à venir ?`, false))) {
      for (let i = 0; i < ids.length; i += 100) {
        const part = ids.slice(i, i + 100);
        const r = await supabase.from("usin_slots").update({ location: now }).in("id", part);
        if (r.error) return r.error.message;
        // The bookings already made on these dates show the corrected address too.
        const r2 = await supabase.from("usin_bookings").update({ location: now }).in("slot_id", part).eq("location", was);
        if (r2.error) return r2.error.message;
      }
    }
    onRename?.(was, now);
    invalidate("booking:");
    return null;
  };
  const used = async (row: any) => {
    if (!supabase) return null;
    const { data } = await supabase.from("usin_services").select("title, places");
    const names = ((data ?? []) as { title: string; places: string[] | null }[]).filter((x) => x.places?.includes(placeLine(row))).map((x) => x.title);
    return names.length ? `Ce lieu est encore choisi dans : ${names.slice(0, 4).join(", ")}${names.length > 4 ? "…" : ""}. Décochez-le d'abord dans ${names.length > 1 ? "ces prestations" : "cette prestation"}.` : null;
  };
  return (
    <CrudTable
      table="usin_places"
      title="Lieux"
      hint="Les lieux où vous recevez (cabinet, salle, extérieur…). Ils se choisissent ensuite dans les prestations et les dates de l'agenda, sans les retaper."
      addLabel="Nouveau lieu"
      nouns={{ add: "Nouveau lieu", edit: "Modifier le lieu" }}
      orderBy="sort_order"
      ascending
      defaults={{ is_active: true }}
      onChange={() => invalidate("booking:places")}
      afterSave={follow}
      canDelete={used}
      columns={[
        { key: "name", label: "Nom du lieu (ex. Cabinet, Salle Zen, En plein air)", required: true, list: true },
        { key: "address", label: "Adresse (tapez pour voir les propositions)", type: "address", list: true },
        { key: "is_active", label: "Proposé dans les prestations et l'agenda", type: "boolean", list: true },
        { key: "sort_order", label: "Ordre", type: "number" },
      ]}
    />
  );
}

/** Manager's list of bookings: status, payments (cash / transfer), contact. */
export function BookingList() {
  const { lang } = useContent();
  const [paying, setPaying] = useState<BookingRow | null>(null);
  const packs = usePackDates();
  const services = useServices();
  const [planning, setPlanning] = useState<BookingRow | null>(null);
  const priceOf = (r: { service_id?: string | null; price_id?: string | null }) => {
    const list = services.data?.find((x) => x.prices.some((p) => p.id === r.price_id))?.prices ?? [];
    return list.length > 1 ? list.find((p) => p.id === r.price_id)?.label : null;
  };
  const missing = (id: string) => packs.of(id).filter((d) => !d.slot_id).length;
  return (
    <>
      <CrudTable
        table="usin_bookings"
        title="Réservations"
        hint="Les réservations faites sur le site. Encaissez ici un paiement reçu en espèces ou par virement."
        select="*, service:usin_services(title, kind), slot:usin_slots(*)"
        // A payment left on the Stripe page frees the place after 30 minutes: such a booking is not shown.
        filter={(q) => q.or(`status.neq.pending,paid_cents.gt.0,created_at.gt."${new Date(Date.now() - 30 * 60_000).toISOString()}"`)}
        noCreate
        label={(r) => (
          <span className="block min-w-0">
            <span className="block font-medium">
              {r.first_name} {r.last_name} · {fullName(r.service?.title ?? "—", priceOf(r as never))}
            </span>
            <span className="block text-sm capitalize text-neutral-600 dark:text-neutral-400">{r.kind === "callback" ? `À rappeler · ${r.phone ?? ""}` : r.slot ? fmtDateTime(r.slot.starts_at, lang) : ""}</span>
          </span>
        )}
        columns={[
          {
            key: "status", label: "Statut", type: "select", list: true,
            options: [
              { value: "pending", label: "Paiement en attente" }, { value: "confirmed", label: "Confirmée" }, { value: "partial", label: "Paiement en cours" },
              { value: "paid", label: "Payée" }, { value: "done", label: "Terminée" }, { value: "cancelled", label: "Annulée" },
            ],
          },
          { key: "total_cents", label: "Total", type: "money", list: true },
          { key: "paid_cents", label: "Payé", type: "money", list: true, readOnly: true },
          { key: "first_name", label: "Prénom", required: true },
          { key: "last_name", label: "Nom" },
          { key: "email", label: "Email", type: "email", required: true },
          { key: "phone", label: "Téléphone" },
          { key: "location", label: "Lieu" },
          { key: "message", label: "Message", type: "textarea" },
        ]}
        actions={(r) => (
          <>
            {packs.of(r.id).length > 0 && r.status !== "cancelled" && (
              <Button size="sm" variant="secondary" onClick={() => setPlanning(r as BookingRow)}>
                Dates{missing(r.id) ? ` (${missing(r.id)} à fixer)` : ""}
              </Button>
            )}
            {r.status !== "cancelled" && r.total_cents > r.paid_cents && (
              <Button size="sm" variant="secondary" onClick={() => setPaying(r as BookingRow)}>
                Encaisser
              </Button>
            )}
          </>
        )}
      />
      {planning && (
        <Dialog open onClose={() => setPlanning(null)} title={`Dates de ${planning.first_name} ${planning.last_name}`.trim()} wide>
          <div className="space-y-3">
            <p className="text-sm text-neutral-600 dark:text-neutral-400">Une place est gardée à chaque date. Le client est prévenu par email quand vous en fixez une.</p>
            <PackDates admin booking={planning} dates={packs.of(planning.id)} />
          </div>
        </Dialog>
      )}
      <PaymentDialog booking={paying} onClose={() => setPaying(null)} />
    </>
  );
}

/** Manager's services and prices (deposit and instalments per price). */
export function BookingServices({ categories: given }: { categories?: { value: string; label: string }[] } = {}) {
  const cats = useCategories();
  const categories = given ?? (cats.data ?? []).map((c) => ({ value: c.key, label: c.label + (c.is_published ? "" : " (masquée)") }));
  const services = useServices();
  const placeOpts = usePlaceOptions(services.data);
  const options = (services.data ?? []).map((s) => ({ value: s.id, label: s.title }));
  return (
    <div className="space-y-8">
      <CrudTable
        table="usin_services"
        title="Prestations"
        hint="Ce que vos clients peuvent réserver. « Rendez-vous » : une personne par créneau. « Groupe » : atelier, cours ou formation avec des places."
        orderBy="sort_order"
        ascending
        defaults={{ kind: "appointment", modes: ["onsite"], duration_min: 60, is_published: true }}
        columns={[
          { key: "title", label: "Nom", required: true, list: true },
          { key: "category", label: "Catégorie", type: "select", list: true, options: categories, hint: "Gérez la liste dans « Catégories »" },
          { key: "kind", label: "Type", type: "select", list: true, options: [{ value: "appointment", label: "Rendez-vous" }, { value: "session", label: "Groupe (places)" }] },
          { key: "duration_min", label: "Durée en minutes", type: "number", silent: true },
          { key: "slug", label: "Adresse", type: "slug" },
          { key: "summary", label: "Résumé (cartes et haut de page)", type: "textarea" },
          { key: "body", label: "Texte complet de la page", type: "textarea", rich: true },
          { key: "duration_label", label: "Durée", input: (v, _set, row, setRow) => <DurationField key={row.id ?? "new"} value={v} minutes={row.duration_min} onChange={(label, min) => setRow({ ...row, duration_label: label, ...(min ? { duration_min: min } : {}) })} />, hint: "Ce que lisent les clients. Si chaque tarif a la sienne, elle s'écrit dans le tarif." },
          { key: "image_url", label: "Photo", type: "image" },
          { key: "modes", label: "Comment", type: "multi", options: [{ value: "onsite", label: "Sur place" }, { value: "online", label: "En ligne (visio)" }, { value: "distance", label: "À distance" }, { value: "home", label: "À domicile" }] },
          { key: "places", label: "À quelle adresse ?", type: "multi", options: placeOpts, showIf: (r) => !Array.isArray(r.modes) || r.modes.includes("onsite"), input: (v, set) => <PlacesField value={v} onChange={set} options={placeOpts.map((o) => o.value)} />, below: (v, set) => <PlaceTools onAdd={(line) => set([...new Set([...(Array.isArray(v) ? v : []), line])])} onRename={(was, now) => Array.isArray(v) && v.includes(was) && set(v.map((x) => (x === was ? now : x)))} /> },
          { key: "payment", label: "Paiement", type: "select", emptyLabel: "Comme dans les réglages", options: [{ value: "onsite", label: "Sur place" }, { value: "online", label: "En ligne" }, { value: "both", label: "Au choix du client" }] },
          { key: "deposit_cents", label: "Acompte en ligne", type: "money", hint: "Vide = celui du tarif, sinon le pourcentage des réglages" },
          { key: "is_published", label: "Visible sur le site", type: "boolean" },
          { key: "sort_order", label: "Ordre", type: "number" },
        ]}
      />
      <CrudTable
        table="usin_service_prices"
        title="Tarifs"
        hint="Un ou plusieurs tarifs par prestation. Acompte et paiement en plusieurs fois : réglés tarif par tarif."
        orderBy="sort_order"
        ascending
        defaults={{ installments: 1 }}
        label={(r) => `${options.find((o) => o.value === r.service_id)?.label ?? "—"} · ${r.label || "Tarif"}`}
        columns={[
          { key: "service_id", label: "Prestation", type: "select", required: true, options },
          { key: "label", label: "Nom du tarif" },
          { key: "amount_cents", label: "Prix", type: "money", required: true, list: true },
          { key: "deposit_cents", label: "Acompte", type: "money", hint: "Vide = celui de la prestation ou des réglages" },
          { key: "installments", label: "Solde payable en", type: "select", list: true, options: [{ value: "1", label: "1 fois" }, { value: "2", label: "2 fois" }, { value: "3", label: "3 fois" }] },
          { key: "sort_order", label: "Ordre", type: "number" },
        ]}
      />
    </div>
  );
}


/** « 1 h 30 », « 2 jours »… read back as a number and a unit; anything else stays the manager's own words. */
type Unit = "min" | "h" | "j" | "we" | "txt";
function readDuration(label?: string | null, minutes?: number | null): { n: string; u: Unit } {
  const l = (label ?? "").trim();
  const h = l.match(/^(\d+)\s*h(?:eures?)?\s*(\d{1,2})?(?:\s*min)?$/i);
  if (h) return { n: String(Number(h[1]) + Number(h[2] ?? 0) / 60).replace(".", ","), u: Number(h[2] ?? 0) % 15 ? "txt" : "h" };
  const m = l.match(/^(\d+)\s*min(?:utes?)?$/i);
  if (m) return { n: m[1], u: "min" };
  const d = l.match(/^(\d+)\s*(?:jours?|journées?)$/i);
  if (d) return { n: d[1], u: "j" };
  const w = l.match(/^(\d+)\s*week-?\s?ends?$/i);
  if (w) return { n: w[1], u: "we" };
  if (l) return { n: "", u: "txt" };
  if (minutes) return minutes % 60 ? { n: String(minutes), u: "min" } : { n: String(minutes / 60), u: "h" };
  return { n: "", u: "h" };
}
/** « 2 journées en week-end + 1 atelier » → 2 ; « 1 week-end » → 2 ; anything unsure → 1 (« 1 à 2 journées », « 3 week-ends »). */
function daysOf(label?: string | null): number {
  const l = (label ?? "").trim();
  const d = l.match(/^(\d+)\s*(?:jours?|journées?)(?![\p{L}])/iu);
  if (d) return Number(d[1]);
  return /^(?:1|un)\s*week-?\s?end(?!s)/i.test(l) ? 2 : 1;
}
function writeDuration(n: string, u: Unit): { label: string; min?: number } {
  const v = Number(n.replace(",", "."));
  if (!n.trim() || !(v > 0)) return { label: "" };
  if (u === "min") return { label: `${Math.round(v)} min`, min: Math.min(1440, Math.max(5, Math.round(v))) };
  if (u === "h") {
    const t = Math.round(v * 60);
    return { label: t % 60 ? (t < 60 ? `${t} min` : `${Math.floor(t / 60)} h ${String(t % 60).padStart(2, "0")}`) : `${t / 60} h`, min: Math.min(1440, Math.max(5, t)) };
  }
  // Days: a new date in the agenda starts from a full day (its hours are set there).
  const k = Math.round(v) || 1;
  return { label: u === "j" ? `${k} jour${k > 1 ? "s" : ""}` : `${k} week-end${k > 1 ? "s" : ""}`, min: 480 };
}
/** One duration: a number and its unit (minutes, hours, days, week-ends), or a text of one's own. */
function DurationField({ value, minutes, onChange }: { value?: string | null; minutes?: number | null; onChange: (label: string, minutes?: number) => void }) {
  const [d, setD] = useState(() => readDuration(value, minutes));
  const send = (next: { n: string; u: Unit }) => {
    setD(next);
    if (next.u === "txt") return;
    const w = writeDuration(next.n, next.u);
    onChange(w.label, w.min);
  };
  const shown = d.u === "txt" ? "" : writeDuration(d.n, d.u).label;
  return (
    <div className="space-y-1.5">
      <div className="flex gap-2">
        {d.u === "txt" ? (
          <Input aria-label="Durée" className="min-w-0 flex-1" value={value ?? ""} placeholder="3 week-ends + ateliers" maxLength={80} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <Input aria-label="Durée" className="w-20 shrink-0" inputMode="decimal" value={d.n} placeholder="1" onChange={(e) => send({ ...d, n: e.target.value.replace(/[^\d.,]/g, "") })} />
        )}
        <Select aria-label="Unité de durée" className={d.u === "txt" ? "w-36 shrink-0" : "min-w-0 flex-1"} value={d.u} onChange={(e) => send({ n: d.n, u: e.target.value as Unit })}>
          <option value="min">minutes</option>
          <option value="h">heures</option>
          <option value="j">jours</option>
          <option value="we">week-ends</option>
          <option value="txt">Autre texte</option>
        </Select>
      </div>
      {shown && shown !== `${d.n} ${d.u}` && d.u === "h" && <span className="block text-xs text-neutral-500">Affiché : {shown}</span>}
    </div>
  );
}

type PriceDraft = { duration?: string; id?: string; /** Chosen here for a new price, so that a pack can already include it. */ nid?: string; includes?: string[]; label: string; amount: string; deposit: string; installments: string; open?: boolean };
const blankPrice = (): PriceDraft => ({ nid: crypto.randomUUID(), label: "", amount: "", deposit: "", installments: "1" });
const toEuros = (c: number | null | undefined) => (c == null ? "" : (c / 100).toFixed(2).replace(/\.00$/, "").replace(".", ","));
const toCents = (v: string) => { const n = Number(v.replace(/\s|€/g, "").replace(",", ".")); return v.trim() === "" || !isFinite(n) ? null : Math.round(n * 100); };

/**
 * The prices of a service, inside its window: one price by default, more if needed (« Séance », « Forfait 3 séances »),
 * each with its payment options (deposit, balance in 2 or 3 times) folded away. Kept in `into` until the service is saved.
 */
function PricesEditor({ serviceId, into }: { serviceId?: string; into: { current: { list: PriceDraft[]; original: string[]; first?: PriceDraft[] } } }) {
  const { supabase } = useContent();
  const [list, setList] = useState<PriceDraft[] | null>(serviceId ? null : [blankPrice()]);
  useEffect(() => {
    // Fresh memory for each window: never the prices of the service edited before.
    into.current = { list: serviceId ? [] : list ?? [], original: [] };
    if (!serviceId || !supabase) return;
    supabase.from("usin_service_prices").select("*").eq("service_id", serviceId).order("sort_order").then(({ data }) => {
      const rows = (data ?? []).map((r: any) => ({ id: r.id, label: r.label ?? "", amount: toEuros(r.amount_cents), deposit: toEuros(r.deposit_cents), installments: String(r.installments ?? 1), includes: r.includes ?? undefined, duration: r.duration_label === undefined ? undefined : r.duration_label ?? "" }));
      into.current = { list: rows, original: rows.map((r) => r.id!), first: rows.map((r) => ({ ...r })) };
      setList(rows.length ? rows : [blankPrice()]);
    });
  }, [serviceId]);
  useEffect(() => { if (list) into.current = { ...into.current, list }; }, [list]);
  if (!list) return <Skeleton className="h-24" />;
  const set = (i: number, patch: Partial<PriceDraft>) => setList(list.map((p, k) => (k === i ? { ...p, ...patch } : p)));
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-500">Tarifs</p>
      {list.map((p, i) => (
        <div key={p.id ?? "n" + i} className="space-y-2 rounded-2xl border border-black/10 p-3 dark:border-white/10">
          <div className="flex items-end gap-2">
            <Field label={i ? "Nom du tarif" : "Nom du tarif (facultatif)"} className="min-w-0 flex-1"><Input value={p.label} placeholder={i ? "Forfait 3 séances" : "Séance"} maxLength={80} onChange={(e) => set(i, { label: e.target.value })} /></Field>
            <Field label="Prix (€)" className="w-28 shrink-0"><Input value={p.amount} inputMode="decimal" placeholder="60" onChange={(e) => set(i, { amount: e.target.value })} /></Field>
            {list.length > 1 && <Button size="sm" variant="ghost" aria-label="Retirer ce tarif" onClick={() => setList(list.filter((_, k) => k !== i))}>✕</Button>}
          </div>
          <div className="space-y-1.5"><span className="block text-sm font-medium text-neutral-800 dark:text-neutral-200">Durée (facultatif)</span><DurationField value={p.duration} onChange={(label) => set(i, { duration: label })} /></div>
          <button type="button" className="text-sm font-medium text-[var(--brand)]" onClick={() => set(i, { open: !p.open })}>{p.open ? "Masquer les options de paiement" : "Options de paiement" + (p.deposit || p.installments !== "1" ? " (réglées)" : "")}</button>
          {list.length > 1 && (() => {
            const key = p.id ?? p.nid!;
            // A pack includes ordinary prices, never another pack; a price already included is not a pack.
            const others = list.filter((x) => x !== p && !x.includes?.length);
            const inPack = list.some((x) => x !== p && x.includes?.includes(key));
            const on = p.includes ?? [];
            if (inPack || (!others.length && !on.length)) return null;
            const saving = others.filter((x) => on.includes(x.id ?? x.nid!)).reduce((t, x) => t + (toCents(x.amount) ?? 0), 0) - (toCents(p.amount) ?? 0);
            return (
              <details className="rounded-xl bg-black/[0.03] px-3 py-2 dark:bg-white/5" open={on.length > 0}>
                <summary className="cursor-pointer text-sm font-medium">Ce tarif comprend d'autres tarifs (pack, cursus)</summary>
                <div className="mt-2 space-y-1">
                  {others.map((x, k) => {
                    const id = x.id ?? x.nid!;
                    return (
                      <label key={id} className="flex min-h-9 items-center gap-2 text-sm">
                        <input type="checkbox" className="size-4 accent-[var(--brand)]" checked={on.includes(id)} onChange={(e) => set(i, { includes: e.target.checked ? [...on, id] : on.filter((v) => v !== id) })} />
                        {x.label || `Tarif ${k + 1}`}{x.amount ? ` · ${x.amount} €` : ""}
                      </label>
                    );
                  })}
                  <p className="text-xs text-neutral-500">Le client choisit une date pour chacun et paie une seule fois.{on.length > 0 && saving > 0 ? ` Il économise ${toEuros(saving)} €.` : ""}</p>
                </div>
              </details>
            );
          })()}
          {p.open && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Acompte en ligne (€)" hint="Vide = celui de la prestation ou des réglages"><Input value={p.deposit} inputMode="decimal" onChange={(e) => set(i, { deposit: e.target.value })} /></Field>
              <Field label="Solde payable en"><Select value={p.installments} onChange={(e) => set(i, { installments: e.target.value })}><option value="1">1 fois</option><option value="2">2 fois</option><option value="3">3 fois</option></Select></Field>
            </div>
          )}
        </div>
      ))}
      <Button size="sm" variant="secondary" onClick={() => setList([...list, blankPrice()])}>+ Ajouter un tarif</Button>
    </div>
  );
}

/** Saves the prices edited in the window: updates the kept ones, adds the new ones, removes the ones taken out (never one already booked). */
async function savePrices(supabase: any, serviceId: string, draft: { list: PriceDraft[]; original: string[] }): Promise<string | null> {
  const rows = draft.list.filter((p) => p.id || toCents(p.amount) !== null);
  for (const p of rows) if (toCents(p.amount) === null) return "Indiquez le prix de chaque tarif.";
  const known = new Set(rows.map((p) => p.id ?? p.nid));
  for (const [i, p] of rows.entries()) {
    const v = { ...(p.includes ? { includes: p.includes.filter((x) => known.has(x)) } : {}), ...(p.duration !== undefined ? { duration_label: p.duration.trim() || null } : {}), service_id: serviceId, label: p.label.trim(), amount_cents: toCents(p.amount), deposit_cents: toCents(p.deposit), installments: Number(p.installments) || 1, sort_order: i };
    const res = p.id ? await supabase.from("usin_service_prices").update(v).eq("id", p.id) : await supabase.from("usin_service_prices").insert({ ...(p.nid ? { id: p.nid } : {}), ...v });
    if (res.error) return res.error.message;
  }
  const kept = new Set(rows.map((p) => p.id).filter(Boolean));
  for (const id of draft.original.filter((x) => !kept.has(x))) {
    const res = await supabase.from("usin_service_prices").delete().eq("id", id);
    if (res.error) return "Un tarif retiré a déjà été réservé : il a été gardé pour ne rien perdre.";
  }
  invalidate("booking:services");
  return null;
}

/**
 * The catalogue, in one place: categories on the left; on the right the category's settings, then its services
 * (with their prices inside) and its products, each with its own clear button. Nothing is stored differently.
 */
export function Catalogue({ edit, onDone }: { /** Only the window of this service or product (its address), opened from a page of the site. */ edit?: string; onDone?: () => void } = {}) {
  const { supabase } = useContent();
  const cats = useCategories();
  const services = useServices();
  const placeOpts = usePlaceOptions(services.data);
  const [sel, setSel] = useState<string>("");
  const [allPrices, setAllPrices] = useState(false);
  const [view, setView] = useState<"svc" | "prd" | null>(null);
  const [extrasFor, setExtrasFor] = useState<{ id: string; kind: string; title: string } | null>(null);
  const prices = useRef<{ list: PriceDraft[]; original: string[]; first?: PriceDraft[] }>({ list: [], original: [] });
  // The prices as they were before the last change, for « Annuler ».
  const beforePrices = useRef<Record<string, PriceDraft[]>>({});
  const undoPrices = async (row: any) => {
    const first = beforePrices.current[row.id];
    if (!supabase || !first) return null;
    const { data } = await supabase.from("usin_service_prices").select("id").eq("service_id", row.id);
    const now = ((data ?? []) as { id: string }[]).map((x) => x.id);
    return savePrices(supabase, row.id, { list: first.map((p) => (p.id && now.includes(p.id) ? p : { ...p, id: undefined, nid: p.id })), original: now });
  };
  const shop = useData<{ category: string | null }[] | null>("catalogue:shop", async () => {
    if (!supabase) return { data: null, error: null };
    const { data, error } = await supabase.from("usin_products").select("category").limit(1000);
    return { data: error ? null : data ?? [], error: null };
  }).data;
  const hasShop = !!shop;
  const all = cats.data ?? [];
  const nSvc = (k: string) => (services.data ?? []).filter((x) => !k || x.category === k).length;
  const nPrd = (k: string) => (shop ?? []).filter((x) => !k || x.category === k).length;
  // The switch at the top decides what is managed; the categories follow it (those holding that kind, and empty ones).
  const shown: "svc" | "prd" = !hasShop ? "svc" : view ?? "svc";
  const n = (k: string) => (shown === "svc" ? nSvc(k) : nPrd(k));
  const list = all.filter((c) => n(c.key) > 0 || nSvc(c.key) + nPrd(c.key) === 0);
  const current = list.find((c) => c.key === sel);
  const refreshAll = () => { invalidate("booking:categories"); invalidate("booking:services"); invalidate("catalogue:shop"); invalidate("shop:products"); };
  const removeCategory = async (c: { id: string; key: string; label: string }) => {
    const inside = nSvc(c.key) + nPrd(c.key);
    if (inside) return toast(`« ${c.label} » contient encore ${inside} élément${inside > 1 ? "s" : ""} : déplacez-les vers une autre catégorie (dans leur fiche) ou masquez la catégorie.`, "error");
    if (!supabase || !(await confirmAction(`Supprimer la catégorie « ${c.label} » ?`))) return;
    const { error } = await supabase.from("usin_service_categories").delete().eq("id", c.id);
    if (error) return toast(error.message, "error");
    toast("Catégorie supprimée");
    setSel("");
    refreshAll();
  };
  const one = edit ? { windowOnly: true, openRow: (r: any) => r.slug === edit || r.id === edit, onClosed: onDone } : {};
  const options = all.map((c) => ({ value: c.key, label: c.label + (c.is_published ? "" : " (masquée)") }));
  const addCategory = async () => {
    const name = window.prompt("Nom de la nouvelle catégorie ?");
    if (!name?.trim() || !supabase) return;
    const slug = name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
    const { error } = await supabase.from("usin_service_categories").insert({ slug, label: name.trim(), is_published: true, sort_order: list.length + 1 });
    if (error) return toast(/duplicate|unique/.test(error.message) ? "Cette catégorie existe déjà." : error.message, "error");
    invalidate("booking:categories");
    invalidate("admin:usin_service_categories");
    setSel(slug);
    refreshAll();
  };
  const move = async (i: number, d: number) => {
    const a = list[i], b = list[i + d];
    const ia = all.indexOf(a as never), ib = all.indexOf(b as never);
    if (!a || !b || !supabase) return;
    await supabase.from("usin_service_categories").update({ sort_order: ib }).eq("id", a.id);
    await supabase.from("usin_service_categories").update({ sort_order: ia }).eq("id", b.id);
    invalidate("booking:categories");
  };
  const pill = (on: boolean) => cn("flex min-h-11 w-auto items-center whitespace-nowrap lg:w-full justify-between gap-2 rounded-2xl px-3 py-2 text-left text-sm transition", on ? "bg-[var(--brand)] text-white" : "hover:bg-black/5 dark:hover:bg-white/10");
  const ids = (services.data ?? []).filter((x) => !sel || x.category === sel).map((x) => x.id);
  const from = (id: string) => {
    const p = (services.data ?? []).find((x) => x.id === id)?.prices ?? [];
    const min = p.length ? Math.min(...p.map((x) => x.amount_cents)) : null;
    return min === null ? "Sans tarif" : (p.length > 1 ? "à partir de " : "") + money(min);
  };
  const where = current ? " · " + current.label : "";
  // Services brought into another one are listed apart (« Prestations réunies »). A database not updated yet has none.
  const knowsMerge = (services.data ?? []).some((x) => "merged_into" in x);
  const servicesTable = (
    <CrudTable
      key={"svc-" + sel + (knowsMerge ? "-m" : "")}
      table="usin_services"
      title={"Prestations" + where}
      hint="Ce qu'on réserve : un soin, une consultation, un atelier, une formation. Les tarifs se règlent dans la fiche."
      addLabel="Nouvelle prestation"
      onChange={refreshAll}
      nouns={{ add: "Nouvelle prestation", edit: "Modifier la prestation" }}
      canDelete={async (r) => {
        if (!supabase || !knowsMerge) return null;
        const { data } = await supabase.from("usin_services").select("title").eq("merged_into", r.id);
        return data?.length ? `Cette fiche contient ${data.map((x: { title: string }) => `« ${x.title} »`).join(", ")} : séparez-les d'abord (« Prestations réunies »), ou masquez la fiche.` : null;
      }}
      orderBy="sort_order"
      ascending
      where={sel ? { category: sel } : undefined}
      filter={knowsMerge ? (q) => q.is("merged_into", null) : undefined}
      defaults={{ kind: "appointment", modes: ["onsite"], duration_min: 60, is_published: true }}
      label={(r) => <span>{r.title}<span className="block text-sm font-normal text-neutral-500">{from(r.id)}</span></span>}
      extra={{ before: "Réservation", node: (r) => <PricesEditor key={r.id ?? "new"} serviceId={r.id} into={prices} /> }}
      afterSave={(saved) => {
        if (prices.current.first) beforePrices.current[saved.id] = prices.current.first;
        return supabase ? savePrices(supabase, saved.id, prices.current) : Promise.resolve(null);
      }}
      undoSave={undoPrices}
      {...one}
      columns={[
        { key: "image_url", label: "Photo", type: "image", list: true, section: "Présentation" },
        { key: "title", label: "Nom", required: true },
        { key: "category", label: "Catégorie", type: "select", options },
        { key: "is_published", label: "Visible sur le site", type: "boolean", list: true },
        { key: "summary", label: "Résumé (cartes et haut de page)", type: "textarea" },
        { key: "body", label: "Texte complet de la page", type: "textarea", rich: true },
        { key: "kind", label: "Comment on réserve", type: "select", section: "Réservation", options: [{ value: "appointment", label: "Rendez-vous (un créneau)" }, { value: "session", label: "En groupe (dates avec places)" }] },
        { key: "duration_label", label: "Durée", input: (v, _set, row, setRow) => <DurationField key={row.id ?? "new"} value={v} minutes={row.duration_min} onChange={(label, min) => setRow({ ...row, duration_label: label, ...(min ? { duration_min: min } : {}) })} />, hint: "Ce que lisent les clients. Si chaque tarif a la sienne, elle s'écrit dans le tarif." },
        { key: "duration_min", label: "Durée en minutes", type: "number", silent: true },
        { key: "modes", label: "Comment ça se passe", type: "multi", options: [{ value: "onsite", label: "Sur place" }, { value: "online", label: "En ligne (visio)" }, { value: "distance", label: "À distance" }, { value: "home", label: "À domicile" }] },
        { key: "places", label: "À quelle adresse ?", type: "multi", options: placeOpts, showIf: (r) => !Array.isArray(r.modes) || r.modes.includes("onsite"), input: (v, set) => <PlacesField value={v} onChange={set} options={placeOpts.map((o) => o.value)} />, below: (v, set) => <PlaceTools onAdd={(line) => set([...new Set([...(Array.isArray(v) ? v : []), line])])} onRename={(was, now) => Array.isArray(v) && v.includes(was) && set(v.map((x) => (x === was ? now : x)))} /> },
        { key: "payment", label: "Paiement", type: "select", section: "Paiement", emptyLabel: "Comme dans les réglages", options: [{ value: "onsite", label: "Sur place" }, { value: "online", label: "En ligne" }, { value: "both", label: "Au choix du client" }] },
        { key: "deposit_cents", label: "Acompte en ligne (pour tous ses tarifs)", type: "money" },
        { key: "slug", label: "Adresse de la page", type: "slug", section: "Avancé" },
        { key: "sort_order", label: "Ordre", type: "number" },
      ]}
    />
  );
  const productsTable = hasShop && (
    <CrudTable
      key={"prd-" + sel}
      {...one}
      table="usin_products"
      title={"Produits" + where}
      hint="Ce qu'on achète : un objet, un e-book, des vidéos ou des sons."
      addLabel="Nouveau produit"
      onChange={refreshAll}
      undoSave={async () => null}
      afterSave={async (saved, created) => { if (created && saved.kind === "digital" && saved.id) setExtrasFor({ id: saved.id, kind: "digital", title: saved.title }); return null; }}
      nouns={{ add: "Nouveau produit", edit: "Modifier le produit" }}
      orderBy="sort_order"
      ascending
      where={sel ? { category: sel } : undefined}
      defaults={{ is_published: true, kind: "physical" }}
      label={(r) => <span>{r.title}<span className="block text-sm font-normal text-neutral-500">{money(r.price_cents)} · {r.kind === "digital" ? "Numérique" : "Objet"}</span></span>}
      extra={{ before: "Avancé", node: (r) => r.kind === "digital" ? (
        <div className="space-y-2 rounded-2xl bg-[var(--brand)]/5 p-4">
          <p className="text-sm font-semibold">Ce que reçoit l'acheteur</p>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">Vidéos, sons, PDF, images et textes, visibles seulement après l'achat.</p>
          {r.id ? <div><ProductExtrasButton row={r as never} /></div> : <p className="text-sm text-neutral-600 dark:text-neutral-400">En enregistrant ce nouveau produit, la fenêtre pour ajouter les vidéos, sons, PDF et images s'ouvre aussitôt.</p>}
        </div>
      ) : null }}
      columns={[
        { key: "image_url", label: "Photo", type: "image", list: true, section: "Présentation" },
        { key: "title", label: "Nom", required: true },
        { key: "category", label: "Catégorie", type: "select", options },
        { key: "is_published", label: "En vente", type: "boolean", list: true },
        { key: "summary", label: "Résumé", type: "textarea" },
        { key: "body", label: "Description", type: "textarea" },
        { key: "price_cents", label: "Prix", type: "money", required: true, section: "Prix et type" },
        { key: "compare_cents", label: "Ancien prix (barré)", type: "money" },
        { key: "kind", label: "Type", type: "select", options: [{ value: "physical", label: "Objet (envoi ou retrait)" }, { value: "digital", label: "Numérique (fichier, vidéo ou son)" }] },
        { key: "stock", label: "Stock", type: "number", hint: "Vide = illimité", showIf: (r) => r.kind !== "digital" },
        { key: "file_url", label: "Lien d'un fichier à télécharger (facultatif, rare)", type: "url", hint: "Pas pour les vidéos ni les sons : ils s'ajoutent dans « Contenu réservé », où ils restent privés.", showIf: (r) => r.kind === "digital" && !!r.file_url },
        { key: "slug", label: "Adresse de la page", type: "slug", section: "Avancé" },
        { key: "sort_order", label: "Ordre", type: "number" },
      ]}
      actions={(r) => (r.kind === "digital" ? <ProductExtrasButton row={r as never} /> : null)}
    />
  );
  const tab = (id: "svc" | "prd", text: string, n: number) => (
    <button type="button" role="tab" aria-selected={shown === id} onClick={() => { setView(id); if (sel && (id === "svc" ? nPrd(sel) : nSvc(sel)) > 0 && (id === "svc" ? nSvc(sel) : nPrd(sel)) === 0) setSel(""); }}
      className={cn("flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition sm:flex-none", shown === id ? "bg-white text-neutral-900 shadow-sm dark:bg-neutral-700 dark:text-white" : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-300")}>
      {text}<span className={cn("rounded-full px-2 text-xs", shown === id ? "bg-[var(--brand)]/10 text-[var(--brand)]" : "bg-black/5 dark:bg-white/10")}>{n}</span>
    </button>
  );
  if (edit) {
    if (!services.data) return null;
    return services.data.some((x) => x.slug === edit || x.id === edit) ? servicesTable : productsTable || null;
  }
  return (
    <div className="space-y-6">
      {hasShop && (
          <div role="tablist" aria-label="Que voulez-vous gérer ?" className="flex w-full gap-1 rounded-full bg-black/5 p-1 sm:w-auto sm:inline-flex dark:bg-white/10">
            {tab("svc", "Prestations", nSvc(""))}
            {tab("prd", "Produits", nPrd(""))}
          </div>
        )}
    <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
      <aside className="space-y-2 lg:sticky lg:top-24 lg:self-start">
        <SectionTitle title="Catalogue" hint="Choisissez une catégorie pour voir et modifier ce qu'elle contient." />
        <div className="-mx-1 flex gap-1 overflow-x-auto pb-1 lg:mx-0 lg:flex-col lg:overflow-visible">
          <button type="button" className={cn(pill(!sel), "shrink-0 lg:shrink")} onClick={() => setSel("")}>
            <span>Tout</span>
            <span className="text-xs opacity-70">{n("")}</span>
          </button>
          {list.map((c, i) => (
            <div key={c.id} className="group flex shrink-0 items-center gap-1 lg:shrink">
              <button type="button" className={pill(sel === c.key)} onClick={() => setSel(c.key)}>
                <span className={cn("truncate", !c.is_published && "line-through opacity-70")}>{c.label}</span>
                <span className="text-xs opacity-70">{n(c.key)}</span>
              </button>
              <span className="hidden flex-col lg:flex">
                <button type="button" aria-label="Monter" className="px-1 text-xs opacity-50 hover:opacity-100 disabled:opacity-20" disabled={!i} onClick={() => void move(i, -1)}>▲</button>
                <button type="button" aria-label="Descendre" className="px-1 text-xs opacity-50 hover:opacity-100 disabled:opacity-20" disabled={i === list.length - 1} onClick={() => void move(i, 1)}>▼</button>
              </span>
            </div>
          ))}
        </div>
        <Button variant="secondary" size="sm" onClick={() => void addCategory()}>+ Catégorie</Button>
      </aside>
      <div className="min-w-0 space-y-6">
        {current && (
          <details className="group rounded-3xl border border-black/10 p-4 dark:border-white/10">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
              <span><span className="block font-semibold">Réglages de la catégorie « {current.label} »</span><span className="block text-sm text-neutral-500">Nom, visibilité, photo, introduction, adresse, Google</span></span>
              <span className="text-xl text-neutral-400 transition group-open:rotate-45">+</span>
            </summary>
            <div className="mt-4">
              <CrudTable
                key={"cat-" + current.key}
                table="usin_service_categories"
                title={`Catégorie « ${current.label} »`}
                hint="Une catégorie qui contient encore des éléments ne se supprime pas : déplacez-les ou masquez-la."
                noCreate
                noDelete
                onChange={refreshAll}
                actions={(r) => <Button size="sm" variant="ghost" className="text-red-600" onClick={() => void removeCategory(r as never)}>Supprimer la catégorie</Button>}
                filter={(q) => q.eq("key", current.key)}
                columns={[
                  { key: "label", label: "Nom", required: true, list: true },
                  { key: "is_published", label: "Visible sur le site", type: "boolean", list: true },
                  { key: "image_url", label: "Photo", type: "image" },
                  { key: "intro", label: "Texte d'introduction", type: "textarea", rich: true },
                  { key: "slug", label: "Adresse de la page", type: "slug", from: "label", required: true },
                  { key: "seo_title", label: "Titre dans Google" },
                  { key: "seo_description", label: "Description dans Google", type: "textarea" },
                  { key: "path", label: "Page du site (avancé)", hint: "Vide = page automatique" },
                ]}
              />
            </div>
          </details>
        )}
        {shown === "prd" ? productsTable : servicesTable}
        {shown === "svc" && <MergeServices services={(services.data ?? []).filter((x) => !sel || x.category === sel)} onDone={refreshAll} />}
        {extrasFor && <ProductExtrasButton row={extrasFor} autoOpen onClosed={() => setExtrasFor(null)} />}
        {shown === "svc" && <div>
          <button type="button" className="text-sm font-medium text-[var(--brand)]" onClick={() => setAllPrices(!allPrices)}>{allPrices ? "Masquer la vue d'ensemble des tarifs" : "Voir tous les tarifs d'un coup d'œil"}</button>
          {allPrices && (
            <div className="mt-4">
              <CrudTable
                key={"prc-" + sel + ids.length}
                table="usin_service_prices"
                title={"Tous les tarifs" + where}
                hint="Pratique pour revoir plusieurs prix d'un coup. Chaque tarif se modifie aussi dans la fiche de sa prestation."
                noCreate
                orderBy="sort_order"
                ascending
                filter={sel ? (q) => q.in("service_id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]) : undefined}
                label={(r) => `${(services.data ?? []).find((x) => x.id === r.service_id)?.title ?? "—"} · ${r.label || "Tarif"}`}
                columns={[
                  { key: "service_id", label: "Prestation", type: "select", required: true, options: (services.data ?? []).map((x) => ({ value: x.id, label: x.title })) },
                  { key: "label", label: "Nom du tarif" },
                  { key: "amount_cents", label: "Prix", type: "money", required: true, list: true },
                  { key: "deposit_cents", label: "Acompte", type: "money" },
                  { key: "installments", label: "Solde payable en", type: "select", list: true, options: [{ value: "1", label: "1 fois" }, { value: "2", label: "2 fois" }, { value: "3", label: "3 fois" }] },
                  { key: "sort_order", label: "Ordre", type: "number" },
                ]}
              />
            </div>
          )}
        </div>}
      </div>
    </div>
    </div>
  );
}

/** « Réunir des prestations » : several (level 1, 2, 3…) become the prices of one; and « Séparer » to go back. */
function MergeServices({ services, onDone }: { services: BookingService[]; onDone: () => void }) {
  const { supabase } = useContent();
  const all = useServices().data ?? [];
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [main, setMain] = useState("");
  const [isPack, setIsPack] = useState(true);
  const [apart, setApart] = useState<string[]>([]);
  const [texts, setTexts] = useState(true);
  const [busy, setBusy] = useState(false);
  const gone = useData<{ id: string; title: string; merged_into: string }[]>("booking:merged", async () => {
    if (!supabase) return { data: [], error: null };
    const { data, error } = await supabase.from("usin_services").select("id, title, merged_into").not("merged_into", "is", null).order("title");
    return { data: error ? [] : data ?? [], error: null };
  });
  const list = services.filter((s) => picked.includes(s.id));
  const target = list.find((s) => s.id === main);
  const sources = list.filter((s) => s !== target);
  const packPrice = target?.prices.find((p) => p.includes?.length) ?? target?.prices[0];
  const inside = sources.filter((s) => !apart.includes(s.id));
  const noPrice = sources.find((s) => !s.prices.length);
  const refresh = () => { invalidate("booking:"); invalidate("admin:usin_services"); invalidate("admin:usin_service_prices"); onDone(); };
  const toggle = (s: BookingService) => {
    const next = picked.includes(s.id) ? picked.filter((x) => x !== s.id) : [...picked, s.id];
    setPicked(next);
    // The main one: the full course when there is one, else the first.
    const guess = services.filter((x) => next.includes(x.id)).find((x) => /cursus|pack|forfait|complet|parcours/i.test(x.title));
    if (!next.includes(main) || guess) setMain(guess?.id ?? next[0] ?? "");
    setIsPack(Boolean(guess) || isPack);
  };
  const run = async () => {
    if (!supabase || !target || !sources.length) return;
    setBusy(true);
    const { error } = await supabase.rpc("usin_services_merge", { p_target: target.id, p_sources: sources.map((s) => s.id), p_pack: isPack && inside.length ? packPrice?.id ?? null : null, p_texts: texts, p_included: inside.map((s) => s.id) });
    setBusy(false);
    if (error) return toast(error.message, "error");
    toast("Prestations réunies ✓");
    setOpen(false);
    setPicked([]);
    refresh();
  };
  const split = async (x: { id: string; title: string }) => {
    if (!supabase || !(await confirmAction(`Remettre « ${x.title} » à part, avec sa page, ses tarifs et ses dates ?`))) return;
    const { error } = await supabase.rpc("usin_service_split", { p_service: x.id });
    if (error) return toast(error.message, "error");
    toast("Prestation séparée ✓");
    refresh();
  };
  const merged = (gone.data ?? []).filter((x) => all.some((s) => s.id === x.merged_into));
  return (
    <div className="space-y-3">
      {services.length > 1 && <Button variant="secondary" onClick={() => { setPicked([]); setMain(""); setOpen(true); }}>Réunir des prestations</Button>}
      {merged.length > 0 && (
        <details className="rounded-2xl border border-black/10 p-4 dark:border-white/10">
          <summary className="cursor-pointer text-sm font-medium">Prestations réunies ({merged.length})</summary>
          <ul className="mt-2 divide-y divide-black/5 dark:divide-white/10">
            {merged.map((x) => (
              <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <span className="min-w-0">{x.title}<span className="block text-neutral-500">dans « {all.find((s) => s.id === x.merged_into)?.title} »</span></span>
                <Button size="sm" variant="ghost" onClick={() => void split(x)}>Séparer</Button>
              </li>
            ))}
          </ul>
        </details>
      )}
      <Dialog open={open} onClose={() => setOpen(false)} wide title="Réunir des prestations" footer={<Button loading={busy} disabled={!target || !sources.length || Boolean(noPrice)} onClick={run}>Réunir</Button>}>
        <div className="space-y-5">
          <p className="text-sm text-neutral-600 dark:text-neutral-400">Pour des prestations liées, comme les niveaux d'une même formation : une seule page, et chacune devient un tarif.</p>
          <div className="space-y-2">
            <p className="font-semibold">1. Lesquelles réunir ?</p>
            <div className="grid gap-2 sm:grid-cols-2">{services.map((s) => <Choice key={s.id} on={picked.includes(s.id)} onClick={() => toggle(s)} title={s.title} sub={s.prices.map((p) => money(p.amount_cents)).join(", ") || "Sans tarif"} />)}</div>
          </div>
          {list.length > 1 && (
            <>
              <Field label="2. Quelle page garder ?" hint="Son nom, sa photo et son adresse restent. Les adresses des autres y mènent automatiquement.">
                <Select value={main} onChange={(e) => setMain(e.target.value)}>{list.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</Select>
              </Field>
              {target && packPrice && <Switch checked={isPack} onChange={setIsPack} label={`« ${target.title} » est un pack (${money(packPrice.amount_cents)})`} />}
              {target && packPrice && isPack && (
                <div className="space-y-1 rounded-2xl border border-black/10 p-4 dark:border-white/10">
                  <p className="text-sm font-medium">Ce que le pack comprend</p>
                  {sources.map((s) => (
                    <label key={s.id} className="flex min-h-10 items-center gap-2 text-sm">
                      <input type="checkbox" className="size-5 accent-[var(--brand)]" checked={!apart.includes(s.id)} onChange={(e) => setApart(e.target.checked ? apart.filter((x) => x !== s.id) : [...apart, s.id])} />
                      {s.title}
                    </label>
                  ))}
                  <p className="text-xs text-neutral-500">Décochez ce qui se réserve seulement à part (par exemple le niveau 4). Vous pourrez changer plus tard dans la fiche.</p>
                </div>
              )}
              <Switch checked={texts} onChange={setTexts} label="Reprendre les textes des autres à la suite de sa page" />
              {noPrice && <p className="rounded-xl bg-amber-500/15 p-3 text-sm">Donnez d'abord un tarif à « {noPrice.title} ».</p>}
              <div className="space-y-1 rounded-2xl bg-[var(--brand)]/10 p-4 text-sm">
                <p className="font-semibold">Ce qui va se passer</p>
                <p>« {target?.title} » proposera : {[...sources.map((s) => s.title), ...(isPack && packPrice ? ["le pack complet"] : [])].join(", ")}.</p>
                <p>Les dates de chaque niveau suivent.{isPack ? ` Une date écrite pour « ${target?.title} » entier ne sera plus proposée : donnez-lui un niveau dans l'agenda.` : ""} Les réservations et les paiements existants ne changent pas. Vous pourrez séparer à tout moment.</p>
              </div>
            </>
          )}
        </div>
      </Dialog>
    </div>
  );
}

/** One service or product, changed without leaving the page it is shown on. */
export function OfferEditor({ slug, onDone }: { slug: string; onDone: () => void }) {
  return <Catalogue edit={slug} onDone={onDone} />;
}

const orDefault = (v: unknown, d: string) => (v === undefined || v === null || v === "" ? d : String(v));

/**
 * Categories (« Soins », « Formations »…): added, renamed, reordered or hidden by the manager. A new address keeps the
 * former one (redirect, nothing lost on Google); a category still holding services cannot be deleted (hide it instead).
 */
export function BookingCategories() {
  return (
    <CrudTable
      table="usin_service_categories"
      title="Catégories"
      hint="Regroupez vos prestations selon votre activité. Chaque catégorie a sa page (et apparaît dans le menu quand le site en affiche). Changer l'adresse garde l'ancienne qui redirige ; pour retirer une catégorie qui a des prestations, masquez-la ou déplacez d'abord ses prestations."
      orderBy="sort_order"
      ascending
      defaults={{ is_published: true }}
      columns={[
        { key: "label", label: "Nom", required: true, list: true },
        { key: "slug", label: "Adresse de la page", type: "slug", from: "label", required: true, hint: "Ex. soins-energetiques" },
        { key: "is_published", label: "Visible sur le site", type: "boolean", list: true },
        { key: "intro", label: "Texte d'introduction", type: "textarea", rich: true },
        { key: "image_url", label: "Photo", type: "image" },
        { key: "seo_title", label: "Titre dans Google", hint: "Vide = le nom. Idéal : activité + ville, 60 caractères au plus" },
        { key: "seo_description", label: "Description dans Google", type: "textarea", hint: "120 à 160 caractères" },
        { key: "path", label: "Page du site (avancé)", hint: "Vide = page automatique. Ex. /soins si le site a déjà sa propre page" },
        { key: "sort_order", label: "Ordre", type: "number" },
      ]}
    />
  );
}

/** Manager's booking settings: payment on site / online, default deposit, balance deadline, cancellation delay. */
export function BookingSettings() {
  const { get, save } = useContent();
  const [v, setV] = useState({
    payment: String(get("booking.payment") || "onsite"),
    deposit: orDefault(get("booking.deposit_percent"), "0"),
    balance: orDefault(get("booking.balance_days"), "7"),
    cancel: orDefault(get("booking.cancel_hours"), "24"),
    callback: isOn(get("booking.callback")),
    waitlist: isOn(get("booking.waitlist")),
    gifts: isOn(get("booking.gifts")),
  });
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    try {
      await save("booking.payment", v.payment);
      await save("booking.deposit_percent", Math.min(100, Math.max(0, Number(v.deposit) || 0)));
      await save("booking.balance_days", Math.max(0, Number(v.balance) || 0));
      await save("booking.cancel_hours", Math.max(0, Number(v.cancel) || 0));
      await save("booking.callback", v.callback);
      await save("booking.waitlist", v.waitlist);
      await save("booking.gifts", v.gifts);
      toast("Enregistré ✓");
    } catch (e) {
      toast((e as Error).message, "error");
    }
    setBusy(false);
  };
  return (
    <Card className="space-y-5 p-5 sm:p-6">
      <SectionTitle title="Réglages des réservations" />
      <FormGrid>
        <Field label="Paiement" hint="En ligne : par carte, l'argent arrive sur votre compte Stripe.">
          <Select value={v.payment} onChange={(e) => setV({ ...v, payment: e.target.value })}>
            <option value="onsite">Sur place uniquement</option>
            <option value="both">Sur place ou en ligne, au choix du client</option>
            <option value="online">En ligne uniquement</option>
          </Select>
        </Field>
        <Field label="Acompte par défaut (%)" hint="Utilisé quand ni le tarif ni la prestation n'ont d'acompte. 0 = pas d'acompte.">
          <Input type="number" min={0} max={100} value={v.deposit} onChange={(e) => setV({ ...v, deposit: e.target.value })} />
        </Field>
        <Field label="Solde à régler au plus tard (jours avant)" hint="Paiement en plusieurs fois : la dernière échéance tombe ce nombre de jours avant la date.">
          <Input type="number" min={0} value={v.balance} onChange={(e) => setV({ ...v, balance: e.target.value })} />
        </Field>
        <Field label="Annulation en ligne possible jusqu'à (heures avant)">
          <Input type="number" min={0} value={v.cancel} onChange={(e) => setV({ ...v, cancel: e.target.value })} />
        </Field>
      </FormGrid>
      <div className="space-y-3 border-t border-neutral-200 pt-4 dark:border-neutral-800">
        <p className="text-sm font-semibold">Options proposées aux clients</p>
        <Switch checked={v.callback} onChange={(x) => setV({ ...v, callback: x })} label="« Être rappelé(e) » : le client laisse son numéro au lieu de choisir un créneau" />
        <Switch checked={v.waitlist} onChange={(x) => setV({ ...v, waitlist: x })} label="« Me prévenir des prochaines dates » quand un atelier est complet ou sans date" />
        <Switch checked={v.gifts} onChange={(x) => setV({ ...v, gifts: x })} label="Paiement avec une carte cadeau (si vous vendez des cartes cadeaux)" />
      </div>
      <Button loading={busy} onClick={submit}>
        Enregistrer
      </Button>
    </Card>
  );
}

/**
 * The four management sections, ready for <AdminConsole sections={[…, ...bookingSections()]} />.
 */
export function bookingSections(group = "Réservations"): AdminSection[] {
  return [
    { id: "agenda", label: "Agenda", icon: <CalendarDays className="size-4" />, element: <BookingAgenda />, group },
    { id: "reservations", label: "Réservations", icon: <ListChecks className="size-4" />, element: <BookingList />, group },
    { id: "catalogue", label: "Catalogue", icon: <FolderTree className="size-4" />, element: <Catalogue />, group },
    { id: "lieux", label: "Lieux", icon: <MapPin className="size-4" />, element: <PlacesAdmin />, group },
    { id: "reglages-reservations", label: "Réglages", icon: <Settings2 className="size-4" />, element: <BookingSettings />, group },
  ];
}
