// Injected by Usin (reviews, waiting list, newsletter, add to calendar). Do not edit.
import { useCallback, useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { BASE, notifyReady, post, token, type NotifyData } from "./notify";
import { Sheet } from "./mobile";
import { Editable } from "./content";
import { Button, Input, confirmAction, toast } from "./ui";
import { useI18n } from "./i18n";

// Visitor texts in the site's languages (the admin screens stay in the owner's language).
const W: Record<string, Record<string, string>> = {
  fr: {
    trust: "Ils nous font confiance", reviews: "avis", client: "Client", thanks: "Merci pour votre avis !", pickStars: "Choisissez une note de 1 à 5 étoiles.", rating: "Note",
    star: "étoile", stars: "étoiles", experience: "Votre expérience en quelques mots (facultatif)", firstShown: "Votre prénom (affiché avec l'avis)", sending: "Envoi…", publish: "Publier mon avis",
    waitLabel: "Me prévenir si une place se libère", waitlist: "Liste d'attente", waitDone: "✓ C'est noté : vous serez prévenu dès qu'une place se libère.", first: "Prénom", email: "Email",
    joining: "Inscription…", notifyMe: "Me prévenir", newsTitle: "Recevoir nos nouvelles", newsText: "Nouveautés, offres et conseils, une à deux fois par mois. Désabonnement en un clic.",
    newsDone: "✓ Merci ! Vous êtes inscrit(e).", yourEmail: "Votre email", subscribe: "S'inscrire", addCal: "Ajouter à mon agenda", apple: "Apple Calendrier (iPhone, Mac)", google: "Google Agenda",
  },
  en: {
    trust: "They trust us", reviews: "reviews", client: "Client", thanks: "Thank you for your review!", pickStars: "Choose a rating from 1 to 5 stars.", rating: "Rating",
    star: "star", stars: "stars", experience: "Your experience in a few words (optional)", firstShown: "Your first name (shown with the review)", sending: "Sending…", publish: "Post my review",
    waitLabel: "Let me know if a spot opens up", waitlist: "Waiting list", waitDone: "✓ Done: you'll be told as soon as a spot opens up.", first: "First name", email: "Email",
    joining: "Signing up…", notifyMe: "Let me know", newsTitle: "Get our news", newsText: "News, offers and tips, once or twice a month. Unsubscribe in one click.",
    newsDone: "✓ Thank you! You're subscribed.", yourEmail: "Your email", subscribe: "Subscribe", addCal: "Add to my calendar", apple: "Apple Calendar (iPhone, Mac)", google: "Google Calendar",
  },
  nl: {
    trust: "Zij vertrouwen ons", reviews: "beoordelingen", client: "Klant", thanks: "Bedankt voor je beoordeling!", pickStars: "Kies een score van 1 tot 5 sterren.", rating: "Score",
    star: "ster", stars: "sterren", experience: "Je ervaring in een paar woorden (optioneel)", firstShown: "Je voornaam (getoond bij de beoordeling)", sending: "Verzenden…", publish: "Mijn beoordeling plaatsen",
    waitLabel: "Laat me weten als er een plaats vrijkomt", waitlist: "Wachtlijst", waitDone: "✓ Genoteerd: je hoort het zodra er een plaats vrijkomt.", first: "Voornaam", email: "E-mail",
    joining: "Inschrijven…", notifyMe: "Laat het me weten", newsTitle: "Ontvang ons nieuws", newsText: "Nieuws, aanbiedingen en tips, een à twee keer per maand. Uitschrijven met één klik.",
    newsDone: "✓ Bedankt! Je bent ingeschreven.", yourEmail: "Je e-mailadres", subscribe: "Inschrijven", addCal: "Toevoegen aan mijn agenda", apple: "Apple Agenda (iPhone, Mac)", google: "Google Agenda",
  },
};
function useW() {
  const { lang } = useI18n();
  return (k: string) => (W[lang] ?? W.en)[k] ?? W.fr[k] ?? k;
}

const input =
  "min-h-11 w-full rounded-xl border border-black/15 bg-transparent px-3 py-2 text-base outline-none transition focus:border-[var(--brand,#111)] dark:border-white/20";
const primary = "min-h-11 rounded-full bg-[var(--brand,#111)] px-5 font-semibold text-white transition active:scale-95 disabled:opacity-60";

// ------------------------------------------------------------------ reviews

/** Asks the client for a review a few hours after the appointment (endsAt = end of the appointment). */
export async function scheduleReviewRequest(endsAt: Date | string, data: NotifyData, supabase?: SupabaseClient | null): Promise<boolean> {
  if (!BASE) return false;
  const at = new Date(Math.max(new Date(endsAt).getTime() + 3 * 3600_000, Date.now() + 60_000));
  try {
    await post("/schedule", { event: "review.request", at: at.toISOString(), data: { url: "/avis" + (data.reference ? "?ref=" + encodeURIComponent(data.reference) : ""), ...data }, accessToken: await token(supabase) });
    return true;
  } catch {
    return false;
  }
}

export type Review = { id: string; rating: number | null; comment: string | null; name: string | null; created_at: string };

/** Published reviews: list, average, count, and schema.org data for Google (jsonLd of useSeo). */
export function useReviews(supabase: SupabaseClient, limit = 50) {
  const [items, setItems] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    void notifyReady().then(async () => {
      const res = await supabase.from("usin_reviews").select("id, rating, comment, name, created_at").order("created_at", { ascending: false }).limit(limit);
      if (!res.error) setItems((res.data ?? []) as Review[]);
      setLoading(false);
    });
  }, [supabase, limit]);
  // Testimonials without stars are shown, but only rated reviews make the average (and the Google data).
  const rated = items.filter((r) => typeof r.rating === "number" && r.rating > 0);
  const count = rated.length;
  const average = count ? Math.round((rated.reduce((t, r) => t + (r.rating ?? 0), 0) / count) * 10) / 10 : 0;
  const jsonLd = (name: string) =>
    count
      ? {
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name,
          aggregateRating: { "@type": "AggregateRating", ratingValue: average, reviewCount: count, bestRating: 5 },
          review: rated.slice(0, 5).map((r) => ({
            "@type": "Review",
            reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5 },
            author: { "@type": "Person", name: r.name || "Client" },
            ...(r.comment ? { reviewBody: r.comment } : {}),
            datePublished: r.created_at.slice(0, 10),
          })),
        }
      : null;
  return { items, average, count, loading, jsonLd };
}

export function Stars({ value, size = "size-5" }: { value: number; size?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value} sur 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} viewBox="0 0 24 24" className={size + (i <= Math.round(value) ? " fill-amber-400 text-amber-400" : " fill-black/10 text-black/10 dark:fill-white/15 dark:text-white/15")} aria-hidden="true">
          <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" />
        </svg>
      ))}
    </span>
  );
}

/** Customer reviews section: average, count and the latest reviews (cards). */
/** title: default text of the title, editable with the pencil (key reviews.title); "" = no title (the section has its own). */
export function Reviews({ supabase, title, limit = 6 }: { supabase: SupabaseClient; title?: string; limit?: number }) {
  const w = useW();
  if (title === undefined) title = w("trust");
  const { items, average, count, loading } = useReviews(supabase);
  if (loading) return <div className="h-40 animate-pulse rounded-2xl bg-black/5 dark:bg-white/10" />;
  if (!items.length) return null;
  return (
    <section className="space-y-6">
      <div className={"flex flex-wrap items-end gap-3 " + (title ? "justify-between" : "justify-end")}>
        {title && <Editable k="reviews.title" fallback={title} as="h2" className="text-2xl font-bold tracking-tight sm:text-3xl" />}
        {count > 0 && <p className="flex items-center gap-2 text-sm">
          <Stars value={average} /> <span className="font-semibold">{String(average).replace(".", ",")}/5</span>
          <span className="opacity-60">· {count} {w("reviews")}</span>
        </p>}
      </div>
      <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
        {items.slice(0, limit).map((r) => (
          <figure key={r.id} className="w-[85%] shrink-0 snap-start rounded-2xl border border-black/10 p-5 sm:w-auto dark:border-white/10">
            {r.rating ? <Stars value={r.rating} size="size-4" /> : null}
            {r.comment && <blockquote className={(r.rating ? "mt-3 " : "") + "leading-relaxed"}>« {r.comment} »</blockquote>}
            <figcaption className="mt-3 text-sm opacity-60">
              {r.name || w("client")} · {new Date(r.created_at).toLocaleDateString(undefined, { month: "long", year: "numeric" })}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

/** Review form (page /avis): stars, comment, first name. `reference` comes from the email link (?ref=…). */
export function ReviewForm({ supabase, reference, onDone }: { supabase?: SupabaseClient | null; reference?: string; onDone?: () => void }) {
  const w = useW();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [name, setName] = useState("");
  // Signed in: the name is the account's (never someone else's name on a review).
  const [fromAccount, setFromAccount] = useState(false);
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(async ({ data }) => {
      const u = data.user;
      if (!u) return;
      const meta = (u.user_metadata ?? {}) as Record<string, unknown>;
      let first = String(meta.first_name ?? meta.given_name ?? meta.full_name ?? meta.name ?? "").trim();
      if (!first) {
        const { data: prof } = await supabase.from("profiles").select("first_name").eq("id", u.id).maybeSingle();
        first = String((prof as { first_name?: string } | null)?.first_name ?? "").trim();
      }
      if (first) {
        setName(first.split(" ")[0]);
        setFromAccount(true);
      }
    }).catch(() => undefined);
  }, [supabase]);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const ref = reference ?? (typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("ref") ?? undefined : undefined);
  if (state === "done")
    return (
      <div className="rounded-2xl border border-black/10 p-6 text-center dark:border-white/10">
        <svg viewBox="0 0 24 24" className="mx-auto size-10 text-[var(--brand)]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
        <p className="mt-2 text-lg font-semibold">{w("thanks")}</p>
      </div>
    );
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!rating) return setError(w("pickStars"));
        setState("sending");
        setError(null);
        try {
          await post("/reviews/submit", { rating, comment, name, reference: ref, accessToken: await token(supabase) });
          setState("done");
          onDone?.();
        } catch (err) {
          setError((err as Error).message);
          setState("idle");
        }
      }}
    >
      <div className="flex justify-center gap-2" role="radiogroup" aria-label={w("rating")}>
        {[1, 2, 3, 4, 5].map((i) => (
          <button key={i} type="button" role="radio" aria-checked={rating === i} aria-label={`${i} ${w(i > 1 ? "stars" : "star")}`} onClick={() => setRating(i)} className="grid size-12 place-items-center transition active:scale-90">
            <svg viewBox="0 0 24 24" className={"size-10 " + (i <= rating ? "fill-amber-400 text-amber-400" : "fill-black/10 dark:fill-white/15")} aria-hidden="true">
              <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" />
            </svg>
          </button>
        ))}
      </div>
      <textarea className={input + " min-h-28"} placeholder={w("experience")} value={comment} onChange={(e) => setComment(e.target.value)} maxLength={2000} />
      <input className={input + (fromAccount ? " opacity-70" : "")} placeholder={w("firstShown")} value={name} readOnly={fromAccount} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="given-name" />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button type="submit" className={primary + " w-full"} disabled={state === "sending"}>
        {state === "sending" ? w("sending") : w("publish")}
      </button>
    </form>
  );
}

/** The date of a review, changed in place: a tap opens it, « OK » saves it. */
function ReviewDate({ at, onSave }: { at: string; onSave: (day: string) => void }) {
  const today = new Date().toLocaleDateString("en-CA");
  const start = new Date(at).toLocaleDateString("en-CA");
  const [day, setDay] = useState<string | null>(null);
  if (day === null)
    return <button type="button" title="Changer la date" onClick={() => setDay(start)} className="min-h-9 underline decoration-dotted underline-offset-4 hover:text-[var(--brand,#111)]">{new Date(at).toLocaleDateString("fr-BE", { day: "numeric", month: "long", year: "numeric" })}</button>;
  return (
    <span className="flex items-center gap-1.5">
      <input type="date" autoFocus aria-label="Date de l'avis" value={day} max={today} onChange={(e) => setDay(e.target.value)} className="min-h-9 rounded-lg border border-black/15 bg-transparent px-2 text-base dark:border-white/20" />
      <Button size="sm" disabled={!day || day > today || day < "1950-01-01"} onClick={() => (day === start ? setDay(null) : onSave(day))}>OK</Button>
      <Button size="sm" variant="ghost" onClick={() => setDay(null)}>Annuler</Button>
    </span>
  );
}

/** Admin section « Avis »: every review, show / hide / delete, stars, date. */
export function ReviewsAdmin({ supabase }: { supabase: SupabaseClient }) {
  const [rows, setRows] = useState<(Review & { approved: boolean; at: string })[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const run = useCallback(
    async (id?: string, action?: "show" | "hide" | "delete" | "rate" | "date", rating?: number, date?: string) => {
      try {
        const res = await post<{ reviews: (Review & { approved: boolean; at: string })[] }>("/reviews/admin", { accessToken: await token(supabase), id, action, rating, date });
        setRows(res.reviews);
        if (action === "date") toast("Date changée");
      } catch (e) {
        // The list stays on screen when one change is refused.
        if (id) toast((e as Error).message, "error");
        else setError((e as Error).message);
      }
    },
    [supabase],
  );
  useEffect(() => {
    void run();
  }, [run]);
  if (error) return <p className="rounded-xl bg-red-500/10 p-4 text-sm text-red-600">{error}</p>;
  if (!rows) return <div className="h-32 animate-pulse rounded-2xl bg-black/5 dark:bg-white/10" />;
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Avis clients</h2>
        <p className="text-sm opacity-70">Les avis sont publiés tout de suite ; masquez ceux qui ne conviennent pas. Touchez les étoiles pour changer la note, ou la date pour la corriger (un ancien témoignage, par exemple).</p>
      </div>
      {rows.length === 0 && <p className="rounded-xl bg-black/5 p-4 text-sm dark:bg-white/10">Aucun avis pour le moment : la demande est envoyée automatiquement après chaque rendez-vous.</p>}
      <ul className="space-y-3">
        {rows.map((r) => (
          <li key={r.id} className={"rounded-2xl border border-black/10 p-4 dark:border-white/10 " + (r.approved ? "" : "opacity-60")}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2">
                <span className="inline-flex" role="radiogroup" aria-label="Note">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <button key={i} type="button" role="radio" aria-checked={r.rating === i} aria-label={`${i} sur 5`} onClick={() => void run(r.id, "rate", i)} className="grid size-9 place-items-center transition active:scale-90">
                      <svg viewBox="0 0 24 24" className={"size-6 " + (r.rating && i <= r.rating ? "fill-amber-400 text-amber-400" : "fill-black/10 dark:fill-white/15")} aria-hidden="true">
                        <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" />
                      </svg>
                    </button>
                  ))}
                </span>
                {!r.rating && <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300">Sans note</span>}
              </span>
              <span className="flex flex-wrap items-center gap-x-1.5 text-sm text-neutral-600 dark:text-neutral-400">
                {r.name || "Client"} ·
                <ReviewDate key={r.at} at={r.at} onSave={(d) => void run(r.id, "date", undefined, d)} />
                {r.approved ? "" : "· masqué"}
              </span>
            </div>
            {r.comment && <p className="mt-2 text-sm">« {r.comment} »</p>}
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => void run(r.id, r.approved ? "hide" : "show")} className="min-h-11 rounded-full border border-black/15 px-4 text-sm font-medium active:scale-95 dark:border-white/20">
                {r.approved ? "Masquer" : "Publier"}
              </button>
              <button
                type="button"
                onClick={() => confirm("Supprimer définitivement cet avis ?") && void run(r.id, "delete")}
                className="min-h-11 rounded-full px-4 text-sm font-medium text-red-600 active:scale-95"
              >
                Supprimer
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ------------------------------------------------------------------ waiting list

/**
 * Management: who is waiting, grouped by what they wait for (a full date, « the next dates » of a service…), with a
 * button to write to them all. labelOf(key) names each list (e.g. the title of the service).
 */
export function WaitlistAdmin({ supabase, labelOf }: { supabase: SupabaseClient; labelOf?: (key: string) => string | undefined }) {
  const [rows, setRows] = useState<{ key: string; email: string; name: string | null; notified_at: string | null; created_at: string }[] | null>(null);
  useEffect(() => {
    void supabase
      .from("usin_waitlist")
      .select("key, email, name, notified_at, created_at")
      .order("created_at", { ascending: false })
      .limit(2000)
      .then(({ data }) => setRows((data ?? []) as never));
  }, [supabase]);
  if (!rows) return <div className="h-32 animate-pulse rounded-2xl bg-black/5 dark:bg-white/10" />;
  const groups = new Map<string, typeof rows>();
  for (const r of rows) groups.set(r.key, [...(groups.get(r.key) ?? []), r]);
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Liste d'attente</h2>
        <p className="text-sm opacity-70">Les personnes sont prévenues automatiquement quand une place se libère ou qu'une nouvelle date est créée.</p>
      </div>
      {groups.size === 0 && <p className="rounded-xl bg-black/5 p-4 text-sm dark:bg-white/10">Personne n'attend pour le moment.</p>}
      <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {[...groups].map(([key, list]) => {
          const waiting = list.filter((r) => !r.notified_at);
          return (
            <li key={key} className="min-w-0 space-y-2 rounded-2xl border border-black/10 p-4 dark:border-white/10">
              <p className="font-semibold">{labelOf?.(key) || key}</p>
              <p className="text-sm opacity-70">
                {waiting.length} en attente{list.length > waiting.length ? ` · ${list.length - waiting.length} déjà prévenue(s)` : ""}
              </p>
              <p className="break-words text-sm">{list.map((r) => r.email).join(", ")}</p>
              {waiting.length > 0 && (
                <a href={`mailto:?bcc=${encodeURIComponent(waiting.map((r) => r.email).join(","))}`} className="inline-flex min-h-11 items-center rounded-full border border-black/15 px-4 text-sm font-medium dark:border-white/20">
                  Écrire à ces personnes
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Registers someone on the waiting list of a slot / class / product (`key` = its id). */
export async function joinWaitlist(key: string, person: { name?: string; email?: string }, supabase?: SupabaseClient | null) {
  await post("/waitlist/join", { key, ...person, accessToken: await token(supabase) });
}

/** A spot opened (booking cancelled…): everyone waiting for `key` is told at once. Never throws. */
export async function releaseWaitlist(key: string, data: NotifyData, supabase: SupabaseClient) {
  try {
    await post("/waitlist/release", { key, data, accessToken: await token(supabase) });
  } catch {
    /* never blocks the cancellation */
  }
}

/** « Me prévenir si une place se libère » button for a full slot: name + email in a sheet (pre-filled if signed in). */
export function WaitlistButton({ supabase, waitlistKey, label, className = "" }: { supabase?: SupabaseClient | null; waitlistKey: string; label?: string; className?: string }) {
  const w = useW();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (open && supabase) void supabase.auth.getUser().then(({ data }) => data.user?.email && setEmail((e) => e || data.user!.email!));
  }, [open, supabase]);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={"inline-flex min-h-11 items-center gap-2 rounded-full border border-black/15 px-4 text-sm font-medium transition active:scale-95 dark:border-white/20 " + className}>
        🔔 {label ?? w("waitLabel")}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={w("waitlist")}>
        {state === "done" ? (
          <p className="py-6 text-center">{w("waitDone")}</p>
        ) : (
          <form
            className="space-y-3 pb-2"
            onSubmit={async (e) => {
              e.preventDefault();
              setState("sending");
              setError(null);
              try {
                await joinWaitlist(waitlistKey, { name, email }, supabase);
                setState("done");
              } catch (err) {
                setError((err as Error).message);
                setState("idle");
              }
            }}
          >
            <input className={input} placeholder={w("first")} value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" />
            <input className={input} type="email" inputMode="email" placeholder={w("email")} required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button type="submit" className={primary + " w-full"} disabled={state === "sending"}>
              {state === "sending" ? w("joining") : w("notifyMe")}
            </button>
          </form>
        )}
      </Sheet>
    </>
  );
}

// ------------------------------------------------------------------ newsletter

/** Newsletter sign-up (footer, home page…): email + clear consent; one-click unsubscribe in every email. */
export function NewsletterSignup({ supabase, title, text }: { supabase?: SupabaseClient | null; title?: string; text?: string }) {
  const w = useW();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  if (state === "done") return <p className="rounded-2xl border border-black/10 p-4 text-sm dark:border-white/10">{w("newsDone")}</p>;
  return (
    <form
      className="space-y-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setState("sending");
        setError(null);
        try {
          await post("/newsletter/subscribe", { email, accessToken: await token(supabase) });
          setState("done");
        } catch (err) {
          setError((err as Error).message);
          setState("idle");
        }
      }}
    >
      {/* Editable with the pencil like any text of the site, translated with the others. */}
      <Editable k="newsletter.title" fallback={title ?? w("newsTitle")} as="p" className="font-semibold" />
      <Editable k="newsletter.text" fallback={text ?? w("newsText")} as="p" className="text-sm opacity-70" multiline />
      <div className="flex flex-col gap-2 sm:flex-row">
        <input className={input} type="email" inputMode="email" autoComplete="email" required placeholder={w("yourEmail")} value={email} onChange={(e) => setEmail(e.target.value)} />
        <button type="submit" className={primary + " shrink-0"} disabled={state === "sending"}>
          {state === "sending" ? "…" : w("subscribe")}
        </button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  );
}

type Subscriber = { email: string; name: string | null; subscribed: boolean; at: string; changed: string };
type NewsStats = { subscribed: number; total: number; sends: { subject: string; recipients: number; at: string }[]; people?: Subscriber[] };
const dayText = (iso: string) => new Date(iso).toLocaleDateString("fr-BE", { day: "numeric", month: "short", year: "numeric" });

/** Who receives the newsletter: search, date, export, take someone off the list. */
function Subscribers({ people, remove }: { people: Subscriber[]; remove: (email: string) => Promise<void> }) {
  const [q, setQ] = useState("");
  const [left, setLeft] = useState(false);
  const [max, setMax] = useState(30);
  const [busy, setBusy] = useState("");
  const gone = people.filter((p) => !p.subscribed);
  const showLeft = left && gone.length > 0;
  const s = q.trim().toLowerCase();
  const list = (showLeft ? gone : people.filter((p) => p.subscribed)).filter((p) => !s || `${p.name ?? ""} ${p.email}`.toLowerCase().includes(s));
  const exportCsv = () => {
    const cell = (v: string) => '"' + v.replace(/"/g, '""').replace(/^([=+\-@])/, "'$1") + '"';
    const csv = ["Email;Nom;Inscrit le", ...people.filter((p) => p.subscribed).map((p) => [p.email, p.name ?? "", p.at.slice(0, 10)].map(cell).join(";"))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = "abonnes-newsletter.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <section className="space-y-3 rounded-2xl border border-black/10 p-4 dark:border-white/10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">{showLeft ? "Désabonnés" : "Abonnés"} ({(showLeft ? gone : people.filter((p) => p.subscribed)).length})</h3>
        <span className="flex flex-wrap gap-1.5">
          {gone.length > 0 && <Button size="sm" variant="ghost" onClick={() => setLeft(!left)}>{showLeft ? "Voir les abonnés" : `Désabonnés (${gone.length})`}</Button>}
          <Button size="sm" variant="outline" disabled={people.length === gone.length} onClick={exportCsv}>Exporter</Button>
        </span>
      </div>
      {people.length > 5 && <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher un nom ou un email…" />}
      {!list.length && <p className="text-sm opacity-70">{s ? "Personne à ce nom." : "Personne pour le moment : le formulaire en bas de votre site remplit cette liste."}</p>}
      <ul className="divide-y divide-black/5 dark:divide-white/10">
        {list.slice(0, max).map((p) => (
          <li key={p.email} className="flex items-center justify-between gap-3 py-2">
            <span className="min-w-0 text-sm">
              <span translate="no" className="block break-all font-medium">{p.name ? `${p.name} · ${p.email}` : p.email}</span>
              <span className="block opacity-70">{p.subscribed ? "Inscrit(e) le " + dayText(p.at) : "Désabonné(e) le " + dayText(p.changed)}</span>
            </span>
            {p.subscribed && (
              <Button size="sm" variant="ghost" loading={busy === p.email} onClick={async () => {
                if (!(await confirmAction(`Désabonner ${p.email} ? Cette personne ne recevra plus vos nouvelles (elle seule pourra se réinscrire).`))) return;
                setBusy(p.email);
                await remove(p.email);
                setBusy("");
              }}>Désabonner</Button>
            )}
          </li>
        ))}
      </ul>
      {list.length > max && <Button size="sm" variant="outline" onClick={() => setMax(max + 100)}>Afficher plus ({list.length - max})</Button>}
    </section>
  );
}

/** Admin section « Newsletter »: subscribers, write and send a message to all of them. */
export function NewsletterAdmin({ supabase }: { supabase: SupabaseClient }) {
  const [stats, setStats] = useState<NewsStats | null>(null);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const load = useCallback(async () => {
    try {
      setStats(await post("/newsletter/admin", { accessToken: await token(supabase) }));
    } catch (e) {
      setNote((e as Error).message);
    }
  }, [supabase]);
  useEffect(() => {
    void load();
  }, [load]);
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Newsletter</h2>
        <p className="text-sm opacity-70">{stats ? `${stats.subscribed} abonné${stats.subscribed > 1 ? "s" : ""}` : "…"} · chaque email contient un lien de désabonnement.</p>
      </div>
      <input className={input} placeholder="Objet (ex. Nouveaux créneaux en décembre)" value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={150} />
      <textarea className={input + " min-h-40"} placeholder="Votre message…" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={8000} />
      <button
        type="button"
        className={primary + " w-full sm:w-auto"}
        disabled={sending || !subject.trim() || !message.trim() || !stats?.subscribed}
        onClick={async () => {
          if (!confirm(`Envoyer « ${subject} » à ${stats?.subscribed} abonné(s) ?`)) return;
          setSending(true);
          setNote(null);
          try {
            const res = await post<NewsStats & { sent: number }>("/newsletter/admin", { accessToken: await token(supabase), subject, message });
            setStats(res);
            setNote(`✓ Envoyé à ${res.sent} abonné(s).`);
            setSubject("");
            setMessage("");
          } catch (e) {
            setNote((e as Error).message);
          } finally {
            setSending(false);
          }
        }}
      >
        {sending ? "Envoi…" : "Envoyer à tous les abonnés"}
      </button>
      {note && <p className="text-sm opacity-80">{note}</p>}
      {stats?.people && (
        <Subscribers people={stats.people} remove={async (email) => {
          try {
            setStats(await post("/newsletter/admin", { accessToken: await token(supabase), remove: email }));
            toast("Désabonné(e)");
          } catch (e) {
            toast((e as Error).message, "error");
          }
        }} />
      )}
      {!!stats?.sends.length && (
        <ul className="space-y-1 text-sm opacity-70">
          {stats.sends.map((s, i) => (
            <li key={i}>
              {new Date(s.at).toLocaleDateString()} · {s.subject} · {s.recipients} envoi(s)
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ add to calendar

export type CalendarEventInput = { title: string; start: Date | string; end?: Date | string; location?: string; description?: string; /** A course on several dates: each of them goes into the calendar file. */ dates?: { label?: string; starts_at: string; ends_at: string }[] };

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/** Google, Outlook and .ics (Apple Calendar) links for an appointment (one hour long by default). */
export function calendarLinks(e: CalendarEventInput) {
  const start = new Date(e.start);
  const end = e.end ? new Date(e.end) : new Date(start.getTime() + 3600_000);
  const all = e.dates?.length ? e.dates.map((d) => ({ title: d.label ? `${e.title} – ${d.label}` : e.title, start: new Date(d.starts_at), end: new Date(d.ends_at) })) : [{ title: e.title, start, end }];
  const google = "https://calendar.google.com/calendar/render?" + new URLSearchParams({ action: "TEMPLATE", text: e.title, dates: `${stamp(start)}/${stamp(end)}`, details: e.description ?? "", location: e.location ?? "" });
  const outlook = "https://outlook.live.com/calendar/0/deeplink/compose?" + new URLSearchParams({ path: "/calendar/action/compose", rru: "addevent", subject: e.title, startdt: start.toISOString(), enddt: end.toISOString(), body: e.description ?? "", location: e.location ?? "" });
  const txt = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/[,;]/g, (c) => "\\" + c);
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Usin//FR",
    ...all.flatMap((x) => [
      "BEGIN:VEVENT",
      `UID:${stamp(x.start)}-${Math.random().toString(36).slice(2)}@usin`,
      `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(x.start)}`,
      `DTEND:${stamp(x.end)}`,
      `SUMMARY:${txt(x.title)}`,
      ...(e.description ? [`DESCRIPTION:${txt(e.description)}`] : []),
      ...(e.location ? [`LOCATION:${txt(e.location)}`] : []),
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
  ].join("\r\n");
  return { google, outlook, ics: "data:text/calendar;charset=utf-8," + encodeURIComponent(ics) };
}

/** « Ajouter à mon agenda » button (booking confirmation): Google, Apple / iPhone, Outlook. */
export function AddToCalendar({ className = "", ...event }: CalendarEventInput & { className?: string }) {
  const w = useW();
  const [open, setOpen] = useState(false);
  const links = calendarLinks(event);
  const item = "flex min-h-12 items-center gap-3 rounded-xl bg-black/5 px-4 font-medium transition active:scale-[0.98] dark:bg-white/10";
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={"inline-flex min-h-11 items-center gap-2 rounded-full border border-black/15 px-4 text-sm font-medium transition active:scale-95 dark:border-white/20 " + className}>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18M12 14v4M10 16h4" /></svg>
        {w("addCal")}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={w("addCal")}>
        <div className="grid gap-2 pb-2">
          <a className={item} href={links.google} target="_blank" rel="noreferrer">
            {w("google")}
          </a>
          <a className={item} href={links.ics} download="rendez-vous.ics">
            {w("apple")}
          </a>
          <a className={item} href={links.outlook} target="_blank" rel="noreferrer">
            Outlook
          </a>
        </div>
      </Sheet>
    </>
  );
}
