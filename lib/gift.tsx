// Injected by Usin (gift cards block: « Offrir » page, card to print, code to pay online, management). Do not edit.
// Its tables (usin_gift*) are installed by Usin. A card is usable once paid; every use is recorded.
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Check, Gift, Printer, Search, Settings2, Image as ImageIcon, Ticket } from "lucide-react";
import { useContent, useData, invalidate } from "./content";
import { CrudTable, SectionTitle, type AdminSection } from "./admin";
import { Badge, Button, ButtonLink, Card, Dialog, EmptyState, Field, FormGrid, Input, Select, Skeleton, Switch, Tabs, Textarea, cn, confirmAction, toast } from "./ui";
import { startCheckout, confirmPayment } from "./payments";
import { AccountInvite, rememberGuest } from "./auth";
import { ClientPicker, type ClientLine } from "./clients";
import { env } from "./env";
import { brand } from "./brand";

const T: Record<string, Record<string, string>> = {
  fr: {
    mineNone: "Aucune carte cadeau pour le moment", mineGot: "Reçue", mineBought: "Achetée", mineUntil: "valable jusqu'au", mineLeft: "Reste", mineSee: "Voir la carte",
    offer: "Offrir", amount: "Montant", other: "Autre montant", forWhat: "Pour", design: "Visuel", to: "Pour qui ?", from: "De la part de",
    recipientName: "Prénom de la personne", recipientEmail: "Son email", yourName: "Votre prénom", yourEmail: "Votre email", message: "Petit message (facultatif)",
    sendMe: "Je la reçois et je l'offre moi-même", sendMeHint: "Vous recevez la carte par email, à imprimer ou à transférer.", sendThem: "Elle la reçoit directement par email",
    sendThemHint: "Le jour de votre choix (anniversaire, fête…).", when: "Date d'envoi", today: "Aujourd'hui", pay: "Payer", preview: "Aperçu",
    giftCard: "Carte cadeau", code: "Code", valid: "Valable jusqu'au", balance: "Reste à utiliser", printIt: "Imprimer / enregistrer en PDF", book: "Réserver",
    howUse: "Pour l'utiliser : choisissez votre prestation sur le site et entrez ce code au moment de payer, ou présentez-le sur place.",
    thanks: "Merci ! Votre carte cadeau est prête", thanksText: "Elle vous a été envoyée par email.", waiting: "Paiement en cours de confirmation…",
    notFound: "Carte cadeau introuvable", expired: "Cette carte cadeau a expiré", used: "Cette carte cadeau a été entièrement utilisée",
    required: "Champ obligatoire", badEmail: "Email invalide", badAmount: "Montant entre {min} et {max}", error: "Une erreur est survenue, réessayez.",
    have: "J'ai une carte cadeau", enter: "Code de la carte cadeau", apply: "Utiliser", remove: "Retirer", available: "disponible",
    g_unknown: "Code inconnu : vérifiez-le.", g_expired: "Cette carte a expiré.", g_used: "Cette carte est déjà entièrement utilisée.", gifted: "Payé avec la carte cadeau",
    unavailable: "Les cartes cadeaux seront bientôt disponibles.", for: "Pour", by: "De la part de", sentOn: "Envoyée le",
  },
  en: {
    mineNone: "No gift card yet", mineGot: "Received", mineBought: "Bought", mineUntil: "valid until", mineLeft: "Left", mineSee: "See the card",
    offer: "Give", amount: "Amount", other: "Other amount", forWhat: "For", design: "Design", to: "Who is it for?", from: "From",
    recipientName: "Their first name", recipientEmail: "Their email", yourName: "Your first name", yourEmail: "Your email", message: "Short message (optional)",
    sendMe: "I receive it and give it myself", sendMeHint: "You receive the card by email, to print or forward.", sendThem: "They receive it directly by email",
    sendThemHint: "On the day of your choice (birthday, celebration…).", when: "Sending date", today: "Today", pay: "Pay", preview: "Preview",
    giftCard: "Gift card", code: "Code", valid: "Valid until", balance: "Left to use", printIt: "Print / save as PDF", book: "Book",
    howUse: "To use it: choose your service on the site and enter this code when paying, or show it on site.",
    thanks: "Thank you! Your gift card is ready", thanksText: "It has been sent to you by email.", waiting: "Confirming the payment…",
    notFound: "Gift card not found", expired: "This gift card has expired", used: "This gift card has been fully used",
    required: "Required", badEmail: "Invalid email", badAmount: "Amount between {min} and {max}", error: "Something went wrong, try again.",
    have: "I have a gift card", enter: "Gift card code", apply: "Use", remove: "Remove", available: "available",
    g_unknown: "Unknown code: check it.", g_expired: "This card has expired.", g_used: "This card has already been fully used.", gifted: "Paid with the gift card",
    unavailable: "Gift cards will be available soon.", for: "For", by: "From", sentOn: "Sent on",
  },
  nl: {
    mineNone: "Nog geen cadeaubon", mineGot: "Ontvangen", mineBought: "Gekocht", mineUntil: "geldig tot", mineLeft: "Resterend", mineSee: "Bon bekijken",
    offer: "Schenken", amount: "Bedrag", other: "Ander bedrag", forWhat: "Voor", design: "Ontwerp", to: "Voor wie?", from: "Van",
    recipientName: "Voornaam van de persoon", recipientEmail: "Diens e-mail", yourName: "Uw voornaam", yourEmail: "Uw e-mail", message: "Kort bericht (optioneel)",
    sendMe: "Ik ontvang hem en geef hem zelf", sendMeHint: "U ontvangt de bon per e-mail, om af te drukken of door te sturen.", sendThem: "De persoon ontvangt hem rechtstreeks per e-mail",
    sendThemHint: "Op de dag van uw keuze (verjaardag, feest…).", when: "Verzenddatum", today: "Vandaag", pay: "Betalen", preview: "Voorbeeld",
    giftCard: "Cadeaubon", code: "Code", valid: "Geldig tot", balance: "Nog te gebruiken", printIt: "Afdrukken / opslaan als PDF", book: "Reserveren",
    howUse: "Gebruik: kies uw dienst op de site en voer deze code in bij het betalen, of toon hem ter plaatse.",
    thanks: "Bedankt! Uw cadeaubon is klaar", thanksText: "Hij werd u per e-mail bezorgd.", waiting: "Betaling wordt bevestigd…",
    notFound: "Cadeaubon niet gevonden", expired: "Deze cadeaubon is verlopen", used: "Deze cadeaubon is volledig gebruikt",
    required: "Verplicht veld", badEmail: "Ongeldig e-mailadres", badAmount: "Bedrag tussen {min} en {max}", error: "Er ging iets mis, probeer opnieuw.",
    have: "Ik heb een cadeaubon", enter: "Code van de cadeaubon", apply: "Gebruiken", remove: "Verwijderen", available: "beschikbaar",
    g_unknown: "Onbekende code: controleer hem.", g_expired: "Deze bon is verlopen.", g_used: "Deze bon is al volledig gebruikt.", gifted: "Betaald met de cadeaubon",
    unavailable: "Cadeaubonnen zijn binnenkort beschikbaar.", for: "Voor", by: "Van", sentOn: "Verzonden op",
  },
};
function useT() {
  const { lang } = useContent();
  return (k: string) => (T[lang] ?? T.en)[k] ?? T.fr[k] ?? k;
}

const money = (cents: number, lang = "fr") => new Intl.NumberFormat(lang, { style: "currency", currency: "EUR", maximumFractionDigits: cents % 100 ? 2 : 0 }).format((cents || 0) / 100);
const fmtDay = (d: string, lang: string) => new Date(d + "T12:00:00").toLocaleDateString(lang, { day: "numeric", month: "long", year: "numeric" });
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const notifyBase = env.paymentsUrl ? env.paymentsUrl.replace("/api/pay/", "/api/app-notify/") : "";

export type GiftDesign = { id: string; title: string; image_url: string };
export type GiftCardData = {
  id?: string | null; code: string | null; title: string; amount_cents: number; balance_cents: number; design: string | null; buyer_name: string | null;
  recipient_name: string | null; message: string | null; expires_on: string | null; send_to: string; deliver_on: string | null; status: "pending" | "active" | "used" | "cancelled" | "expired";
};

/** Built-in designs (brand colors), always available; the manager adds photos of their own in Gestion. */
const BUILTIN: { id: string; title: string; bg: string }[] = [
  { id: "builtin:1", title: "Élégant", bg: "radial-gradient(120% 120% at 0% 0%, color-mix(in srgb, var(--brand) 70%, white) 0%, var(--brand) 55%, color-mix(in srgb, var(--brand) 70%, black) 100%)" },
  { id: "builtin:2", title: "Lumière", bg: "linear-gradient(135deg, color-mix(in srgb, var(--brand-accent, var(--brand)) 85%, white) 0%, var(--brand) 100%)" },
  { id: "builtin:3", title: "Douceur", bg: "linear-gradient(160deg, #fff7ed 0%, color-mix(in srgb, var(--brand) 22%, white) 100%)" },
];
const isLight = (design: string | null) => design === "builtin:3";

/** The card itself (shown, previewed, printed). */
export function GiftCardView({ card, designs = [], className }: { card: Partial<GiftCardData> & { title: string; amount_cents: number }; designs?: GiftDesign[]; className?: string }) {
  const t = useT();
  const { lang } = useContent();
  const builtin = BUILTIN.find((b) => b.id === card.design) ?? (card.design?.startsWith("builtin:") || !card.design ? BUILTIN[0] : null);
  const photo = !builtin ? designs.find((d) => d.id === card.design)?.image_url ?? card.design : null;
  const light = isLight(card.design ?? null);
  return (
    <div
      className={cn("relative isolate aspect-[1.586] w-full overflow-hidden rounded-3xl shadow-xl", light ? "text-neutral-900" : "text-white", className)}
      style={{ background: builtin?.bg ?? "#222", printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" } as CSSProperties}
    >
      {photo && <img src={photo} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />}
      {photo && <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/25 to-black/10" />}
      {!photo && <div className="absolute -right-10 -top-10 -z-10 size-48 rounded-full bg-white/15 blur-2xl" />}
      <div className="flex h-full flex-col justify-between p-[6%]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            {brand.logo && <img src={brand.logo} alt="" className="size-[clamp(1.75rem,8%,3rem)] shrink-0 rounded-full bg-white/90 object-contain p-0.5" />}
            <span className="truncate text-[clamp(0.75rem,3.2vw,1rem)] font-semibold">{brand.name}</span>
          </div>
          <span className="shrink-0 rounded-full bg-white/20 px-3 py-1 text-[clamp(0.65rem,2.6vw,0.8rem)] font-semibold uppercase tracking-wider backdrop-blur-sm">{t("giftCard")}</span>
        </div>
        <div className="min-w-0 space-y-1">
          {card.recipient_name && <p className="truncate text-[clamp(0.8rem,3.4vw,1.05rem)] opacity-90">{t("for")} {card.recipient_name}</p>}
          <p className="text-[clamp(1.8rem,9vw,3.25rem)] font-bold leading-none">{money(card.amount_cents, lang)}</p>
          <p className="line-clamp-2 text-[clamp(0.8rem,3.4vw,1.05rem)] font-medium opacity-95">{card.title}</p>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-2 text-[clamp(0.65rem,2.8vw,0.85rem)]">
          <span className="min-w-0 truncate opacity-90">{card.buyer_name ? `${t("by")} ${card.buyer_name}` : ""}</span>
          <span className="shrink-0 text-right">
            {card.code && <span className="block font-mono text-[clamp(0.8rem,3.4vw,1.05rem)] font-bold tracking-widest">{card.code}</span>}
            {card.expires_on && <span className="block opacity-85">{t("valid")} {fmtDay(card.expires_on, lang)}</span>}
          </span>
        </div>
      </div>
    </div>
  );
}

function useDesigns() {
  const { supabase } = useContent();
  return useData<GiftDesign[]>("gift:designs", async () => {
    if (!supabase) return { data: [], error: null };
    const res = await supabase.from("usin_gift_designs").select("id, title, image_url").eq("is_active", true).order("sort_order");
    return { data: res.data ?? [], error: null };
  });
}

function amountsOf(raw: unknown): number[] {
  const list = String(raw || "30,50,80,100")
    .split(/[;,\s]+/)
    .map((x) => Math.round(Number(x.replace(",", ".")) * 100))
    .filter((c) => c > 0);
  return [...new Set(list)].slice(0, 8);
}

/**
 * « Offrir » page: amount (or one of `items`, e.g. a treatment at its price), design, for whom, message, sent to the
 * buyer or to the recipient on a chosen day, payment. <Route path="/offrir" element={<GiftPage />} />
 * items: [{ label: "Soin énergétique", amount_cents: 6000 }] — what can be offered besides an amount.
 */
export function GiftPage({ items = [], aside }: { items?: { label: string; amount_cents: number }[]; aside?: ReactNode }) {
  const t = useT();
  const { supabase, lang, get, user, session } = useContent();
  const designs = useDesigns();
  const amounts = amountsOf(get("gift.amounts"));
  const custom = get("gift.custom") !== false && get("gift.custom") !== "false";
  const min = Number(get("gift.min_cents")) || 1000;
  const max = Number(get("gift.max_cents")) || 200000;
  const [choice, setChoice] = useState<string>(items.length ? "item:0" : "amount:" + (amounts[1] ?? amounts[0] ?? 5000));
  const [free, setFree] = useState("");
  const [design, setDesign] = useState("builtin:1");
  const [f, setF] = useState({ recipient_name: "", recipient_email: "", buyer_name: "", buyer_email: "", message: "" });
  const [sendTo, setSendTo] = useState<"me" | "recipient">("me");
  const [day, setDay] = useState(new Date().toLocaleDateString("en-CA"));
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (user?.email) setF((x) => (x.buyer_email ? x : { ...x, buyer_email: user.email ?? "" }));
  }, [user?.email]);
  const item = choice.startsWith("item:") ? items[Number(choice.slice(5))] : null;
  const amount = item ? item.amount_cents : choice === "free" ? Math.round(Number(free.replace(",", ".")) * 100) || 0 : Number(choice.slice(7));
  const title = item ? item.label : `${t("giftCard")} ${money(amount, lang)}`;
  const allDesigns = [...BUILTIN.map((b) => ({ id: b.id, title: b.title, image_url: "" })), ...(designs.data ?? [])];

  const pay = async () => {
    const e: Record<string, string> = {};
    if (amount < min || amount > max) e.amount = t("badAmount").replace("{min}", money(min, lang)).replace("{max}", money(max, lang));
    if (!f.buyer_name.trim()) e.buyer_name = t("required");
    if (!EMAIL.test(f.buyer_email.trim())) e.buyer_email = t("badEmail");
    if (sendTo === "recipient" && !EMAIL.test(f.recipient_email.trim())) e.recipient_email = t("badEmail");
    setErrs(e);
    if (Object.keys(e).length || !supabase) return;
    setBusy(true);
    const { data, error } = await supabase.rpc("usin_gift_create", {
      p_amount_cents: amount, p_title: title, p_design: design, p_buyer_name: f.buyer_name, p_buyer_email: f.buyer_email,
      p_recipient_name: f.recipient_name, p_recipient_email: sendTo === "recipient" ? f.recipient_email : "", p_message: f.message, p_send_to: sendTo,
      p_deliver_on: sendTo === "recipient" ? day : null,
    });
    if (error) {
      setBusy(false);
      setErrs({ pay: /amount/.test(error.message) ? t("badAmount").replace("{min}", money(min, lang)).replace("{max}", money(max, lang)) : t("error") });
      return;
    }
    const id = (data as { id: string }).id;
    rememberGuest(f.buyer_email);
    try {
      await startCheckout({ amount: amount / 100, description: `${title} – ${brand.name}`, reference: "gift:" + id, email: f.buyer_email, accessToken: session?.access_token, successPath: "/carte-cadeau/" + id });
    } catch (err) {
      setBusy(false);
      setErrs({ pay: (err as Error).message || t("error") });
    }
  };

  const chip = (on: boolean) => cn("min-h-12 rounded-2xl border px-4 text-left font-semibold transition active:scale-[0.98]", on ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)] ring-1 ring-[var(--brand)]" : "border-neutral-200 dark:border-neutral-800");
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
      <Card className="min-w-0 space-y-7 p-5 sm:p-7 lg:col-span-3">
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">{items.length ? t("forWhat") : t("amount")}</h2>
          {items.length > 0 && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {items.map((it, i) => (
                <button key={i} type="button" className={chip(choice === "item:" + i)} onClick={() => setChoice("item:" + i)}>
                  <span className="block">{it.label}</span>
                  <span className="block text-sm font-normal opacity-80">{money(it.amount_cents, lang)}</span>
                </button>
              ))}
            </div>
          )}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {amounts.map((a) => (
              <button key={a} type="button" className={chip(choice === "amount:" + a) + " text-center"} onClick={() => setChoice("amount:" + a)}>
                {money(a, lang)}
              </button>
            ))}
          </div>
          {custom && (
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className={chip(choice === "free")} onClick={() => setChoice("free")}>
                {t("other")}
              </button>
              {choice === "free" && (
                <Input autoFocus inputMode="decimal" className="w-32" placeholder="€" value={free} onChange={(e) => setFree(e.target.value)} aria-label={t("other")} />
              )}
            </div>
          )}
          {errs.amount && <p className="text-sm text-red-600">{errs.amount}</p>}
        </section>
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">{t("design")}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {allDesigns.map((d) => (
              <button key={d.id} type="button" onClick={() => setDesign(d.id)} aria-pressed={design === d.id} className={cn("relative overflow-hidden rounded-2xl ring-offset-2 transition dark:ring-offset-neutral-900", design === d.id ? "ring-2 ring-[var(--brand)]" : "opacity-90 hover:opacity-100")}>
                <span className="block aspect-[1.586] w-full" style={{ background: BUILTIN.find((b) => b.id === d.id)?.bg ?? `center/cover url("${d.image_url}")` }} />
                {design === d.id && (
                  <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-[var(--brand)] text-white">
                    <Check className="size-4" />
                  </span>
                )}
                {d.title && <span className="block truncate px-1 py-1 text-xs">{d.title}</span>}
              </button>
            ))}
          </div>
        </section>
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">{t("to")}</h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button type="button" className={chip(sendTo === "me")} onClick={() => setSendTo("me")}>
              <span className="block">{t("sendMe")}</span>
              <span className="block text-sm font-normal opacity-80">{t("sendMeHint")}</span>
            </button>
            <button type="button" className={chip(sendTo === "recipient")} onClick={() => setSendTo("recipient")}>
              <span className="block">{t("sendThem")}</span>
              <span className="block text-sm font-normal opacity-80">{t("sendThemHint")}</span>
            </button>
          </div>
          <FormGrid>
            <Field label={t("recipientName")}>
              <Input value={f.recipient_name} maxLength={80} onChange={(e) => setF({ ...f, recipient_name: e.target.value })} />
            </Field>
            {sendTo === "recipient" ? (
              <Field label={t("recipientEmail")} error={errs.recipient_email}>
                <Input type="email" inputMode="email" value={f.recipient_email} onChange={(e) => setF({ ...f, recipient_email: e.target.value })} />
              </Field>
            ) : (
              <div className="hidden sm:block" />
            )}
            {sendTo === "recipient" && (
              <Field label={t("when")}>
                <Input type="date" value={day} min={new Date().toLocaleDateString("en-CA")} onChange={(e) => setDay(e.target.value || new Date().toLocaleDateString("en-CA"))} />
              </Field>
            )}
          </FormGrid>
          <Field label={t("message")}>
            <Textarea maxLength={300} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
          </Field>
        </section>
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">{t("from")}</h2>
          <FormGrid>
            <Field label={t("yourName")} error={errs.buyer_name}>
              <Input autoComplete="given-name" value={f.buyer_name} maxLength={80} onChange={(e) => setF({ ...f, buyer_name: e.target.value })} />
            </Field>
            <Field label={t("yourEmail")} error={errs.buyer_email}>
              <Input type="email" inputMode="email" autoComplete="email" value={f.buyer_email} onChange={(e) => setF({ ...f, buyer_email: e.target.value })} />
            </Field>
          </FormGrid>
        </section>
        {errs.pay && <p className="text-sm text-red-600">{errs.pay}</p>}
        <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-20 -mx-5 border-t border-neutral-200 bg-white/95 px-5 py-3 sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0 md:bottom-0 dark:border-neutral-800 dark:bg-neutral-900/95 sm:dark:bg-transparent">
          <Button size="lg" className="w-full sm:w-auto" loading={busy} disabled={!amount} onClick={pay}>
            <Gift className="size-5" /> {t("pay")} {amount ? money(amount, lang) : ""}
          </Button>
        </div>
      </Card>
      <aside className="min-w-0 space-y-4 lg:sticky lg:top-24 lg:col-span-2 lg:self-start">
        <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">{t("preview")}</p>
        <GiftCardView card={{ title, amount_cents: amount, design, recipient_name: f.recipient_name, buyer_name: f.buyer_name, message: f.message }} designs={designs.data ?? []} />
        {f.message && <p className="rounded-2xl bg-[var(--brand)]/5 p-4 text-sm italic text-neutral-700 dark:text-neutral-300">« {f.message} »</p>}
        {aside}
      </aside>
    </div>
  );
}

const PRINT_CSS = "@media print{body *{visibility:hidden!important}.usin-gift-print,.usin-gift-print *{visibility:visible!important}.usin-gift-print{position:absolute;left:0;top:0;width:100%;padding:12mm}}";

/**
 * A card, reached with its code (link of the email) or, right after buying, its id: print, balance, how to use it.
 * <Route path="/carte-cadeau/:code" element={<GiftCardPage />} />
 */
export function GiftCardPage({ bookPath = "/reserver" }: { bookPath?: string }) {
  const t = useT();
  const { code = "" } = useParams();
  const nav = useNavigate();
  const { supabase, lang } = useContent();
  const designs = useDesigns();
  const isId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(code);
  const [card, setCard] = useState<GiftCardData | null | undefined>(undefined);
  useEffect(() => {
    if (!supabase) return;
    let live = true;
    (async () => {
      // Back from the payment: confirmed, then the emails leave and the page shows the card with its code.
      if (isId) {
        await confirmPayment().catch(() => null);
        for (let i = 0; i < 6 && live; i++) {
          const { data } = await supabase.rpc("usin_gift_card", { p_code: null, p_id: code });
          const c = data as GiftCardData | null;
          if (c && c.status !== "pending") {
            if (notifyBase) await fetch(notifyBase + "/gifts/deliver", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: code }) }).catch(() => undefined);
            if (live) setCard(c);
            if (c.code) nav("/carte-cadeau/" + c.code, { replace: true });
            return;
          }
          if (live) setCard(c ? { ...c, status: "pending" } : null);
          await new Promise((r) => setTimeout(r, 1500));
        }
        return;
      }
      const { data } = await supabase.rpc("usin_gift_card", { p_code: code, p_id: null });
      if (live) setCard((data as GiftCardData | null) ?? null);
    })();
    return () => {
      live = false;
    };
  }, [code, supabase]);
  if (card === undefined) return <Skeleton className="mx-auto aspect-[1.586] max-w-xl" />;
  if (card === null) return <EmptyState title={t("notFound")} action={<ButtonLink to="/offrir">{t("offer")}</ButtonLink>} />;
  if (card.status === "pending")
    return (
      <Card className="mx-auto max-w-xl space-y-3 p-8 text-center">
        <Gift className="mx-auto size-10 animate-pulse text-[var(--brand)]" />
        <p>{t("waiting")}</p>
      </Card>
    );
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <style>{PRINT_CSS}</style>
      {isId && (
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">{t("thanks")}</h1>
          <p className="text-neutral-600 dark:text-neutral-400">{t("thanksText")}</p>
        </div>
      )}
      <div className="usin-gift-print space-y-4">
        <GiftCardView card={card} designs={designs.data ?? []} />
        {card.message && <p className="rounded-2xl bg-[var(--brand)]/5 p-4 text-center italic text-neutral-800 dark:text-neutral-200">« {card.message} »</p>}
        <p className="text-center text-sm text-neutral-600 dark:text-neutral-400">{t("howUse")}</p>
      </div>
      <div className="print:hidden"><AccountInvite onlyKnown /></div>
      {card.status === "expired" && <p className="rounded-xl bg-red-500/10 p-3 text-center text-sm text-red-700 dark:text-red-300">{t("expired")}</p>}
      {card.status === "used" && <p className="rounded-xl bg-neutral-500/10 p-3 text-center text-sm">{t("used")}</p>}
      {card.status === "active" && card.balance_cents < card.amount_cents && (
        <p className="text-center text-sm">
          {t("balance")} : <strong>{money(card.balance_cents, lang)}</strong>
        </p>
      )}
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="secondary" onClick={() => window.print()}>
          <Printer className="size-4" /> {t("printIt")}
        </Button>
        {card.status === "active" && <ButtonLink to={bookPath}>{t("book")}</ButtonLink>}
      </div>
    </div>
  );
}

/**
 * « J'ai une carte cadeau » field of a payment: checks the code (balance, validity) and gives it back once valid.
 * Pass the code to the payment function (usin_book p_gift, or the app's own) which uses it in the same transaction.
 */
export function GiftCodeField({ value, onChange, total }: { value: string; onChange: (code: string, balance: number) => void; total?: number }) {
  const t = useT();
  const { supabase, lang } = useContent();
  const [open, setOpen] = useState(Boolean(value));
  const [draft, setDraft] = useState(value);
  const [info, setInfo] = useState<{ balance: number; title: string } | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const check = async () => {
    if (!supabase || !draft.trim()) return;
    setBusy(true);
    setErr("");
    const { data } = await supabase.rpc("usin_gift_check", { p_code: draft });
    setBusy(false);
    const r = data as { ok: boolean; reason?: string; code?: string; balance_cents?: number; title?: string } | null;
    if (!r?.ok) {
      setInfo(null);
      onChange("", 0);
      return setErr(t("g_" + (r?.reason ?? "unknown")));
    }
    setInfo({ balance: r.balance_cents ?? 0, title: r.title ?? "" });
    setDraft(r.code ?? draft);
    onChange(r.code ?? draft, r.balance_cents ?? 0);
  };
  if (!open)
    return (
      <button type="button" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[var(--brand)] underline-offset-4 hover:underline" onClick={() => setOpen(true)}>
        <Gift className="size-4" /> {t("have")}
      </button>
    );
  return (
    <div className="space-y-2 rounded-2xl border border-neutral-200 p-3 dark:border-neutral-800">
      <div className="flex flex-wrap items-end gap-2">
        <Field label={t("enter")} className="min-w-0 flex-1">
          <Input value={draft} placeholder="ABCD-EFGH-JKLM" autoCapitalize="characters" spellCheck={false} disabled={Boolean(info)} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), void check())} />
        </Field>
        {info ? (
          <Button
            variant="ghost"
            onClick={() => {
              setInfo(null);
              setDraft("");
              onChange("", 0);
            }}
          >
            {t("remove")}
          </Button>
        ) : (
          <Button variant="secondary" loading={busy} onClick={check}>
            {t("apply")}
          </Button>
        )}
      </div>
      {err && <p className="text-sm text-red-600">{err}</p>}
      {info && (
        <p className="flex items-center gap-2 text-sm text-green-700 dark:text-green-400">
          <Check className="size-4 shrink-0" /> {money(info.balance, lang)} {t("available")}
          {total ? ` · ${t("gifted")} : ${money(Math.min(info.balance, total), lang)}` : ""}
        </p>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ management

export type GiftRow = GiftCardData & { id: string; buyer_email: string | null; recipient_email: string | null; source: string; paid_at: string | null; sent_at: string | null; created_at: string; note: string | null; campaign?: string | null; client_id?: string | null };

const STATUS: Record<string, [string, "brand" | "neutral" | "success" | "warning" | "danger"]> = {
  pending: ["Paiement non terminé", "neutral"], active: ["Valable", "success"], used: ["Utilisée", "neutral"], cancelled: ["Annulée", "danger"], expired: ["Expirée", "danger"],
};

/** The code the client shows: opens that card (balance, use, extend). */
function GiftChecker({ onManage }: { onManage: (g: GiftRow) => void }) {
  const { supabase } = useContent();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [none, setNone] = useState(false);
  const look = async () => {
    if (!supabase || !code.trim()) return;
    setBusy(true);
    const { data } = await supabase.rpc("usin_gift_card", { p_code: code, p_id: null });
    const found = (data as GiftCardData | null)?.code;
    const row = found ? (await supabase.from("usin_gifts").select("*").eq("code", found).maybeSingle()).data : null;
    setBusy(false);
    setNone(!row);
    if (row) onManage(row as GiftRow);
  };
  return (
    <Card className="space-y-3 p-5 sm:p-6">
      <SectionTitle title="Un client vous montre sa carte ?" hint="Tapez son code : vous voyez le solde, vous déduisez la séance ou vous prolongez la carte." />
      <div className="flex flex-wrap items-end gap-2">
        <Field label="Code" className="min-w-0 flex-1">
          <Input value={code} placeholder="ABCD-EFGH-JKLM" autoCapitalize="characters" spellCheck={false} onChange={(e) => { setCode(e.target.value); setNone(false); }} onKeyDown={(e) => e.key === "Enter" && void look()} />
        </Field>
        <Button variant="secondary" loading={busy} onClick={() => void look()}>
          <Search className="size-4" /> Ouvrir
        </Button>
      </div>
      {none && <p className="text-sm text-red-600">Aucune carte avec ce code.</p>}
    </Card>
  );
}

const inMonths = (months: number) => {
  const d = new Date();
  const day = d.getDate();
  d.setMonth(d.getMonth() + months);
  if (d.getDate() !== day) d.setDate(0);
  return d.toLocaleDateString("en-CA");
};
/** An offered card that never served can go for good; a sold or used one stays (accounting) and is cancelled. */
const removable = (g: Pick<GiftRow, "source" | "balance_cents" | "amount_cents">) => g.source === "promo" && g.balance_cents === g.amount_cents;

/** New cards: sold at the practice, or offered (contest, promotion, gesture): one or many codes at once. */
export function GiftMaker({ client, onClose }: { client?: ClientLine; onClose: () => void }) {
  const { supabase, lang, get } = useContent();
  const looks = useDesigns().data ?? [];
  const [kind, setKind] = useState<"manual" | "promo">("manual");
  const [person, setPerson] = useState<ClientLine | null>(client ?? null);
  const [v, setV] = useState({ amount: "50", title: "", recipient_name: "", recipient_email: "", message: "", note: "", campaign: "", count: "1", until: inMonths(Number(get("gift.validity_months")) || 12), design: "builtin:1", send: false });
  const [busy, setBusy] = useState(false);
  const [made, setMade] = useState<{ id: string; code: string }[] | null>(null);
  const promo = kind === "promo";
  const n = promo ? Math.min(100, Math.max(1, Math.round(Number(v.count)) || 1)) : 1;
  const personName = person ? [person.first_name, person.last_name].filter(Boolean).join(" ") : "";
  const mail = promo ? person?.emails[0] ?? "" : v.recipient_email.trim();
  const canSend = n === 1 && EMAIL.test(mail);
  const base = env.paymentsUrl ? env.paymentsUrl.replace("/api/pay/", "/api/app-notify/") : "";
  const save = async () => {
    const cents = Math.round(Number(v.amount.replace(/\s|€/g, "").replace(",", ".")) * 100);
    if (!(cents > 0)) return toast("Indiquez le montant de la carte.", "error");
    if (!promo && v.recipient_email.trim() && !EMAIL.test(v.recipient_email.trim())) return toast("L'email du bénéficiaire n'est pas valable.", "error");
    if (v.until && v.until < new Date().toLocaleDateString("en-CA")) return toast("Choisissez une date de fin à venir.", "error");
    if (n > 1 && !(await confirmAction(`Créer ${n} bons de ${money(cents, lang)}, soit ${money(cents * n, lang)} offerts ?`, false))) return;
    setBusy(true);
    const { data, error } = await supabase!.rpc("usin_gift_admin_make", { p: {
      source: kind, amount_cents: cents, count: n, design: v.design, message: v.message, note: v.note, client_id: n === 1 ? person?.id ?? "" : "",
      title: v.title.trim() || (promo ? `Bon cadeau ${money(cents, lang)}` : `Carte cadeau ${money(cents, lang)}`),
      buyer_name: promo ? String(get("biz.name") || brand.name) : personName, buyer_email: promo ? "" : person?.emails[0] ?? "",
      recipient_name: promo ? (n === 1 ? personName : "") : v.recipient_name, recipient_email: n === 1 ? mail : "",
      campaign: promo ? v.campaign : "", expires_on: v.until, send: v.send && canSend,
    } });
    if (error) {
      setBusy(false);
      return toast(/function|schema cache/i.test(error.message) ? "Publiez d'abord le site : cette nouveauté arrive avec la publication." : error.message, "error");
    }
    const cards = data as { id: string; code: string }[];
    if (v.send && canSend && base) {
      const ok = await fetch(base + "/gifts/deliver", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: cards[0].id }) }).then((r) => r.ok, () => false);
      toast(ok ? "Envoyée à " + mail : "La carte est créée, mais l'email n'a pas pu partir.", ok ? "success" : "error");
    }
    setBusy(false);
    invalidate("admin:usin_gifts");
    invalidate("admin:usin_clients");
    setMade(cards);
  };
  const copy = (text: string) => navigator.clipboard?.writeText(text).then(() => toast("Copié"), () => toast("Copie impossible sur cet appareil.", "error"));
  if (made)
    return (
      <Dialog open onClose={onClose} title={made.length > 1 ? `${made.length} bons sont prêts` : "La carte est prête"} footer={<Button onClick={onClose}>Terminé</Button>}>
        <div className="space-y-2">
          {made.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-black/10 p-3 dark:border-white/10">
              <span translate="no" className="font-mono font-semibold">{c.code}</span>
              <span className="flex gap-1.5"><Button size="sm" variant="ghost" onClick={() => copy(c.code)}>Copier</Button><ButtonLink size="sm" variant="secondary" to={"/carte-cadeau/" + c.code} target="_blank">Voir ou imprimer</ButtonLink></span>
            </div>
          ))}
        </div>
        {made.length > 1 && <Button variant="outline" onClick={() => copy(made.map((c) => c.code).join("\n"))}>Copier tous les codes</Button>}
      </Dialog>
    );
  return (
    <Dialog open onClose={onClose} wide title="Créer une carte cadeau" footer={<><Button variant="ghost" onClick={onClose}>Annuler</Button><Button loading={busy} onClick={() => void save()}>{n > 1 ? `Créer ${n} bons` : v.send && canSend ? "Créer et envoyer" : "Créer la carte"}</Button></>}>
      <div className="grid gap-2 sm:grid-cols-2">
        {([["manual", "Vendue au cabinet", "Le client vous paie, vous lui donnez sa carte."], ["promo", "Offerte ou à gagner", "Concours, promotion, geste : sans paiement."]] as const).map(([k, t, d]) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={cn("rounded-2xl border p-4 text-left transition", kind === k ? "border-[var(--brand)] bg-[var(--brand)]/8 ring-1 ring-[var(--brand)]" : "border-black/10 hover:border-[var(--brand)] dark:border-white/10")}>
            <span className="block font-semibold">{t}</span><span className="block text-sm text-neutral-600 dark:text-neutral-400">{d}</span>
          </button>
        ))}
      </div>
      <FormGrid>
        <Field label="Montant (€)"><Input inputMode="decimal" value={v.amount} onChange={(e) => setV({ ...v, amount: e.target.value })} /></Field>
        {promo ? <Field label="Nombre de bons" hint="Chaque bon a son propre code."><Input type="number" min={1} max={100} value={v.count} onChange={(e) => setV({ ...v, count: e.target.value })} /></Field> : <Field label="Intitulé" hint="Vide = « Carte cadeau 50 € »"><Input value={v.title} maxLength={160} onChange={(e) => setV({ ...v, title: e.target.value })} /></Field>}
        {promo && <Field label="Occasion" hint="Pour vous : ex. Concours de Noël"><Input value={v.campaign} maxLength={120} onChange={(e) => setV({ ...v, campaign: e.target.value })} /></Field>}
        <Field label="Valable jusqu'au"><Input type="date" value={v.until} min={new Date().toLocaleDateString("en-CA")} onChange={(e) => setV({ ...v, until: e.target.value })} /></Field>
        {promo && <Field label="Intitulé" hint="Vide = « Bon cadeau 50 € »"><Input value={v.title} maxLength={160} onChange={(e) => setV({ ...v, title: e.target.value })} /></Field>}
      </FormGrid>
      {n === 1 && <ClientPicker label={promo ? "Pour qui ? (facultatif)" : "Qui l'achète ? (facultatif)"} value={person} onChange={setPerson} />}
      {!promo && (
        <FormGrid>
          <Field label="Prénom du bénéficiaire (facultatif)"><Input value={v.recipient_name} maxLength={80} onChange={(e) => setV({ ...v, recipient_name: e.target.value })} /></Field>
          <Field label="Son email, pour lui envoyer la carte (facultatif)"><Input type="email" value={v.recipient_email} maxLength={200} onChange={(e) => setV({ ...v, recipient_email: e.target.value })} /></Field>
        </FormGrid>
      )}
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-1.5 text-sm font-medium text-neutral-900 dark:text-neutral-100">Visuel</p>
          <div className="grid grid-cols-3 gap-2">
            {[...BUILTIN.map((b) => ({ id: b.id, title: b.title, image_url: "" })), ...looks].map((d) => (
              <button key={d.id} type="button" title={d.title} aria-label={d.title || "Visuel"} aria-pressed={v.design === d.id} onClick={() => setV({ ...v, design: d.id })}
                className={cn("aspect-[1.586] overflow-hidden rounded-xl ring-offset-2 transition dark:ring-offset-neutral-900", v.design === d.id ? "ring-2 ring-[var(--brand)]" : "ring-1 ring-black/10 hover:ring-[var(--brand)] dark:ring-white/15")}
                style={{ background: BUILTIN.find((b) => b.id === d.id)?.bg ?? `center/cover url("${d.image_url}")` }} />
            ))}
          </div>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">Vos photos s'ajoutent dans l'onglet « Visuels ».</p>
        </div>
        <GiftCardView designs={looks} card={{ title: v.title.trim() || (promo ? "Bon cadeau" : "Carte cadeau"), amount_cents: Math.max(0, Math.round(Number(v.amount.replace(/\s|€/g, "").replace(",", ".")) * 100) || 0), design: v.design, recipient_name: promo ? (n === 1 ? personName : "") : v.recipient_name, buyer_name: promo ? String(get("biz.name") || brand.name) : personName, expires_on: v.until || null }} />
      </div>
      <Field label="Message sur la carte (facultatif)"><Textarea maxLength={300} rows={3} value={v.message} onChange={(e) => setV({ ...v, message: e.target.value })} /></Field>
      {canSend && <Switch checked={v.send} onChange={(x) => setV({ ...v, send: x })} label={`Envoyer la carte par email à ${mail}`} />}
    </Dialog>
  );
}
function CreateGift({ onDone }: { onDone: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}><Ticket className="size-4" /> Créer une carte</Button>
      {open && <GiftMaker onClose={() => { setOpen(false); onDone(); }} />}
    </>
  );
}

export const giftState = (g: Pick<GiftRow, "status" | "expires_on" | "balance_cents">) => (g.status === "active" && g.expires_on && g.expires_on < new Date().toLocaleDateString("en-CA") ? "expired" : g.status);
const longDate = (iso: string, lang: string) => new Date(iso.slice(0, 10) + "T12:00:00").toLocaleDateString(lang, { day: "numeric", month: "long", year: "numeric" });

/** One card in front of the client: what is left, take an amount (or everything) off it, make it valid longer, what it was used for. */
export function GiftManage({ row, onClose }: { row: GiftRow; onClose: () => void }) {
  const { supabase, lang } = useContent();
  const [card, setCard] = useState<GiftRow>(row);
  const [uses, setUses] = useState<{ id: string; amount_cents: number; note: string | null; reference: string | null; kind?: "use" | "topup"; cancelled_at?: string | null; created_at: string }[]>([]);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [until, setUntil] = useState("");
  const [more, setMore] = useState("");
  const [busy, setBusy] = useState("");
  const load = async () => {
    const [g, u] = await Promise.all([supabase!.from("usin_gifts").select("*").eq("id", row.id).single(), supabase!.from("usin_gift_uses").select("*").eq("gift_id", row.id).order("created_at", { ascending: false })]);
    if (g.data) setCard(g.data as GiftRow);
    setUses((u.data ?? []) as typeof uses);
  };
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const state = giftState(card);
  const cents = Math.round(Number(amount.replace(/\s|€/g, "").replace(",", ".")) * 100);
  const take = async (c: number) => {
    if (!(c > 0)) return toast("Indiquez le montant à déduire.", "error");
    if (c > card.balance_cents) return toast(`Il ne reste que ${money(card.balance_cents, lang)} sur cette carte.`, "error");
    if (c === card.balance_cents && !(await confirmAction(`Déduire ${money(c, lang)} ? La carte sera vide.`, false))) return;
    setBusy("take");
    const { data, error } = await supabase!.rpc("usin_gift_admin_use", { p_code: card.code, p_amount_cents: c, p_note: note });
    setBusy("");
    if (error) return toast("Cette carte ne peut pas être utilisée (expirée, annulée ou déjà vide).", "error");
    toast(`${money(Number(data), lang)} déduits de la carte`);
    setAmount("");
    setNote("");
    invalidate("admin:usin_gifts");
    await load();
  };
  const extend = async (date: string) => {
    if (!date || date < new Date().toLocaleDateString("en-CA")) return toast("Choisissez une date à venir.", "error");
    if (!(await confirmAction(`Rendre cette carte valable jusqu'au ${longDate(date, lang)} ?`, false))) return;
    setBusy("extend");
    const { error } = await supabase!.from("usin_gifts").update({ expires_on: date }).eq("id", card.id);
    setBusy("");
    if (error) return toast(error.message, "error");
    toast(`Carte valable jusqu'au ${longDate(date, lang)}`);
    setUntil("");
    invalidate("admin:usin_gifts");
    await load();
  };
  const topup = async () => {
    const c = Math.round(Number(more.replace(/\s|€/g, "").replace(",", ".")) * 100);
    if (!(c > 0)) return toast("Indiquez le montant à ajouter.", "error");
    if (!(await confirmAction(`Ajouter ${money(c, lang)} sur cette carte ?`, false))) return;
    setBusy("topup");
    const { error } = await supabase!.rpc("usin_gift_admin_topup", { p_id: card.id, p_amount_cents: c, p_note: "" });
    setBusy("");
    if (error) return toast("Cette carte ne peut pas être rechargée.", "error");
    toast(`${money(c, lang)} ajoutés`);
    setMore("");
    invalidate("admin:usin_gifts");
    await load();
  };
  const undo = async (u: (typeof uses)[number]) => {
    if (!(await confirmAction(u.kind === "topup" ? `Retirer les ${money(u.amount_cents, lang)} ajoutés ?` : `Remettre ${money(u.amount_cents, lang)} sur la carte ?`, false))) return;
    const { error } = await supabase!.rpc("usin_gift_admin_undo", { p_use: u.id });
    if (error) return toast(/already used/.test(error.message) ? "Impossible : ce montant a déjà été utilisé." : "Impossible d'annuler cette ligne.", "error");
    toast("Corrigé");
    invalidate("admin:usin_gifts");
    await load();
  };
  const erase = async () => {
    if (!(await confirmAction("Supprimer définitivement ce bon ? Son code ne marchera plus."))) return;
    setBusy("del");
    const { error } = await supabase!.rpc("usin_gift_admin_delete", { p_id: card.id });
    setBusy("");
    if (error) return toast(/must be kept/.test(error.message) ? "Ce bon a déjà servi : il se garde pour la comptabilité. Vous pouvez l'annuler." : /function|schema cache/i.test(error.message) ? "Publiez d'abord le site : cette nouveauté arrive avec la publication." : error.message, "error");
    toast("Bon supprimé");
    invalidate("admin:usin_gifts");
    onClose();
  };
  const cancel = async () => {
    if (!(await confirmAction(`Annuler cette carte ? Son code ne marchera plus. Elle reste dans la liste${card.source === "promo" ? "" : ", pour la comptabilité"}.`))) return;
    setBusy("del");
    const { error } = await supabase!.from("usin_gifts").update({ status: "cancelled" }).eq("id", card.id);
    setBusy("");
    if (error) return toast(error.message, "error");
    toast("Carte annulée");
    invalidate("admin:usin_gifts");
    await load();
  };
  // From its end date, or from today when it is already over.
  const plus = (months: number) => {
    const today = new Date().toLocaleDateString("en-CA");
    const from = card.expires_on && card.expires_on > today ? card.expires_on : today;
    const d = new Date(from + "T12:00:00");
    const day = d.getDate();
    d.setMonth(d.getMonth() + months);
    if (d.getDate() !== day) d.setDate(0);
    return d.toLocaleDateString("en-CA");
  };
  const box = "space-y-3 rounded-2xl border border-black/10 p-4 dark:border-white/10";
  return (
    <Dialog open onClose={onClose} title={card.title} wide>
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl bg-[var(--brand)]/8 p-4">
        <div>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">Reste sur la carte</p>
          <p className="text-3xl font-bold text-neutral-900 dark:text-neutral-100">{money(card.balance_cents, lang)}</p>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">sur {money(card.amount_cents, lang)} au départ</p>
        </div>
        <div className="space-y-1.5 text-sm sm:text-right">
          <Badge tone={STATUS[state]?.[1] ?? "neutral"}>{STATUS[state]?.[0] ?? state}</Badge>
          {card.expires_on && <p>{state === "expired" ? "Expirée le" : "Valable jusqu'au"} {longDate(card.expires_on, lang)}</p>}
          <p translate="no" className="font-mono text-neutral-600 dark:text-neutral-400">{card.code}</p>
        </div>
      </div>
      <p translate="no" className="text-sm text-neutral-600 dark:text-neutral-400">{[card.buyer_name || card.buyer_email ? "De " + (card.buyer_name || card.buyer_email) : "", card.recipient_name ? "pour " + card.recipient_name : ""].filter(Boolean).join(" ")}</p>
      {state === "active" && card.balance_cents > 0 && (
        <section className={box}>
          <p className="font-semibold">Utiliser la carte au cabinet</p>
          <FormGrid>
            <Field label="Montant à déduire (€)"><Input inputMode="decimal" value={amount} placeholder={String(card.balance_cents / 100).replace(".", ",")} onChange={(e) => setAmount(e.target.value)} /></Field>
            <Field label="Pour (facultatif)"><Input value={note} maxLength={300} placeholder="Soin du 12 mars" onChange={(e) => setNote(e.target.value)} /></Field>
          </FormGrid>
          <div className="flex flex-wrap gap-2">
            <Button loading={busy === "take"} disabled={!amount.trim()} onClick={() => void take(cents)}>Déduire ce montant</Button>
            <Button variant="outline" disabled={Boolean(busy)} onClick={() => void take(card.balance_cents)}>Tout utiliser ({money(card.balance_cents, lang)})</Button>
          </div>
        </section>
      )}
      {(state === "active" || state === "expired") && card.balance_cents > 0 && (
        <section className={box}>
          <p className="font-semibold">Prolonger la carte</p>
          <div className="flex flex-wrap items-end gap-2">
            <Button variant="outline" disabled={Boolean(busy)} onClick={() => void extend(plus(6))}>+ 6 mois</Button>
            <Button variant="outline" disabled={Boolean(busy)} onClick={() => void extend(plus(12))}>+ 1 an</Button>
            <Field label="ou jusqu'au" className="min-w-40"><Input type="date" value={until} onChange={(e) => setUntil(e.target.value)} /></Field>
            {until && <Button loading={busy === "extend"} onClick={() => void extend(until)}>Prolonger</Button>}
          </div>
        </section>
      )}
      {["active", "used", "expired"].includes(state) && (
        <section className={box}>
          <p className="font-semibold">Remettre de l'argent sur la carte</p>
          <div className="flex flex-wrap items-end gap-2">
            <Field label="Montant à ajouter (€)" className="min-w-40"><Input inputMode="decimal" value={more} onChange={(e) => setMore(e.target.value)} /></Field>
            <Button variant="outline" loading={busy === "topup"} disabled={!more.trim()} onClick={() => void topup()}>Ajouter</Button>
          </div>
        </section>
      )}
      <section className={box}>
        <p className="font-semibold">Historique</p>
        {uses.length ? uses.map((u) => (
          <div key={u.id} className="flex items-start justify-between gap-3 text-sm">
            <span className={cn("min-w-0", u.cancelled_at && "opacity-50")}>
              <span className="block">{longDate(u.created_at, lang)}{u.reference === "gestion" ? "" : " · en ligne"}{u.cancelled_at ? " · annulé" : ""}</span>
              {u.note && <span translate="no" className="block break-words text-neutral-600 dark:text-neutral-400">{u.note}</span>}
            </span>
            <span className="flex shrink-0 items-center gap-2">
              <span className={cn("font-semibold", u.cancelled_at && "line-through opacity-50")}>{u.kind === "topup" ? "+" : "−"} {money(u.amount_cents, lang)}</span>
              {u.reference === "gestion" && !u.cancelled_at && state !== "cancelled" && <button type="button" className="min-h-9 font-medium text-[var(--brand)] underline underline-offset-4" onClick={() => void undo(u)}>Corriger</button>}
            </span>
          </div>
        )) : <p className="text-sm text-neutral-600 dark:text-neutral-400">Pas encore utilisée.</p>}
      </section>
      <div className="flex flex-wrap gap-2">
        <ButtonLink to={"/carte-cadeau/" + card.code} variant="ghost" target="_blank">Voir ou imprimer la carte</ButtonLink>
        {removable(card) && !uses.length ? (
          <Button variant="ghost" className="text-red-600" loading={busy === "del"} onClick={() => void erase()}>Supprimer ce bon</Button>
        ) : state !== "cancelled" ? (
          <Button variant="ghost" className="text-red-600" loading={busy === "del"} onClick={() => void cancel()}>Annuler la carte</Button>
        ) : null}
      </div>
    </Dialog>
  );
}

/** What the cards still owe in all: the amount left on the valid ones. */
function GiftTotals() {
  const { supabase, lang } = useContent();
  const { data } = useData<GiftRow[]>("admin:usin_gifts:totals", () => supabase!.from("usin_gifts").select("status, expires_on, balance_cents, source").in("status", ["active"]).limit(1000) as never);
  if (!data) return null;
  const valid = data.filter((g) => giftState(g) === "active");
  const over = data.length - valid.length;
  const given = valid.filter((g) => g.source === "promo");
  const sum = (l: GiftRow[]) => money(l.reduce((t, g) => t + g.balance_cents, 0), lang);
  return (
    <div className="grid grid-cols-2 gap-3 sm:max-w-xl">
      <Card className="p-4"><p className="text-sm text-neutral-600 dark:text-neutral-400">Reste à utiliser</p><p className="mt-1 text-2xl font-bold">{sum(valid)}</p>{given.length > 0 && <p className="text-sm text-neutral-600 dark:text-neutral-400">dont {sum(given)} offerts</p>}</Card>
      <Card className="p-4"><p className="text-sm text-neutral-600 dark:text-neutral-400">Cartes valables</p><p className="mt-1 text-2xl font-bold">{valid.length}</p>{over > 0 && <p className="text-sm text-neutral-600 dark:text-neutral-400">et {over} expirée{over > 1 ? "s" : ""} avec un solde</p>}</Card>
    </div>
  );
}

/** Everything about gift cards in one place: the cards (balance, use, extend, create), their designs, their rules. */
export function GiftCenter() {
  const [view, setView] = useState("cards");
  return (
    <div className="space-y-6">
      <Tabs value={view} onChange={setView} items={[{ value: "cards", label: "Les cartes" }, { value: "looks", label: "Visuels" }, { value: "rules", label: "Règles" }]} />
      {view === "cards" ? <GiftList /> : view === "looks" ? <GiftDesigns /> : <GiftSettings />}
    </div>
  );
}

/** Every card: status, balance, buyer and recipient, sending; use, extend, open, cancel. */
export function GiftList() {
  const { lang } = useContent();
  const [tick, setTick] = useState(0);
  const [managing, setManaging] = useState<GiftRow | null>(null);
  const [which, setWhich] = useState("all");
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <GiftTotals />
        <CreateGift onDone={() => setTick((x) => x + 1)} />
      </div>
      <GiftChecker onManage={setManaging} />
      <Tabs value={which} onChange={setWhich} items={[{ value: "all", label: "Toutes" }, { value: "online", label: "En ligne" }, { value: "manual", label: "Au cabinet" }, { value: "promo", label: "Offertes" }]} />
      {managing && <GiftManage row={managing} onClose={() => setManaging(null)} />}
      <CrudTable
        key={which + tick}
        table="usin_gifts"
        where={which === "promo" ? { source: "promo" } : which === "online" ? { source: "online" } : which === "manual" ? { source: "manual" } : undefined}
        title="Toutes les cartes"
        hint="Achetées en ligne ou créées par vous. Ce qui est payé en ligne avec une carte est déduit tout seul. Un bon offert qui n'a jamais servi se supprime ; une carte vendue ou utilisée s'annule (elle reste pour la comptabilité)."
        noCreate
        noDelete
        filter={(q) => q.neq("status", "pending")}
        label={(r) => (
          <span className="block min-w-0">
            <span className="block font-medium">
              {r.title} · {money(r.amount_cents, lang)}
            </span>
            <span className="block truncate text-sm text-neutral-600 dark:text-neutral-400">
              {r.code} · {r.source === "promo" ? "Offerte" + (r.campaign ? " · " + r.campaign : "") : r.buyer_name || r.buyer_email || "—"}
              {r.recipient_name ? ` → ${r.recipient_name}` : ""}
            </span>
          </span>
        )}
        columns={[
          { key: "status", label: "Statut", type: "select", list: true, options: Object.entries(STATUS).filter(([k]) => k !== "expired").map(([value, [label]]) => ({ value, label })) },
          { key: "balance_cents", label: "Reste", type: "money", list: true, readOnly: true },
          { key: "expires_on", label: "Valable jusqu'au", type: "date", list: true },
          { key: "code", label: "Code", readOnly: true },
          { key: "buyer_name", label: "Acheteur" },
          { key: "buyer_email", label: "Email de l'acheteur", type: "email" },
          { key: "recipient_name", label: "Bénéficiaire" },
          { key: "recipient_email", label: "Email du bénéficiaire", type: "email" },
          { key: "message", label: "Message", type: "textarea" },
          { key: "note", label: "Note interne", type: "textarea" },
        ]}
        actions={(r) => (
          <>
            <Button size="sm" variant="secondary" onClick={() => setManaging(r as GiftRow)}>Gérer la carte</Button>
            <ButtonLink to={"/carte-cadeau/" + r.code} variant="ghost" size="sm" target="_blank">Voir la carte</ButtonLink>
          </>
        )}
      />
    </div>
  );
}

/** Photos the buyers can choose for their card (the 3 built-in designs in the brand colors always stay). */
export function GiftDesigns() {
  return (
    <CrudTable
      table="usin_gift_designs"
      title="Visuels des cartes"
      hint="Ajoutez vos photos (format paysage). Les 3 visuels aux couleurs de votre site restent toujours proposés."
      orderBy="sort_order"
      ascending
      defaults={{ is_active: true }}
      columns={[
        { key: "image_url", label: "Image", type: "image", required: true, list: true },
        { key: "title", label: "Nom", list: true },
        { key: "is_active", label: "Proposé", type: "boolean", list: true },
        { key: "sort_order", label: "Ordre", type: "number" },
      ]}
    />
  );
}

/** Amounts offered, free amount, limits and validity. */
export function GiftSettings() {
  const { get, save } = useContent();
  const [v, setV] = useState({
    amounts: String(get("gift.amounts") || "30, 50, 80, 100"),
    custom: get("gift.custom") !== false && get("gift.custom") !== "false",
    min: String((Number(get("gift.min_cents")) || 1000) / 100),
    max: String((Number(get("gift.max_cents")) || 200000) / 100),
    validity: String(get("gift.validity_months") || "12"),
  });
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    try {
      await save("gift.amounts", amountsOf(v.amounts).map((c) => c / 100).join(", "));
      await save("gift.custom", v.custom);
      await save("gift.min_cents", Math.max(100, Math.round(Number(v.min.replace(",", ".")) * 100) || 1000));
      await save("gift.max_cents", Math.max(1000, Math.round(Number(v.max.replace(",", ".")) * 100) || 200000));
      await save("gift.validity_months", Math.min(60, Math.max(1, Number(v.validity) || 12)));
      toast("Enregistré ✓");
    } catch (e) {
      toast((e as Error).message, "error");
    }
    setBusy(false);
  };
  return (
    <Card className="space-y-5 p-5 sm:p-6">
      <SectionTitle title="Réglages des cartes cadeaux" hint="En Belgique comme en France, une carte cadeau doit rester valable au moins 1 an." />
      <FormGrid>
        <Field label="Montants proposés (€)" hint="Séparés par des virgules, ex. 30, 50, 80, 100">
          <Input value={v.amounts} onChange={(e) => setV({ ...v, amounts: e.target.value })} />
        </Field>
        <Field label="Validité (mois)">
          <Input type="number" min={12} max={60} value={v.validity} onChange={(e) => setV({ ...v, validity: e.target.value })} />
        </Field>
        <Field label="Montant libre minimum (€)">
          <Input inputMode="decimal" value={v.min} onChange={(e) => setV({ ...v, min: e.target.value })} />
        </Field>
        <Field label="Montant libre maximum (€)">
          <Input inputMode="decimal" value={v.max} onChange={(e) => setV({ ...v, max: e.target.value })} />
        </Field>
        <Field label="Montant libre">
          <Select value={v.custom ? "1" : "0"} onChange={(e) => setV({ ...v, custom: e.target.value === "1" })}>
            <option value="1">Le client peut choisir son montant</option>
            <option value="0">Uniquement les montants proposés</option>
          </Select>
        </Field>
      </FormGrid>
      <Button loading={busy} onClick={submit}>
        Enregistrer
      </Button>
    </Card>
  );
}

/** The management sections, ready for <AdminConsole sections={[…, ...giftSections()]} />. */
export function giftSections(group = "Cartes cadeaux"): AdminSection[] {
  return [
    { id: "cartes-cadeaux", label: "Cartes cadeaux", icon: <Gift className="size-4" />, element: <GiftList />, group },
    { id: "visuels-cartes", label: "Visuels des cartes", icon: <ImageIcon className="size-4" />, element: <GiftDesigns />, group },
    { id: "reglages-cartes", label: "Réglages", icon: <Settings2 className="size-4" />, element: <GiftSettings />, group },
  ];
}

export const giftMoney = money;

/** « Mes cartes cadeaux » in the customer's account: bought or received at their address, with the balance. */
export function MyGifts({ offerPath = "/offrir" }: { offerPath?: string }) {
  const t = useT();
  const { supabase, lang, user } = useContent();
  const { data, loading } = useData<{ code: string; title: string; amount_cents: number; balance_cents: number; expires_on: string | null; recipient_name: string | null; status: string; received: boolean }[]>(supabase && user ? "gift:mine" : null, () => supabase!.rpc("usin_my_gifts") as never);
  if (loading && !data) return <Skeleton className="h-40" />;
  if (!data?.length) return <EmptyState title={t("mineNone")} action={<ButtonLink to={offerPath} variant="secondary">{t("offer")}</ButtonLink>} />;
  return (
    <div className="grid gap-3">
      {data.map((g) => (
        <Card key={g.code} className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div className="min-w-0">
            <p className="font-semibold text-neutral-900 dark:text-neutral-100">{g.title}</p>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">{g.received ? t("mineGot") : t("mineBought")}{g.expires_on ? ` · ${t("mineUntil")} ${longDate(g.expires_on, lang)}` : ""}</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-right"><span className="block text-xs text-neutral-500">{t("mineLeft")}</span><span className="block text-xl font-bold">{money(g.balance_cents, lang)}</span></span>
            <ButtonLink to={"/carte-cadeau/" + g.code} size="sm" variant="secondary">{t("mineSee")}</ButtonLink>
          </div>
        </Card>
      ))}
    </div>
  );
}
