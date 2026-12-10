import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { LogOut, Download, CalendarDays, Ticket, BookOpen } from "lucide-react";
import { z } from "zod";
import { useSeo } from "../lib/seo";
import { useI18n } from "../lib/i18n";
import { notify } from "../lib/notify";
import { AddToCalendar } from "../lib/engage";
import { supabase, isConfigured } from "../lib/supabase";
import { useApp, money, fmtDate } from "../lib/data";
import { AccountPrivacy } from "../lib/auth";
import { startCheckout } from "../lib/payments";
import { GiftCodeField } from "../lib/gift";
import { PaidBar, Schedule, nextDue, isLate, iw, fmtDay } from "../components/Installments";
import { Button, Card, Container, EmptyState, Field, Input, Tabs, Badge, Skeleton, H1, toast } from "../components/ui";

const profileSchema = z.object({ first_name: z.string().trim().max(80), last_name: z.string().trim().max(80), phone: z.string().trim().max(30).regex(/^[\d+().\s-]*$/) });

function ProfileForm({ uid, t }: { uid: string; t: any }) {
  const [p, setP] = useState({ first_name: "", last_name: "", phone: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => { if (!isConfigured) return; supabase.from("profiles").select("first_name,last_name,phone").eq("id", uid).maybeSingle().then(({ data }) => data && setP({ first_name: data.first_name || "", last_name: data.last_name || "", phone: data.phone || "" })); }, [uid]);
  const save = async () => {
    setErr(""); const r = profileSchema.safeParse(p); if (!r.success) { setErr(t("val.required")); return; }
    setBusy(true);
    const { error } = isConfigured ? await supabase.from("profiles").update(r.data).eq("id", uid) : { error: null } as any;
    setBusy(false);
    if (error) toast(t("acc.saveErr"), "error"); else toast(t("acc.saved"));
  };
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label={t("book.firstName")}><Input autoComplete="given-name" value={p.first_name} onChange={(e) => setP({ ...p, first_name: e.target.value })} /></Field>
        <Field label={t("book.lastName")}><Input autoComplete="family-name" value={p.last_name} onChange={(e) => setP({ ...p, last_name: e.target.value })} /></Field>
      </div>
      <Field label={t("book.phone")} error={err}><Input type="tel" inputMode="tel" autoComplete="tel" value={p.phone} onChange={(e) => setP({ ...p, phone: e.target.value })} /></Field>
      <Button loading={busy} onClick={save}>{t("edit.save")}</Button>
    </div>
  );
}

/** A registration: what was paid, the schedule, and paying the next instalment (or everything) in one tap. */
function RegCard({ r, lang, t, st, token, onError }: { r: any; lang: string; t: any; st: (s: string) => React.ReactNode; token?: string; onError: (e: string) => void }) {
  const w = iw(lang);
  const [busy, setBusy] = useState("");
  const [gift, setGift] = useState("");
  const payWithGift = async () => {
    onError(""); setBusy("gift");
    const { error } = await supabase.rpc("pay_balance", { p_registration_id: r.id, p_all: false, p_gift: gift });
    setBusy("");
    if (error) { onError("Cette carte cadeau ne peut pas être utilisée (déjà utilisée ou expirée)."); return; }
    toast("Payé avec la carte cadeau ✓");
    window.location.reload();
  };
  const lbl = (l: string) => ({ Acompte: w("deposit"), "Premier versement": w("first"), Solde: w("balance"), "Paiement complet": w("once"), Virement: w("transfer"), "Espèces": w("cash"), "Carte cadeau": "Carte cadeau" } as Record<string, string>)[l] ?? l.replace(/^Échéance/, w("due"));
  const total = r.total_cents ?? r.amount_cents;
  const paid = r.paid_cents ?? (r.status === "paid" ? total : 0);
  const next = r.status === "partial" ? nextDue({ total_cents: total, paid_cents: paid, plan: r.plan }) : null;
  const rest = total - paid;
  const received = (r.payments || []).filter((p: any) => p.status === "paid").sort((a: any, b: any) => String(a.paid_at).localeCompare(String(b.paid_at)));
  const payBalance = async (all: boolean) => {
    onError(""); setBusy(all ? "all" : "next");
    try {
      const { data, error } = await supabase.rpc("pay_balance", { p_registration_id: r.id, p_all: all });
      if (error) throw new Error(error.message);
      await startCheckout({ amount: data.amount_cents / 100, description: `${r.session?.offering?.title} – ${r.session ? fmtDate(r.session.starts_at, "fr") : ""} – ${data.label}`, reference: "regp:" + data.payment_id, accessToken: token });
    } catch (e: any) { onError(e.message || t("common.error")); }
    setBusy("");
  };
  return (
    <Card className="min-w-0 p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0"><p className="font-semibold text-neutral-900 dark:text-neutral-100">{r.session?.offering?.title}</p><p className="text-sm text-neutral-600 dark:text-neutral-400">{r.session && fmtDate(r.session.starts_at, lang)}</p></div>
        <div className="flex flex-wrap gap-2 items-center">{st(r.status)}{["paid", "partial"].includes(r.status) && r.session && <AddToCalendar title={r.session.offering?.title} start={new Date(r.session.starts_at)} end={new Date(r.session.ends_at)} location={r.session.location} />}</div>
      </div>
      {["paid", "partial"].includes(r.status) && total > 0 && <PaidBar paid={paid} total={total} lang={lang} />}
      {r.status === "partial" && next && (
        <div className={"rounded-2xl p-4 space-y-3 " + (isLate(next.due) ? "bg-red-500/10" : "bg-[var(--brand)]/10")}>
          <p className="text-sm text-neutral-800 dark:text-neutral-200"><span className="font-semibold">{w("next")} : {money(next.amount, lang)}</span>{next.due ? ` · ${w("before")} ${fmtDay(next.due, lang)}` : ""}{isLate(next.due) ? ` · ${w("late")}` : ""}</p>
          <div className="flex flex-col sm:flex-row gap-2">
            <Button loading={busy === "next"} onClick={() => payBalance(false)}>{w("payNext")} ({money(next.amount, lang)})</Button>
            {rest > next.amount && <Button variant="outline" loading={busy === "all"} onClick={() => payBalance(true)}>{w("payAll")} ({money(rest, lang)})</Button>}
          </div>
          <GiftCodeField value={gift} total={rest} onChange={(code) => setGift(code)} />
          {gift && <Button variant="secondary" loading={busy === "gift"} onClick={payWithGift}>Utiliser la carte cadeau</Button>}
        </div>
      )}
      {r.status === "partial" && (r.plan || []).length > 0 && <Schedule total={total} plan={r.plan} paid={paid} firstLabel={lbl(received[0]?.label || "Acompte")} lang={lang} />}
      {received.length > 0 && (
        <details className="text-sm"><summary className="cursor-pointer text-neutral-600 dark:text-neutral-400">{w("history")} ({received.length})</summary>
          <ul className="mt-2 space-y-1">{received.map((p: any) => <li key={p.id} className="flex flex-wrap justify-between gap-x-3 text-neutral-700 dark:text-neutral-300"><span>{lbl(p.label)}{p.method !== "card" && !["Virement", "Espèces"].includes(p.label) ? ` · ${w(p.method)}` : ""}{p.paid_at ? ` · ${new Date(p.paid_at).toLocaleDateString(lang)}` : ""}</span><span className="font-medium">{money(p.amount_cents, lang)}</span></li>)}</ul>
        </details>
      )}
    </Card>
  );
}

export function AccountPage() {
  useSeo({ title: "Mon espace client", noindex: true } as any);
  const { t, lang } = useI18n() as any;
  const app = useApp();
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const [tab, setTab] = useState(sp.get("onglet") || "apt");
  const [d, setD] = useState<any>(null);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const uid = app.user?.id;
  useEffect(() => { const n = sp.get("next"); if (uid && n && n !== "/compte") nav(n); }, [uid]);
  const load = async () => {
    if (!uid || !isConfigured) { setD({ apt: [], reg: [], ord: [] }); return; }
    const [apt, reg, ord] = await Promise.all([
      supabase.from("appointments").select("*, offering:offerings(title,i18n), slot:availability_slots(starts_at,ends_at)").eq("user_id", uid).order("created_at", { ascending: false }),
      supabase.from("registrations").select("*, session:sessions(starts_at,ends_at,location,offering:offerings(title,i18n)), payments:registration_payments(id,label,amount_cents,method,status,paid_at)").eq("user_id", uid).order("created_at", { ascending: false }),
      supabase.from("orders").select("*, ebook:ebooks(title,file_path)").eq("user_id", uid).order("created_at", { ascending: false }),
    ]);
    setD({ apt: apt.data || [], reg: reg.data || [], ord: ord.data || [] });
  };
  useEffect(() => { load(); }, [uid]);
  const titleCls = "text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100";
  if (!app.user) return null;
  const st = (s: string) => <Badge tone={s === "paid" || s === "confirmed" ? "green" : s === "cancelled" ? "red" : "amber"}>{t("st." + s)}</Badge>;
  const download = async (o: any) => {
    setBusy(o.id);
    const { data, error } = await supabase.storage.from("ebooks").createSignedUrl(o.ebook.file_path, 900);
    if (!error && data) { supabase.rpc("count_download", { p_order_id: o.id }); window.open(data.signedUrl, "_blank"); } else setErr(t("common.error"));
    setBusy("");
  };
  return (
    <Container className="py-10 sm:py-14 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0"><H1 className={titleCls}>{t("acc.title")}</H1><p className="text-neutral-600 dark:text-neutral-400 break-words">{app.user.email}</p></div>
        <Button variant="outline" onClick={() => supabase.auth.signOut()}><LogOut className="h-4 w-4" />{t("acc.logout")}</Button>
      </div>
      <Tabs value={tab} onChange={setTab} tabs={[{ id: "apt", label: t("acc.appointments") }, { id: "reg", label: t("acc.registrations") }, { id: "ord", label: t("acc.ebooks") }, { id: "me", label: t("acc.profile") }]} />
      {err && <p className="text-sm text-red-600">{err}</p>}
      {!d ? <Skeleton className="h-40" /> : <div className="grid grid-cols-1 gap-3 anim-fade">
        {tab === "apt" && (d.apt.length ? d.apt.map((a: any) => (
          <Card key={a.id} className="p-5 flex flex-wrap items-center gap-3 justify-between">
            <div className="min-w-0"><p className="font-semibold text-neutral-900 dark:text-neutral-100">{a.offering?.title}</p><p className="text-sm text-neutral-600 dark:text-neutral-400">{a.slot ? fmtDate(a.slot.starts_at, lang) : t("book.tabCallback")}</p></div>
            <div className="flex flex-wrap items-center gap-2">{st(a.status)}
              {a.slot && a.status !== "cancelled" && <AddToCalendar title={a.offering?.title || ""} start={new Date(a.slot.starts_at)} end={new Date(a.slot.ends_at)} location={`${app.get("biz.address")}, ${app.get("biz.postal")} ${app.get("biz.city")}`} />}
              {["new", "confirmed"].includes(a.status) && <Button size="sm" variant="ghost" onClick={async () => { await supabase.rpc("cancel_my_appointment", { p_id: a.id }); notify("booking.cancelled", { name: `${a.first_name} ${a.last_name}`, email: a.email, service: a.offering?.title, date: a.slot?.starts_at, reference: a.id, url: "/compte" }, supabase); load(); }}>{t("acc.cancel")}</Button>}
            </div>
          </Card>)) : <EmptyState icon={<CalendarDays />} title={t("acc.none")} />)}
        {tab === "reg" && (d.reg.length ? d.reg.map((r: any) => <RegCard key={r.id} r={r} lang={lang} t={t} st={st} token={app.session?.access_token} onError={setErr} />) : <EmptyState icon={<Ticket />} title={t("acc.none")} />)}
        {tab === "ord" && (d.ord.filter((o: any) => o.item_type === "ebook").length ? d.ord.filter((o: any) => o.item_type === "ebook").map((o: any) => (
          <Card key={o.id} className="p-5 flex flex-wrap items-center gap-3 justify-between">
            <div className="min-w-0"><p className="font-semibold text-neutral-900 dark:text-neutral-100">{o.ebook?.title}</p><p className="text-sm text-neutral-600 dark:text-neutral-400">{money(o.amount_cents, lang)}</p></div>
            <div className="flex gap-2 items-center">{st(o.status)}{o.status === "paid" && o.ebook?.file_path && <Button size="sm" loading={busy === o.id} onClick={() => download(o)}><Download className="h-4 w-4" />{t("eb.download")}</Button>}</div>
          </Card>)) : <EmptyState icon={<BookOpen />} title={t("acc.none")} />)}
        {tab === "me" && (
          <>
            <Card className="p-6 space-y-5">
              <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">{t("acc.profile")}</h2>
              {uid && <ProfileForm uid={uid} t={t} />}
            </Card>
            <AccountPrivacy />
          </>
        )}
      </div>}
    </Container>
  );
}
