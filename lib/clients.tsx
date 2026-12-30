// Injected by Usin (clients block: one file per person, with or without an account, and what each one finds in « Mon compte »). Do not edit.
// Its table (usin_clients) is installed by Usin; a file opens by itself when someone books, buys or writes.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useContent, useData, invalidate } from "./content";
import { SectionTitle } from "./admin";
import { post, token } from "./notify";
import { brand } from "./brand";
import { Badge, Button, ButtonLink, Card, Dialog, EmptyState, Field, FormGrid, Input, Skeleton, Textarea, cn, confirmAction, toast, useUnsaved } from "./ui";
import { GiftManage, GiftMaker, giftState, type GiftRow } from "./gift";

export type ClientLine = { id: string; first_name: string; last_name: string; emails: string[]; phone: string | null; created_at: string; last_at: string; account: boolean; noted: boolean; bookings: number; orders: number; gifts: number; waiting?: number; messages?: number; /** Last « Inviter mes clients » email. */ invited_at?: string | null; /** Receives the newsletter. */ news?: boolean };
type Client = { id: string; first_name: string; last_name: string; emails: string[]; phone: string | null; note: string | null; user_id: string | null; created_at: string };
type ClientFile = {
  client: Client;
  bookings?: { id: string; status: string; total_cents: number; paid_cents: number; message: string | null; created_at: string; starts_at: string | null; location: string | null; title: string | null; /** A pack: the date of each level (empty = to be set). */ dates?: { label: string; starts_at: string | null }[] | null }[];
  orders?: { id: string; number: number; status: string; total_cents: number; items: { title: string; qty: number; kind?: string }[]; created_at: string }[];
  gifts?: (GiftRow & { source: string })[];
  waiting?: { id: string; created_at: string; notified_at: string | null; title?: string | null; starts_at?: string | null }[];
  /** Receives the newsletter. */
  news?: boolean;
  messages?: { id: string; subject: string | null; message: string; created_at: string; handled: boolean }[];
};
const nameOf = (c: Pick<Client, "first_name" | "last_name" | "emails" | "phone">) => [c.first_name, c.last_name].filter(Boolean).join(" ") || c.emails[0] || c.phone || "Sans nom";
const money = (cents: number, lang: string) => (cents / 100).toLocaleString(lang === "fr" ? "fr-BE" : lang, { style: "currency", currency: "EUR" });
const dayOf = (iso: string, lang: string) => new Date(iso).toLocaleDateString(lang, { day: "numeric", month: "short", year: "numeric" });
const digits = (s: string) => s.replace(/\D/g, "");
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function useClients() {
  const { supabase } = useContent();
  return useData<ClientLine[]>(supabase ? "admin:usin_clients" : null, () => supabase!.rpc("usin_client_list") as never);
}
const matches = (c: ClientLine, q: string) => {
  const s = q.trim().toLowerCase();
  if (!s) return true;
  return `${c.first_name} ${c.last_name} ${c.last_name} ${c.first_name} ${c.emails.join(" ")}`.toLowerCase().includes(s) || (digits(s).length >= 4 && digits(c.phone ?? "").includes(digits(s).replace(/^0/, "")));
};

/** A new file, or the details of one. A person already known by email is opened instead of doubled. */
function ClientForm({ client, onClose, onSaved }: { client?: Client; onClose: () => void; onSaved: (id: string) => void }) {
  const { supabase } = useContent();
  const start = { first_name: client?.first_name ?? "", last_name: client?.last_name ?? "", emails: (client?.emails ?? []).join(", "), phone: client?.phone ?? "" };
  const [v, setV] = useState(start);
  const [busy, setBusy] = useState(false);
  const changed = JSON.stringify(v) !== JSON.stringify(start);
  useUnsaved(changed);
  const leave = async () => {
    if (!changed || (await confirmAction("Vos changements ne sont pas enregistrés. Fermer sans enregistrer ?"))) onClose();
  };
  const save = async () => {
    const emails = [...new Set(v.emails.split(/[,;\s]+/).map((x) => x.trim().toLowerCase()).filter(Boolean))];
    const bad = emails.find((x) => !EMAIL.test(x));
    if (bad) return toast(`« ${bad} » n'est pas une adresse email valable.`, "error");
    if (!v.first_name.trim() && !v.last_name.trim()) return toast("Indiquez au moins un prénom ou un nom.", "error");
    setBusy(true);
    if (emails.length) {
      const { data } = await supabase!.from("usin_clients").select("id, first_name, last_name").overlaps("emails", emails).limit(2);
      const other = (data ?? []).find((x: { id: string }) => x.id !== client?.id) as Client | undefined;
      if (other) {
        setBusy(false);
        toast(`Cette adresse est déjà dans la fiche de ${[other.first_name, other.last_name].filter(Boolean).join(" ") || "quelqu'un"}.`, "error");
        if (!client) onSaved(other.id);
        return;
      }
    }
    const key = digits(v.phone).length >= 8 ? [digits(v.phone).slice(-8)] : [];
    const row = { first_name: v.first_name.trim(), last_name: v.last_name.trim(), emails, phone: v.phone.trim() || null, phones: key };
    const r = client ? await supabase!.from("usin_clients").update({ ...row, updated_at: new Date().toISOString() }).eq("id", client.id).select("id").single() : await supabase!.from("usin_clients").insert(row).select("id").single();
    setBusy(false);
    if (r.error) return toast(r.error.message, "error");
    toast("Enregistré ✓");
    invalidate("admin:usin_clients");
    onSaved((r.data as { id: string }).id);
  };
  return (
    <Dialog open onClose={() => void leave()} title={client ? "Modifier la fiche" : "Nouveau client"} wide footer={<><Button variant="ghost" onClick={() => void leave()}>Annuler</Button><Button loading={busy} onClick={() => void save()}>Enregistrer</Button></>}>
      <FormGrid>
        <Field label="Prénom"><Input value={v.first_name} maxLength={120} onChange={(e) => setV({ ...v, first_name: e.target.value })} /></Field>
        <Field label="Nom"><Input value={v.last_name} maxLength={120} onChange={(e) => setV({ ...v, last_name: e.target.value })} /></Field>
        <Field label="Email" hint="Plusieurs adresses : séparez-les par une virgule."><Input type="text" inputMode="email" autoCapitalize="none" value={v.emails} onChange={(e) => setV({ ...v, emails: e.target.value })} /></Field>
        <Field label="Téléphone"><Input type="tel" value={v.phone} maxLength={40} onChange={(e) => setV({ ...v, phone: e.target.value })} /></Field>
      </FormGrid>
    </Dialog>
  );
}

/** Chooses a known person by typing a name, an email or a phone; or a new one. */
export function ClientPicker({ label, value, onChange, exclude }: { label: string; value: ClientLine | null; onChange: (c: ClientLine | null) => void; exclude?: string }) {
  const list = useClients();
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const [wait, setWait] = useState<string | null>(null);
  useEffect(() => {
    const c = wait && list.data?.find((x) => x.id === wait);
    if (c) {
      onChange(c);
      setWait(null);
    }
  }, [list.data, wait]);
  const found = q.trim() ? (list.data ?? []).filter((c) => c.id !== exclude && matches(c, q)).slice(0, 6) : [];
  return (
    <div className="space-y-2">
      <span className="block text-sm font-medium text-neutral-800 dark:text-neutral-200">{label}</span>
      {value ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--brand)]/8 px-4 py-3">
          <span translate="no" className="min-w-0"><span className="block truncate font-medium">{nameOf(value)}</span><span className="block truncate text-sm text-neutral-600 dark:text-neutral-400">{value.emails[0] ?? value.phone ?? ""}</span></span>
          <Button size="sm" variant="ghost" onClick={() => onChange(null)}>Changer</Button>
        </div>
      ) : (
        <>
          <Input aria-label={label} value={q} placeholder="Nom, email ou téléphone…" onChange={(e) => setQ(e.target.value)} />
          {q.trim() && (
            <div className="overflow-hidden rounded-2xl border border-black/10 dark:border-white/10">
              {found.map((c) => (
                <button key={c.id} type="button" onClick={() => { onChange(c); setQ(""); }} className="block w-full border-b border-black/5 px-4 py-2.5 text-left transition last:border-0 hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/5">
                  <span translate="no" className="block font-medium">{nameOf(c)}</span>
                  <span translate="no" className="block text-sm text-neutral-600 dark:text-neutral-400">{[c.emails[0], c.phone].filter(Boolean).join(" · ")}</span>
                </button>
              ))}
              {!found.length && <p className="px-4 py-2.5 text-sm text-neutral-600 dark:text-neutral-400">{list.loading ? "Recherche…" : "Personne à ce nom."}</p>}
            </div>
          )}
          <button type="button" className="min-h-9 text-sm font-medium text-[var(--brand)]" onClick={() => setAdding(true)}>+ Nouveau client</button>
          {adding && <ClientForm onClose={() => setAdding(false)} onSaved={(id) => { setAdding(false); setQ(""); setWait(id); }} />}
        </>
      )}
    </div>
  );
}

const BOOKING: Record<string, [string, "brand" | "success" | "warning" | "danger" | "neutral"]> = { confirmed: ["Confirmée", "brand"], partial: ["Paiement en cours", "warning"], paid: ["Payée", "success"], done: ["Terminée", "neutral"], cancelled: ["Annulée", "danger"] };
const ORDER: Record<string, string> = { paid: "À préparer", preparing: "À préparer", shipped: "Prête ou envoyée", done: "Remise au client", cancelled: "Annulée" };
/** Files and videos only: the customer has them as soon as it is paid. */
const delivered = (o: { status: string; items: { kind?: string }[] }) => o.status !== "cancelled" && (o.items ?? []).length > 0 && o.items.every((i) => i.kind === "digital");

function Part({ title, n, action, children }: { title: string; n?: number; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="space-y-3 rounded-2xl border border-black/10 p-4 dark:border-white/10">
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold">{title}{n ? <span className="ml-2 font-normal text-neutral-500">{n}</span> : null}</p>{action}</div>
      {children}
    </section>
  );
}
/** Long lists stay short until asked. */
function More<T>({ list, empty, row }: { list: T[]; empty: string; row: (x: T) => ReactNode }) {
  const [all, setAll] = useState(false);
  if (!list.length) return <p className="text-sm text-neutral-600 dark:text-neutral-400">{empty}</p>;
  return (
    <div className="space-y-2.5">
      {(all ? list : list.slice(0, 4)).map(row)}
      {list.length > 4 && <button type="button" className="min-h-9 text-sm font-medium text-[var(--brand)]" onClick={() => setAll(!all)}>{all ? "Réduire" : `Voir les ${list.length}`}</button>}
    </div>
  );
}

/** Everything about one person: appointments, orders, gift cards, messages, a private note. */
function ClientSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const { supabase, lang } = useContent();
  const { data, loading, error } = useData<ClientFile | null>("admin:usin_clients:" + id, () => supabase!.rpc("usin_client_file", { p_id: id }) as never);
  const [editing, setEditing] = useState(false);
  const [gift, setGift] = useState<GiftRow | null>(null);
  const [making, setMaking] = useState(false);
  const [merging, setMerging] = useState(false);
  const [other, setOther] = useState<ClientLine | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const c = data?.client;
  const noted = c?.note ?? "";
  const dirty = note !== null && note !== noted;
  useUnsaved(dirty);
  const reload = () => invalidate("admin:usin_clients");
  const leave = async () => {
    if (!dirty || (await confirmAction("Votre note n'est pas enregistrée. Fermer sans enregistrer ?"))) onClose();
  };
  if (!c) return <Dialog open onClose={onClose} title="Fiche client" wide>{loading ? <Skeleton className="h-60" /> : <p className="text-sm">{error ?? "Cette fiche n'existe plus."}</p>}</Dialog>;
  const line: ClientLine = { id: c.id, first_name: c.first_name, last_name: c.last_name, emails: c.emails, phone: c.phone, created_at: c.created_at, last_at: c.created_at, account: Boolean(c.user_id), noted: false, bookings: 0, orders: 0, gifts: 0 };
  const bookings = data.bookings ?? [];
  const due = bookings.filter((b) => ["confirmed", "partial"].includes(b.status)).reduce((t, b) => t + Math.max(0, b.total_cents - b.paid_cents), 0);
  const invite = async () => {
    const mail = c.emails[0];
    if (!(await confirmAction(c.user_id ? `Envoyer à ${mail} un email pour choisir un nouveau mot de passe ?` : `Envoyer à ${mail} un lien pour ouvrir son espace client ?`, false))) return;
    const r = c.user_id ? await supabase!.auth.resetPasswordForEmail(mail, { redirectTo: window.location.origin + "/reset-password" }) : await supabase!.auth.signInWithOtp({ email: mail, options: { shouldCreateUser: true, emailRedirectTo: window.location.origin + "/compte?bienvenue=1" } });
    if (!r.error && !c.user_id) void supabase!.from("usin_clients").update({ invited_at: new Date().toISOString() }).eq("id", c.id).then(() => invalidate("admin:usin_clients"));
    toast(r.error ? "L'email n'a pas pu partir : " + r.error.message : "Email envoyé à " + mail, r.error ? "error" : "success");
  };
  const forget = async () => {
    if (!(await confirmAction(`Supprimer définitivement la fiche de ${nameOf(c)} et ses données (rendez-vous, messages, compte) ? Ce qui a été payé est gardé sans son nom, pour la comptabilité.`))) return;
    const { error: e } = await supabase!.rpc("usin_client_forget", { p_email: null, p_id: c.id });
    if (e) return toast("Suppression impossible : " + e.message, "error");
    toast("Fiche supprimée");
    reload();
    onClose();
  };
  const merge = async () => {
    if (!other || !(await confirmAction(`Réunir la fiche de ${nameOf(other)} avec celle de ${nameOf(c)} ? Tout son historique passe ici.`, false))) return;
    setBusy(true);
    const { error: e } = await supabase!.rpc("usin_client_merge", { p_keep: c.id, p_other: other.id });
    setBusy(false);
    if (e) return toast(e.message, "error");
    toast("Les deux fiches sont réunies");
    setMerging(false);
    setOther(null);
    reload();
  };
  return (
    <Dialog open onClose={() => void leave()} title={nameOf(c)} wide>
      <div className="space-y-3 rounded-2xl bg-[var(--brand)]/8 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div translate="no" className="min-w-0 space-y-0.5 text-sm">
            {c.emails.map((m) => <p key={m} className="break-all">{m}</p>)}
            {c.phone && <p>{c.phone}</p>}
            <p translate="yes" className="text-neutral-600 dark:text-neutral-400">Fiche ouverte depuis le {dayOf(c.created_at, lang)}</p>
          </div>
          <span className="flex flex-wrap gap-1.5"><Badge tone={c.user_id ? "success" : "neutral"}>{c.user_id ? "A un compte" : "Sans compte"}</Badge>{data.news && <Badge tone="brand">Abonné à la newsletter</Badge>}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {c.phone && <ButtonLink to={"tel:" + c.phone.replace(/[^\d+]/g, "")} size="sm" variant="secondary">Appeler</ButtonLink>}
          {c.emails[0] && <ButtonLink to={"mailto:" + c.emails[0]} size="sm" variant="secondary">Écrire</ButtonLink>}
          <Button size="sm" variant="outline" onClick={() => setEditing(true)}>Modifier</Button>
        </div>
      </div>
      {data.bookings && (
        <Part title="Rendez-vous" n={bookings.length} action={due > 0 ? <Badge tone="warning">Reste à payer : {money(due, lang)}</Badge> : undefined}>
          <More list={bookings} empty="Aucun rendez-vous." row={(b) => (
            <div key={b.id} className="flex items-start justify-between gap-3 text-sm">
              <span className="min-w-0"><span className="block font-medium">{b.title ?? "Rendez-vous"}</span><span className="block text-neutral-600 dark:text-neutral-400">{b.starts_at ? new Date(b.starts_at).toLocaleString(lang, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : (b.status === "confirmed" ? "À rappeler · " : "Demande du ") + dayOf(b.created_at, lang)}{b.total_cents ? " · " + money(b.total_cents, lang) : ""}</span>{(b.dates ?? []).map((d, i) => <span key={i} className={"block " + (d.starts_at ? "text-neutral-600 dark:text-neutral-400" : "text-amber-700 dark:text-amber-300")}>{d.label} : {d.starts_at ? new Date(d.starts_at).toLocaleString(lang, { day: "numeric", month: "short", year: "numeric" }) : "date à fixer"}</span>)}</span>
              <Badge tone={BOOKING[b.status]?.[1] ?? "neutral"}>{BOOKING[b.status]?.[0] ?? b.status}</Badge>
            </div>
          )} />
        </Part>
      )}
      {data.waiting && data.waiting.length > 0 && (
        <Part title="Attend une place ou des dates" n={data.waiting.length}>
          <More list={data.waiting} empty="" row={(x) => (
            <div key={x.id} className="text-sm">
              <p className="font-medium">{x.title ?? "Prestation retirée"}{x.starts_at ? " · " + dayOf(x.starts_at, lang) + " (complet)" : " · prochaines dates"}</p>
              <p className="text-neutral-600 dark:text-neutral-400">Demandé le {dayOf(x.created_at, lang)}{x.notified_at ? ` · prévenu(e) le ${dayOf(x.notified_at, lang)}` : " · sera prévenu(e) par email"}</p>
            </div>
          )} />
        </Part>
      )}
      {data.gifts && (
        <Part title="Cartes cadeaux" n={data.gifts.length} action={<Button size="sm" variant="secondary" onClick={() => setMaking(true)}>+ Nouvelle carte</Button>}>
          <More list={data.gifts} empty="Aucune carte." row={(g) => {
            const got = !c.emails.includes(String(g.buyer_email ?? "").toLowerCase()) || g.source === "promo";
            const st = giftState(g);
            return (
              <button key={g.id} type="button" onClick={() => setGift(g)} className="flex w-full items-center justify-between gap-3 rounded-2xl border border-black/10 p-3 text-left text-sm transition hover:border-[var(--brand)] dark:border-white/10">
                <span className="min-w-0"><span className="block font-medium">{g.title}</span><span className="block text-neutral-600 dark:text-neutral-400">{g.source === "promo" ? "Offerte" : got ? "Reçue" : "Achetée"} · {st === "expired" ? "expirée" : g.expires_on ? "jusqu'au " + dayOf(g.expires_on, lang) : ""}</span></span>
                <span className="shrink-0 text-right"><span className="block text-xs text-neutral-600 dark:text-neutral-400">Reste</span><span className="block text-base font-semibold">{money(g.balance_cents, lang)}</span></span>
              </button>
            );
          }} />
        </Part>
      )}
      {data.orders && (
        <Part title="Commandes" n={data.orders.length}>
          <More list={data.orders} empty="Aucune commande." row={(o) => (
            <div key={o.id} className="flex items-start justify-between gap-3 text-sm">
              <span className="min-w-0"><span className="block font-medium">n° {o.number} · {money(o.total_cents, lang)}</span><span className="block text-neutral-600 dark:text-neutral-400">{dayOf(o.created_at, lang)} · {(o.items ?? []).map((i) => `${i.qty} × ${i.title}`).join(", ")}</span></span>
              <Badge tone={o.status === "cancelled" ? "danger" : delivered(o) ? "success" : ["paid", "preparing"].includes(o.status) ? "warning" : "neutral"}>{delivered(o) ? "Payée · déjà livrée" : ORDER[o.status] ?? o.status}</Badge>
            </div>
          )} />
        </Part>
      )}
      {data.messages && data.messages.length > 0 && (
        <Part title="Messages" n={data.messages.length}>
          <More list={data.messages} empty="" row={(m) => <div key={m.id} className="text-sm"><p className="text-neutral-600 dark:text-neutral-400">{dayOf(m.created_at, lang)}{m.handled ? "" : " · à traiter"}</p><p translate="no" className="line-clamp-4 whitespace-pre-line break-words">{m.subject ? m.subject + " : " : ""}{m.message}</p></div>} />
        </Part>
      )}
      <Part title="Note privée">
        <Textarea aria-label="Note privée" value={note ?? noted} maxLength={4000} rows={3} placeholder="Visible seulement par vous." onChange={(e) => setNote(e.target.value)} />
        {dirty && <Button size="sm" loading={busy} onClick={async () => {
          setBusy(true);
          const { error: e } = await supabase!.from("usin_clients").update({ note: note!.trim() || null }).eq("id", c.id);
          setBusy(false);
          if (e) return toast(e.message, "error");
          toast("Note enregistrée");
          setNote(null);
          reload();
        }}>Enregistrer la note</Button>}
      </Part>
      <div className="flex flex-wrap gap-2 border-t border-black/5 pt-4 dark:border-white/10">
        {c.emails[0] && <Button size="sm" variant="ghost" onClick={() => void invite()}>{c.user_id ? "Réinitialiser le mot de passe" : "Inviter à ouvrir son espace"}</Button>}
        <Button size="sm" variant="ghost" onClick={() => setMerging(true)}>C'est la même personne que…</Button>
        <Button size="sm" variant="ghost" className="text-red-600" onClick={() => void forget()}>Supprimer</Button>
      </div>
      {editing && <ClientForm client={c} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); reload(); }} />}
      {gift && <GiftManage row={gift} onClose={() => { setGift(null); reload(); }} />}
      {making && <GiftMaker client={line} onClose={() => { setMaking(false); reload(); }} />}
      <Dialog open={merging} onClose={() => { setMerging(false); setOther(null); }} title="Réunir deux fiches" footer={<Button disabled={!other} loading={busy} onClick={() => void merge()}>Réunir</Button>}>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">Pour une personne qui a utilisé deux adresses email. Son autre fiche rejoint celle-ci.</p>
        <ClientPicker label="Son autre fiche" value={other} onChange={setOther} exclude={c.id} />
      </Dialog>
    </Dialog>
  );
}

/** No account yet and an address to write to. */
const canInvite = (c: ClientLine) => !c.account && c.emails.length > 0;
const INVITE = `Vous pouvez maintenant ouvrir votre espace personnel sur notre site. Il est gratuit et vous y retrouvez :
• vos rendez-vous et vos achats
• le solde de vos cartes cadeaux
• vos coordonnées, pour réserver plus vite

Touchez le bouton ci-dessous : vous recevrez un lien pour ouvrir votre espace.

À bientôt,`;

/** « Inviter mes clients »: one email to the chosen people who have no account yet. Those already invited start unticked. */
function InviteClients({ clients, onClose }: { clients: ClientLine[]; onClose: () => void }) {
  const { supabase, lang } = useContent();
  const [on, setOn] = useState<Set<string>>(() => new Set(clients.filter((c) => !c.invited_at).map((c) => c.id)));
  const [q, setQ] = useState("");
  const [subject, setSubject] = useState("Votre espace personnel est prêt");
  const [text, setText] = useState(`${INVITE}\n${brand.name}`);
  const [step, setStep] = useState<"who" | "mail">("who");
  const [busy, setBusy] = useState(false);
  const list = clients.filter((c) => matches(c, q));
  const all = list.length > 0 && list.every((c) => on.has(c.id));
  const flip = (ids: string[], add: boolean) => setOn((s) => {
    const next = new Set(s);
    for (const id of ids) if (add) next.add(id); else next.delete(id);
    return next;
  });
  const again = clients.filter((c) => on.has(c.id) && c.invited_at).length;
  const n = on.size;
  const people = `${n} personne${n > 1 ? "s" : ""}`;
  const send = async () => {
    if (!(await confirmAction(`Envoyer cette invitation à ${people} ?${again ? ` ${again} l'${again > 1 ? "ont" : "a"} déjà reçue.` : ""}`, false))) return;
    setBusy(true);
    let sent = 0;
    let failed = 0;
    let problem = "";
    const ids = [...on];
    const accessToken = await token(supabase);
    for (let i = 0; i < ids.length && !problem; i += 400) {
      try {
        const r = await post<{ sent: number; failed: number }>("/clients/invite", { accessToken, ids: ids.slice(i, i + 400), subject, message: text });
        sent += r.sent;
        failed += r.failed;
      } catch (e) {
        problem = (e as Error).message;
      }
    }
    setBusy(false);
    invalidate("admin:usin_clients");
    if (problem && !sent) return toast(problem, "error");
    if (failed) toast(`${sent} envoyée${sent > 1 ? "s" : ""}, ${failed} non partie${failed > 1 ? "s" : ""} : réessayez demain, ces personnes restent à inviter.`, "error");
    else toast(sent ? `Invitation envoyée à ${sent} personne${sent > 1 ? "s" : ""}` : "Ces personnes viennent déjà d'être invitées.");
    onClose();
  };
  return (
    <Dialog open onClose={onClose} wide title="Inviter mes clients" footer={step === "who"
      ? <><Button variant="ghost" onClick={onClose}>Annuler</Button><Button disabled={!n} onClick={() => setStep("mail")}>Continuer ({n})</Button></>
      : <><Button variant="ghost" onClick={() => setStep("who")}>Retour</Button><Button loading={busy} disabled={!subject.trim() || !text.trim()} onClick={() => void send()}>Envoyer à {people}</Button></>}>
      {step === "who" ? (
        <>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">Ces clients ont un email mais pas encore de compte. Ils reçoivent un message pour ouvrir leur espace ; cela ne les inscrit pas à la newsletter.</p>
          {clients.length > 8 && <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nom, email ou téléphone…" />}
          <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
            <input type="checkbox" className="size-5 accent-[var(--brand)]" checked={all} onChange={() => flip(list.map((c) => c.id), !all)} /> Tout cocher
          </label>
          <div className="divide-y divide-black/5 rounded-2xl border border-black/10 dark:divide-white/10 dark:border-white/10">
            {list.map((c) => (
              <label key={c.id} className="flex min-h-14 cursor-pointer items-center gap-3 px-3 py-2">
                <input type="checkbox" className="size-5 shrink-0 accent-[var(--brand)]" checked={on.has(c.id)} onChange={() => flip([c.id], !on.has(c.id))} />
                <span className="min-w-0 flex-1 text-sm">
                  <span translate="no" className="block truncate font-medium text-neutral-900 dark:text-neutral-100">{nameOf(c)}</span>
                  <span translate="no" className="block truncate text-neutral-600 dark:text-neutral-400">{c.emails[0]}</span>
                  {c.invited_at && <span className="block text-amber-700 dark:text-amber-300">Déjà invité(e) le {dayOf(c.invited_at, lang)}</span>}
                </span>
              </label>
            ))}
            {!list.length && <p className="p-4 text-sm">Personne à ce nom.</p>}
          </div>
        </>
      ) : (
        <>
          <Field label="Objet"><Input value={subject} maxLength={150} onChange={(e) => setSubject(e.target.value)} /></Field>
          <Field label="Message" hint="« Bonjour » et le prénom s'ajoutent tout seuls au début."><Textarea rows={9} maxLength={4000} value={text} onChange={(e) => setText(e.target.value)} /></Field>
          <div>
            <p className="mb-1.5 text-sm font-medium text-neutral-900 dark:text-neutral-100">Ce que vos clients reçoivent</p>
            <div className="overflow-hidden rounded-2xl border border-black/10 bg-white text-sm text-neutral-900 dark:border-white/10">
              <p translate="no" className="bg-[var(--brand)] px-4 py-3 font-semibold text-white">{brand.name}</p>
              <div className="space-y-3 p-4">
                <p className="text-lg font-bold">{subject}</p>
                <p className="whitespace-pre-line break-words">{`Bonjour ${clients.find((c) => on.has(c.id) && c.first_name)?.first_name ?? ""}`.trim()},{"\n\n"}{text}</p>
                <span className="inline-block rounded-xl bg-[var(--brand)] px-5 py-2.5 font-semibold text-white">Ouvrir mon espace</span>
              </div>
            </div>
          </div>
        </>
      )}
    </Dialog>
  );
}

/** The clients: everyone who booked, bought, wrote or signed up, with or without an account. */
export function ClientsAdmin() {
  const { lang } = useContent();
  const { data, loading, error } = useClients();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [max, setMax] = useState(50);
  const list = useMemo(() => (data ?? []).filter((c) => matches(c, q)), [data, q]);
  const exportCsv = () => {
    const esc = (v: unknown) => '"' + String(v ?? "").replace(/"/g, '""').replace(/^([=+\-@])/, "'$1") + '"';
    const csv = ["Prénom;Nom;Email;Téléphone;Compte;Newsletter;Rendez-vous;Commandes;Cartes achetées;Dernière activité", ...(data ?? []).map((c) => [c.first_name, c.last_name, c.emails.join(", "), c.phone, c.account ? "Oui" : "Non", c.news ? "Oui" : "Non", c.bookings, c.orders, c.gifts, c.last_at.slice(0, 10)].map(esc).join(";"))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = "clients.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const some = (n: number, one: string, many: string) => (n ? `${n} ${n > 1 ? many : one}` : "");
  return (
    <div>
      <SectionTitle title={`Clients${data ? ` (${data.length})` : ""}`} hint="Une fiche s'ouvre toute seule dès que quelqu'un réserve, achète, vous écrit ou demande à être prévenu, avec ou sans compte.">
        <Button onClick={() => setAdding(true)}>+ Nouveau client</Button>
        {(data ?? []).some(canInvite) && <Button variant="outline" onClick={() => setInviting(true)}>Inviter mes clients</Button>}
        <Button variant="outline" disabled={!data?.length} onClick={exportCsv}>Exporter</Button>
      </SectionTitle>
      {(data?.length ?? 0) > 5 && <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nom, email ou téléphone…" className="mb-4" />}
      {error ? <p className="rounded-2xl bg-amber-500/10 p-4 text-sm">Les fiches clients arrivent avec la prochaine publication du site.</p> : loading && !data ? <Skeleton className="h-60" /> : !list.length ? <EmptyState title={q ? "Personne à ce nom" : "Aucun client pour le moment"} text={q ? undefined : "La première réservation, le premier achat ou message ouvrira une fiche ici."} /> : (
        <div className="grid gap-2.5">
          {list.slice(0, max).map((c) => (
            <Card key={c.id} className="flex items-center gap-3 p-3 sm:p-4" onClick={() => setOpen(c.id)}>
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--brand)]/12 font-semibold text-[var(--brand)] dark:text-white">{nameOf(c).slice(0, 1).toUpperCase()}</span>
              <span className="min-w-0 flex-1">
                <span translate="no" className="block truncate font-medium text-neutral-900 dark:text-neutral-100">{nameOf(c)}</span>
                <span translate="no" className="block truncate text-sm text-neutral-600 dark:text-neutral-400">{[c.first_name || c.last_name ? c.emails[0] : "", c.phone].filter(Boolean).join(" · ") || "Sans nom"}</span>
                <span className="block text-sm text-neutral-600 dark:text-neutral-400">{[some(c.bookings, "rendez-vous", "rendez-vous"), some(c.orders, "commande", "commandes"), some(c.gifts, "carte cadeau", "cartes cadeaux"), c.waiting ? "En attente de dates" : "", some(c.messages ?? 0, "message", "messages")].filter(Boolean).join(" · ") || (c.account ? "A créé un compte" : "Ajouté à la main")}</span>
              </span>
              <span className={cn("hidden shrink-0 text-right text-sm text-neutral-500 sm:block")}>{c.account && <Badge tone="success">Compte</Badge>} {c.news && <Badge tone="brand">Newsletter</Badge>}<span className="mt-1 block">{dayOf(c.last_at, lang)}</span></span>
            </Card>
          ))}
          {list.length > max && <Button variant="outline" onClick={() => setMax(max + 100)}>Afficher plus ({list.length - max})</Button>}
        </div>
      )}
      {inviting && <InviteClients clients={(data ?? []).filter(canInvite)} onClose={() => setInviting(false)} />}
      {adding && <ClientForm onClose={() => setAdding(false)} onSaved={(id) => { setAdding(false); setOpen(id); }} />}
      {open && <ClientSheet key={open} id={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
