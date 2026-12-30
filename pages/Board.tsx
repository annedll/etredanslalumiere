import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Phone } from "lucide-react";
import { VisitsBoard } from "../lib/admin";
import { useBadge } from "../lib/ui";
import { supabase } from "../lib/supabase";
import { money, fmtDate, withTimeout } from "../lib/data";
import { ButtonLink, Card, Skeleton } from "../components/ui";
import { phoneHref } from "../components/Layout";
import { pageName } from "./Admin";

const q = async (p: any) => { try { const r: any = await withTimeout(p); return r?.data || []; } catch { return []; } };
const title = "font-semibold text-neutral-900 dark:text-neutral-100";
const muted = "text-sm text-neutral-600 dark:text-neutral-400";
const time = (iso: string) => fmtDate(iso, "fr", { hour: "2-digit", minute: "2-digit" });

/** Une ligne « à faire » : ce qui attend, et le bon endroit en un geste. */
function Todo({ to, n, one, many }: { to: string; n: number; one: string; many: string }) {
  if (!n) return null;
  return (
    <Link to={to} className="-mx-2 flex min-h-12 items-center gap-3 rounded-2xl px-2 transition hover:bg-black/5 dark:hover:bg-white/5">
      <span className="grid h-8 min-w-8 place-items-center rounded-full bg-[var(--brand)]/10 px-2 text-sm font-semibold text-[var(--brand)] dark:text-white">{n}</span>
      <span className="min-w-0 flex-1 text-neutral-900 dark:text-neutral-100">{n > 1 ? many : one}</span>
      <ChevronRight className="h-5 w-5 shrink-0 text-neutral-400" />
    </Link>
  );
}

/** Le tableau de bord : la journée, ce qui attend, les chiffres, les visites. */
export function Board() {
  const [d, setD] = useState<any>(null);
  const mails = useBadge("mail");
  const messages = useBadge("messages");
  const orders = useBadge("clients");
  useEffect(() => {
    const now = new Date();
    const month = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    Promise.all([
      q(supabase.from("usin_bookings").select("*, service:usin_services(title, kind), slot:usin_slots(starts_at)").in("status", ["confirmed", "partial", "paid"]).order("created_at", { ascending: false }).limit(300)),
      q(supabase.from("stripe_payments").select("amount,created_at")),
      q(supabase.from("usin_slots").select("*, offering:usin_services(title, kind)").not("service_id", "is", null).gte("starts_at", now.toISOString()).neq("status", "cancelled").order("starts_at").limit(20)),
      q(supabase.rpc("usin_open_slots", { p_from: now.toISOString(), p_to: new Date(Date.now() + 400 * 864e5).toISOString(), p_service: null })),
      q(supabase.from("feedback").select("*").order("created_at", { ascending: false }).limit(5)),
      q(supabase.from("usin_services").select("slug,title")),
      q(supabase.from("posts").select("slug,title")),
      q(supabase.from("usin_products").select("slug,title")),
    ]).then(([bk, pay, slots, open, fb, sv, po, pr]) => {
      const midnight = new Date(now.toDateString());
      const apt = bk.filter((b: any) => b.slot?.starts_at && b.service?.kind !== "session" && new Date(b.slot.starts_at) >= midnight).sort((a: any, b: any) => a.slot.starts_at.localeCompare(b.slot.starts_at));
      const isToday = (b: any) => new Date(b.slot.starts_at).toDateString() === now.toDateString();
      const left = new Map(open.map((o: any) => [o.id, Number(o.places_left)]));
      const names: Record<string, string> = {};
      [...sv, ...po, ...pr].forEach((x: any) => x?.slug && (names[x.slug] = x.title));
      setD({
        today: apt.filter(isToday),
        next: apt.filter((b: any) => !isToday(b)).slice(0, 5),
        callbacks: bk.filter((b: any) => b.kind === "callback" && b.status === "confirmed"),
        sessions: slots.filter((x: any) => x.offering?.kind === "session").slice(0, 6).map((x: any) => ({ ...x, taken: Math.max(0, x.capacity - Number(left.get(x.id) ?? x.capacity)) })),
        regs: bk.filter((b: any) => b.service?.kind === "session").slice(0, 6),
        regsMonth: bk.filter((b: any) => b.service?.kind === "session" && b.created_at >= month).length,
        month: pay.filter((x: any) => x.created_at >= month).reduce((s: number, x: any) => s + (x.amount || 0), 0),
        total: pay.reduce((s: number, x: any) => s + (x.amount || 0), 0),
        fb, names,
      });
    });
  }, []);
  if (!d) return <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}</div>;
  const kpi: [string, string, string][] = [
    ["Rendez-vous aujourd'hui", String(d.today.length), "/gestion?p=agenda"],
    ["Commandes à préparer", String(orders), "/gestion?p=clients&s=orders"],
    ["Ventes du mois", money(d.month), "/gestion?p=clients&s=orders"],
    ["Ventes depuis le début", money(d.total), "/gestion?p=clients&s=orders"],
  ];
  const waiting = mails + messages + orders + d.callbacks.length;
  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3 p-5">
          <h2 className={title}>Aujourd'hui</h2>
          {d.today.length ? d.today.map((a: any) => (
            <div key={a.id} className="flex items-center gap-4">
              <span className="w-12 shrink-0 font-semibold text-neutral-900 dark:text-neutral-100">{time(a.slot.starts_at)}</span>
              <span className="min-w-0 flex-1"><span className="block truncate text-neutral-900 dark:text-neutral-100">{a.first_name} {a.last_name}</span><span className={"block truncate " + muted}>{a.service?.title}</span></span>
              {a.phone && <ButtonLink to={phoneHref(a.phone)} size="sm" variant="secondary"><Phone className="h-4 w-4" />Appeler</ButtonLink>}
            </div>
          )) : <p className={muted}>Aucun rendez-vous aujourd'hui.</p>}
          {d.next.length > 0 && (
            <div className="space-y-1.5 border-t border-black/5 pt-3 dark:border-white/10">
              <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">Ensuite</p>
              {d.next.map((a: any) => <p key={a.id} className={muted}>{fmtDate(a.slot.starts_at)} · {a.first_name} {a.last_name}{a.service?.title ? " · " + a.service.title : ""}</p>)}
            </div>
          )}
        </Card>
        <Card className="space-y-2 p-5">
          <h2 className={title}>À faire</h2>
          <Todo to="/gestion?p=messages" n={mails} one="mail à lire" many="mails à lire" />
          <Todo to="/gestion?p=messages" n={messages} one="message du site à traiter" many="messages du site à traiter" />
          <Todo to="/gestion?p=clients&s=orders" n={orders} one="commande à préparer" many="commandes à préparer" />
          <Todo to="/gestion?p=agenda&s=reservations" n={d.callbacks.length} one="personne à rappeler" many="personnes à rappeler" />
          {d.callbacks.slice(0, 5).map((a: any) => (
            <div key={a.id} className="flex items-center justify-between gap-2 pl-11">
              <span className={"min-w-0 truncate " + muted}>{a.first_name} {a.last_name}{a.service?.title ? " · " + a.service.title : ""}</span>
              {a.phone && <a href={phoneHref(a.phone)} className="shrink-0 text-sm font-medium text-[var(--brand)]">{a.phone}</a>}
            </div>
          ))}
          {!waiting && <p className={muted}>Tout est à jour, rien ne vous attend.</p>}
        </Card>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {kpi.map(([l, v, to]) => (
          <Link key={l} to={to} className="block transition-transform active:scale-95">
            <Card className="h-full p-4 transition-shadow hover:shadow-lg sm:p-5"><p className={muted}>{l}</p><p className="mt-1 text-2xl font-bold text-neutral-900 dark:text-neutral-100">{v}</p></Card>
          </Link>
        ))}
      </div>
      <VisitsBoard names={(p) => pageName(p, d.names)} />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="space-y-3 p-5">
          <h2 className={title}>Prochains ateliers et formations</h2>
          {d.sessions.length ? d.sessions.map((s: any) => (
            <div key={s.id} className="space-y-1">
              <p className="text-sm text-neutral-800 dark:text-neutral-200">{s.offering?.title} · {fmtDate(s.starts_at, "fr", { day: "numeric", month: "short" })} · {s.taken}/{s.capacity} places prises</p>
              <div className="h-2 rounded-full bg-neutral-200 dark:bg-neutral-800"><div className="h-2 rounded-full bg-[var(--brand)]" style={{ width: Math.round((100 * s.taken) / Math.max(1, s.capacity)) + "%" }} /></div>
            </div>
          )) : <p className={muted}>Aucune date programmée.</p>}
        </Card>
        <Card className="space-y-2 p-5">
          <h2 className={title}>Inscriptions récentes{d.regsMonth ? ` (${d.regsMonth} ce mois-ci)` : ""}</h2>
          {d.regs.length ? d.regs.map((r: any) => <p key={r.id} className={muted}>{r.first_name} {r.last_name} · {r.service?.title} · {money(r.total_cents)}</p>) : <p className={muted}>Aucune inscription.</p>}
        </Card>
        <Card className="space-y-2 p-5">
          <h2 className={title}>Remarques sur le site</h2>
          {d.fb.length ? d.fb.map((f: any) => <p key={f.id} className={muted}><span className="font-semibold text-[var(--brand)]">{f.note}/5</span> {f.message}</p>) : <p className={muted}>Aucune remarque.</p>}
        </Card>
      </div>
    </div>
  );
}
