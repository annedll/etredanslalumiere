import React, { useEffect, useState } from "react";
import { CalendarPlus, Clock, Star, Trash2, Lock, Unlock, Copy, XCircle } from "lucide-react";
import { AgendaCalendar, type CalendarEvent } from "../lib/admin";
import { notify } from "../lib/notify";
import { releaseWaitlist } from "../lib/engage";
import { supabase } from "../lib/supabase";
import { useApp, money, addressLine } from "../lib/data";
import { Button, Dialog, Field, Input, Select, Switch, toast } from "./ui";

// Anne's planning in one calendar: free / booked / blocked slots, sessions, closed and special days.
// A tap on a day shows its detail and what can be done there; a tap on an item gives its actions.

const MODES: [string, string][] = [["cabinet", "Sur place"], ["distance", "À distance"], ["visio", "Visio"]];
const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const at = (day: Date, hm: string) => new Date(`${ymd(day)}T${hm}:00`).toISOString();
const hm = (iso: string) => new Date(iso).toLocaleTimeString("fr", { hour: "2-digit", minute: "2-digit" });

type Ctx = { offers: any[]; prices: any[]; places: [string, string][] };

function useCtx(): Ctx {
  const app = useApp();
  const [c, setC] = useState<Ctx>({ offers: [], prices: [], places: [] });
  useEffect(() => {
    Promise.all([
      supabase.from("offerings").select("id,title,kind").order("sort_order"),
      supabase.from("offering_prices").select("id,offering_id,label,amount_cents,sort_order").order("sort_order"),
      supabase.from("places").select("*").eq("is_active", true).order("sort_order"),
    ]).then(([o, p, pl]) => {
      const home = addressLine(app.settings, app.get);
      setC({
        offers: o.data || [],
        prices: p.data || [],
        places: [[home, `Cabinet – ${home}`], ...((pl.data || []) as any[]).map((x): [string, string] => [x.address ? `${x.name}, ${x.address}` : x.name, x.address ? `${x.name} – ${x.address}` : x.name])],
      });
    });
  }, []);
  return c;
}

/** New session on a day: offer, then only that offer's prices (picked automatically when there is one). */
function SessionDialog({ day, ctx, onClose, onDone }: { day: Date; ctx: Ctx; onClose: () => void; onDone: () => void }) {
  const [f, setF] = useState({ offering_id: "", price_id: "", start: "09:00", end: "17:00", location: ctx.places[0]?.[0] || "", is_online: false, capacity: "10" });
  const [busy, setBusy] = useState(false);
  const prices = ctx.prices.filter((p) => p.offering_id === f.offering_id);
  const pickOffer = (id: string) => {
    const list = ctx.prices.filter((p) => p.offering_id === id);
    setF({ ...f, offering_id: id, price_id: list.length === 1 ? list[0].id : "" });
  };
  const save = async () => {
    if (!f.offering_id) return toast("Choisissez l'offre.", "error");
    if (f.end <= f.start) return toast("L'heure de fin doit être après le début.", "error");
    setBusy(true);
    const { error } = await supabase.from("sessions").insert({ offering_id: f.offering_id, price_id: f.price_id || null, starts_at: at(day, f.start), ends_at: at(day, f.end), location: f.is_online ? null : f.location, is_online: f.is_online, capacity: Math.max(1, Number(f.capacity) || 1), seats_taken: 0, status: "open" });
    setBusy(false);
    if (error) return toast("Création impossible, réessayez.", "error");
    toast("Session ajoutée à l'agenda.");
    const offer = ctx.offers.find((o) => o.id === f.offering_id);
    releaseWaitlist(f.offering_id, { service: offer?.title, date: at(day, f.start), url: "/agenda" }, supabase);
    onDone();
  };
  return (
    <Dialog open onClose={onClose} title={"Nouvelle session · " + day.toLocaleDateString("fr", { weekday: "long", day: "numeric", month: "long" })} footer={<><Button variant="ghost" onClick={onClose}>Annuler</Button><Button loading={busy} onClick={save}>Ajouter</Button></>}>
      <Field label="Offre"><Select value={f.offering_id} onChange={(e) => pickOffer(e.target.value)}><option value="">Choisir…</option>{ctx.offers.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}</Select></Field>
      {f.offering_id && (prices.length ? (
        <Field label="Tarif" hint={prices.length > 1 ? "Laissez « Au choix » pour que la personne choisisse son tarif en s'inscrivant." : undefined}>
          <Select value={f.price_id} onChange={(e) => setF({ ...f, price_id: e.target.value })}>
            {prices.length > 1 && <option value="">Au choix de la personne</option>}
            {prices.map((p) => <option key={p.id} value={p.id}>{p.label} · {money(p.amount_cents)}</option>)}
          </Select>
        </Field>
      ) : <p className="text-sm text-amber-700">Cette offre n'a pas encore de tarif : ajoutez-en un dans « Offres & tarifs ».</p>)}
      <div className="grid grid-cols-2 gap-3 [&>*]:min-w-0">
        <Field label="Début"><Input type="time" value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} /></Field>
        <Field label="Fin"><Input type="time" value={f.end} onChange={(e) => setF({ ...f, end: e.target.value })} /></Field>
      </div>
      <Switch label="En ligne (visio)" checked={f.is_online} onChange={(v) => setF({ ...f, is_online: v })} />
      {!f.is_online && <Field label="Lieu"><Select value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })}>{ctx.places.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></Field>}
      <Field label="Nombre de places"><Input inputMode="numeric" value={f.capacity} onChange={(e) => setF({ ...f, capacity: e.target.value })} /></Field>
    </Dialog>
  );
}

/** Free slots for appointments on a day: from … to …, one every N minutes. */
function SlotsDialog({ day, ctx, onClose, onDone }: { day: Date; ctx: Ctx; onClose: () => void; onDone: () => void }) {
  const [f, setF] = useState({ from: "09:00", to: "17:00", minutes: "60", pause: "0", mode: "cabinet", location: "" });
  const [busy, setBusy] = useState(false);
  const make = () => {
    const out: { starts_at: string; ends_at: string }[] = [];
    const len = Math.max(15, Number(f.minutes) || 60), gap = Math.max(0, Number(f.pause) || 0);
    let t = new Date(at(day, f.from)).getTime();
    const end = new Date(at(day, f.to)).getTime();
    while (t + len * 60e3 <= end && out.length < 30) { out.push({ starts_at: new Date(t).toISOString(), ends_at: new Date(t + len * 60e3).toISOString() }); t += (len + gap) * 60e3; }
    return out;
  };
  const list = make();
  const save = async () => {
    if (!list.length) return toast("Aucun créneau : vérifiez les heures.", "error");
    setBusy(true);
    const { error } = await supabase.from("availability_slots").insert(list.map((s) => ({ ...s, mode: f.mode, is_booked: false, location: f.location || null })));
    setBusy(false);
    if (error) return toast("Création impossible, réessayez.", "error");
    toast(`${list.length} créneau(x) ajouté(s).`);
    onDone();
  };
  return (
    <Dialog open onClose={onClose} title={"Créneaux · " + day.toLocaleDateString("fr", { weekday: "long", day: "numeric", month: "long" })} footer={<><Button variant="ghost" onClick={onClose}>Annuler</Button><Button loading={busy} onClick={save}>Ajouter {list.length} créneau{list.length > 1 ? "x" : ""}</Button></>}>
      <div className="grid grid-cols-2 gap-3 [&>*]:min-w-0">
        <Field label="De"><Input type="time" value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} /></Field>
        <Field label="À"><Input type="time" value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} /></Field>
        <Field label="Durée d'un rendez-vous"><Select value={f.minutes} onChange={(e) => setF({ ...f, minutes: e.target.value })}>{["30", "45", "60", "75", "90", "120"].map((m) => <option key={m} value={m}>{Number(m) >= 60 ? `${Math.floor(Number(m) / 60)} h${Number(m) % 60 ? " " + (Number(m) % 60) : ""}` : m + " min"}</option>)}</Select></Field>
        <Field label="Pause entre deux"><Select value={f.pause} onChange={(e) => setF({ ...f, pause: e.target.value })}>{["0", "10", "15", "30"].map((m) => <option key={m} value={m}>{m === "0" ? "Aucune" : m + " min"}</option>)}</Select></Field>
        <Field label="Mode"><Select value={f.mode} onChange={(e) => setF({ ...f, mode: e.target.value })}>{MODES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></Field>
        <Field label="Lieu"><Select value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })}><option value="">Cabinet</option>{ctx.places.slice(1).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></Field>
      </div>
      <p className="text-sm text-neutral-600 dark:text-neutral-400">{list.length ? "Créneaux : " + list.map((s) => hm(s.starts_at)).join(" · ") : "Aucun créneau avec ces heures."}</p>
    </Dialog>
  );
}

function SpecialDialog({ day, current, onClose, onDone }: { day: Date; current: any; onClose: () => void; onDone: () => void }) {
  const [f, setF] = useState({ label: current?.label || "", closed: current ? Boolean(current.closed) : true });
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    const { error } = await supabase.from("special_days").upsert({ day: ymd(day), label: f.label.trim() || (f.closed ? "Fermé" : "Événement"), closed: f.closed }, { onConflict: "day" });
    setBusy(false);
    if (error) return toast("Enregistrement impossible, réessayez.", "error");
    toast(f.closed ? "Jour fermé : aucun créneau n'est proposé aux clients ce jour-là." : "Événement enregistré.");
    onDone();
  };
  const remove = async () => { await supabase.from("special_days").delete().eq("day", ymd(day)); toast("Jour remis à la normale."); onDone(); };
  return (
    <Dialog open onClose={onClose} title={"Fermeture ou événement · " + day.toLocaleDateString("fr", { weekday: "long", day: "numeric", month: "long" })} footer={<>{current && <Button variant="ghost" onClick={remove}>Retirer</Button>}<Button variant="ghost" onClick={onClose}>Annuler</Button><Button loading={busy} onClick={save}>Enregistrer</Button></>}>
      <Field label="Libellé (ex. Congé, Salon bien-être, Stage à l'extérieur)"><Input value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })} /></Field>
      <Switch label="Fermé : aucun créneau proposé aux clients ce jour-là" checked={f.closed} onChange={(v) => setF({ ...f, closed: v })} />
    </Dialog>
  );
}

/** Actions on one item of the calendar. */
function ItemDialog({ item, onClose, onDone }: { item: { kind: string; row: any }; onClose: () => void; onDone: () => void }) {
  const { kind, row } = item;
  const slot = async (patch: any) => { await supabase.from("availability_slots").update(patch).eq("id", row.id); onDone(); };
  const delSlot = async () => { if (!confirm("Supprimer ce créneau ?")) return; await supabase.from("availability_slots").delete().eq("id", row.id); onDone(); };
  const dup = async () => {
    const add = (s: string) => new Date(+new Date(s) + 7 * 864e5).toISOString();
    const { error } = await supabase.from("sessions").insert({ offering_id: row.offering_id, price_id: row.price_id, starts_at: add(row.starts_at), ends_at: add(row.ends_at), location: row.location, is_online: row.is_online, capacity: row.capacity, co_host: row.co_host, seats_taken: 0, status: "open" });
    toast(error ? "Duplication impossible, réessayez." : "Session dupliquée une semaine plus tard.", error ? "error" : undefined);
    onDone();
  };
  const cancel = async () => {
    if (!confirm("Annuler cette session et prévenir les inscrits ?")) return;
    await supabase.from("sessions").update({ status: "cancelled" }).eq("id", row.id);
    const { data } = await supabase.from("registrations").select("id, profile:profiles(first_name,last_name,email)").eq("session_id", row.id).in("status", ["paid", "partial", "pending"]);
    (data || []).forEach((x: any) => notify("booking.cancelled", { name: `${x.profile?.first_name || ""} ${x.profile?.last_name || ""}`, email: x.profile?.email, service: row.offering?.title, date: row.starts_at, reference: x.id, url: "/compte" }, supabase));
    onDone();
  };
  const title = kind === "session" ? row.offering?.title || "Session" : kind === "booked" ? "Rendez-vous" : "Créneau";
  return (
    <Dialog open onClose={onClose} title={`${title} · ${hm(row.starts_at)}`}>
      {kind === "session" && <>
        <p className="text-sm text-neutral-700 dark:text-neutral-300">{row.seats_taken}/{row.capacity} inscrit(s){row.price ? ` · ${row.price.label} ${money(row.price.amount_cents)}` : " · tarif au choix"}{row.is_online ? " · en ligne" : row.location ? ` · ${row.location}` : ""}</p>
        <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={dup}><Copy className="h-4 w-4" />Dupliquer +7 jours</Button>{row.status !== "cancelled" && <Button variant="ghost" onClick={cancel}><XCircle className="h-4 w-4" />Annuler la session</Button>}</div>
        <p className="text-xs text-neutral-500">Pour modifier les détails : Réglages du site → Agenda / Sessions.</p>
      </>}
      {kind === "booked" && <>
        <p className="text-sm text-neutral-700 dark:text-neutral-300">{row.apt?.first_name} {row.apt?.last_name} · {row.apt?.offering?.title}</p>
        {row.apt?.phone && <p className="text-sm"><a className="text-[var(--brand)] underline" href={"tel:" + row.apt.phone}>{row.apt.phone}</a> · <a className="text-[var(--brand)] underline" href={"mailto:" + row.apt.email}>{row.apt.email}</a></p>}
        <p className="text-xs text-neutral-500">Réservé par un client : on ne peut pas le modifier ici. Pour l'annuler, passez par Gestion → Agenda (rendez-vous).</p>
      </>}
      {kind === "free" && <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => slot({ is_booked: true })}><Lock className="h-4 w-4" />Bloquer</Button><Button variant="ghost" onClick={delSlot}><Trash2 className="h-4 w-4" />Supprimer</Button></div>}
      {kind === "blocked" && <div className="flex flex-wrap gap-2"><Button onClick={() => slot({ is_booked: false })}><Unlock className="h-4 w-4" />Débloquer</Button><Button variant="ghost" onClick={delSlot}><Trash2 className="h-4 w-4" />Supprimer</Button></div>}
    </Dialog>
  );
}

export function AgendaBoard() {
  const ctx = useCtx();
  const [key, setKey] = useState(0);
  const [dialog, setDialog] = useState<null | { type: "session" | "slots" | "special"; day: Date; current?: any }>(null);
  const [item, setItem] = useState<null | { kind: string; row: any }>(null);
  const [specials, setSpecials] = useState<Record<string, any>>({});
  const done = () => { setDialog(null); setItem(null); setKey((k) => k + 1); };

  const load = async (from: Date, to: Date): Promise<CalendarEvent[]> => {
    const f = from.toISOString(), t = to.toISOString();
    const [ses, slots, days] = await Promise.all([
      supabase.from("sessions").select("*, offering:offerings(title), price:offering_prices(label,amount_cents)").gte("starts_at", f).lt("starts_at", t),
      supabase.from("availability_slots").select("*").gte("starts_at", f).lt("starts_at", t),
      supabase.from("special_days").select("*").gte("day", ymd(from)).lt("day", ymd(to)),
    ]);
    const ids = (slots.data || []).filter((s: any) => s.is_booked).map((s: any) => s.id);
    const apts = ids.length ? (await supabase.from("appointments").select("slot_id, first_name, last_name, phone, email, status, offering:offerings(title)").in("slot_id", ids).neq("status", "cancelled")).data || [] : [];
    const aptBySlot = new Map(apts.map((a: any) => [a.slot_id, a]));
    setSpecials(Object.fromEntries((days.data || []).map((d: any) => [d.day, d])));
    const ev: CalendarEvent[] = [];
    for (const d of days.data || []) ev.push({ id: "d" + d.id, start: d.day, title: d.label || (d.closed ? "Fermé" : "Événement"), tone: d.closed ? "closed" : "special", allDay: true, detail: d.closed ? "Aucun créneau proposé aux clients" : undefined });
    for (const s of ses.data || []) ev.push({ id: "s" + s.id, start: s.starts_at, end: s.ends_at, title: s.offering?.title || "Session", detail: `${s.seats_taken}/${s.capacity} inscrit(s)${s.is_online ? " · en ligne" : s.location ? " · " + s.location : ""}`, tone: s.status === "cancelled" ? "cancelled" : "session", onClick: () => setItem({ kind: "session", row: s }) });
    for (const s of slots.data || []) {
      const a = aptBySlot.get(s.id);
      const kind = !s.is_booked ? "free" : a ? "booked" : "blocked";
      ev.push({ id: "c" + s.id, start: s.starts_at, end: s.ends_at, title: a ? `${a.first_name} ${a.last_name}` : kind === "free" ? "Créneau libre" : "Créneau bloqué", detail: a ? `${a.offering?.title || ""}${a.phone ? " · " + a.phone : ""}` : MODES.find(([v]) => v === s.mode)?.[1], tone: kind as CalendarEvent["tone"], onClick: () => setItem({ kind, row: { ...s, apt: a } }) });
    }
    return ev;
  };

  return (
    <div className="space-y-3">
      <AgendaCalendar
        load={load}
        reloadKey={key}
        renderDay={(day) => {
          const sp = specials[ymd(day)];
          const past = ymd(day) < ymd(new Date());
          return (
            <div className="grid grid-cols-1 gap-2 border-t border-black/5 pt-3 dark:border-white/10">
              {!past && <Button variant="outline" onClick={() => setDialog({ type: "session", day })}><CalendarPlus className="h-4 w-4" />Nouvelle session ce jour</Button>}
              {!past && <Button variant="outline" onClick={() => setDialog({ type: "slots", day })}><Clock className="h-4 w-4" />Ajouter des créneaux de rendez-vous</Button>}
              <Button variant="ghost" onClick={() => setDialog({ type: "special", day, current: sp })}><Star className="h-4 w-4" />{sp ? "Modifier la fermeture / l'événement" : "Ajouter une fermeture ou un événement"}</Button>
            </div>
          );
        }}
      />
      {dialog?.type === "session" && <SessionDialog day={dialog.day} ctx={ctx} onClose={() => setDialog(null)} onDone={done} />}
      {dialog?.type === "slots" && <SlotsDialog day={dialog.day} ctx={ctx} onClose={() => setDialog(null)} onDone={done} />}
      {dialog?.type === "special" && <SpecialDialog day={dialog.day} current={dialog.current} onClose={() => setDialog(null)} onDone={done} />}
      {item && <ItemDialog item={item} onClose={() => setItem(null)} onDone={done} />}
    </div>
  );
}
