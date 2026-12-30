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
import { AccountLink, AccountPrivacy } from "../lib/auth";
import { MyGifts } from "../lib/gift";
import { startCheckout } from "../lib/payments";
import { MyOrders, MyLibrary } from "../lib/shop";
import { MyBookings } from "../lib/booking";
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


const GIFTS: Record<string, string> = { fr: "Cartes cadeaux", en: "Gift cards", nl: "Cadeaubonnen" };

export function AccountPage() {
  useSeo({ title: "Mon espace client", noindex: true } as any);
  const { t, lang } = useI18n() as any;
  const app = useApp();
  const nav = useNavigate();
  const [sp] = useSearchParams();
  // Rendez-vous et inscriptions : une seule liste « Mes réservations » (bloc Réservation). Les anciens liens ?onglet=apt|reg y mènent.
  const [tab, setTab] = useState(["ord", "me", "gift", "lib"].includes(sp.get("onglet") || "") ? (sp.get("onglet") as string) : "res");
  const [d, setD] = useState<any>(null);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const uid = app.user?.id;
  useEffect(() => { const n = sp.get("next"); if (uid && n && n !== "/compte") nav(n); }, [uid]);
  const load = async () => {
    if (!uid || !isConfigured) { setD({ ord: [] }); return; }
    const [ord] = await Promise.all([
      supabase.from("orders").select("*, ebook:ebooks(title,file_path)").eq("user_id", uid).order("created_at", { ascending: false }),
    ]);
    setD({ ord: ord.data || [] });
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
      <AccountLink />
      <Tabs value={tab} onChange={setTab} tabs={[{ id: "res", label: t("acc.bookings") }, { id: "lib", label: t("acc.library") }, { id: "ord", label: t("acc.ebooks") }, { id: "gift", label: GIFTS[lang] || GIFTS.fr }, { id: "me", label: t("acc.profile") }]} />
      {err && <p className="text-sm text-red-600">{err}</p>}
      {!d ? <Skeleton className="h-40" /> : <div className="grid grid-cols-1 gap-3 anim-fade">
        {tab === "res" && <MyBookings />}
        {tab === "lib" && <MyLibrary />}
        {tab === "gift" && <MyGifts />}
        {tab === "ord" && <MyOrders />}
        {tab === "ord" && d.ord.some((o: any) => o.item_type === "ebook") && <p className="pt-4 text-sm font-semibold text-neutral-700 dark:text-neutral-300">Achats précédents</p>}
        {tab === "ord" && (d.ord.filter((o: any) => o.item_type === "ebook").length ? d.ord.filter((o: any) => o.item_type === "ebook").map((o: any) => (
          <Card key={o.id} className="p-5 flex flex-wrap items-center gap-3 justify-between">
            <div className="min-w-0"><p className="font-semibold text-neutral-900 dark:text-neutral-100">{o.ebook?.title}</p><p className="text-sm text-neutral-600 dark:text-neutral-400">{money(o.amount_cents, lang)}</p></div>
            <div className="flex gap-2 items-center">{st(o.status)}{o.status === "paid" && o.ebook?.file_path && <Button size="sm" loading={busy === o.id} onClick={() => download(o)}><Download className="h-4 w-4" />{t("eb.download")}</Button>}</div>
          </Card>)) : null)}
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
