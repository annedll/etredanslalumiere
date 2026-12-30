import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { giftSections } from "../lib/gift";
import { CalendarSync, Mailbox, Workspace, type WorkspaceSection } from "../lib/admin";
import { ManagerAccount } from "../lib/shell";
import { useAdminElements } from "./Admin";
import { Board } from "./Board";
import { CalendarDays, PhoneCall, Mail, Quote, Euro, Settings, Phone, Users, ShoppingBag, Newspaper, Star, LayoutDashboard, Ticket, Check, Inbox } from "lucide-react";
import { useSeo } from "../lib/seo";
import { ReviewsAdmin } from "../lib/engage";
import { supabase, isConfigured } from "../lib/supabase";
import { useApp, money, fmtDate, withTimeout } from "../lib/data";
import { Badge, Button, ButtonLink, Card, Container, EmptyState, Field, Input, Select, Skeleton, Tabs, cn, toast } from "../components/ui";
import { phoneHref } from "../components/Layout";
import { BookingAgenda, BookingList } from "../lib/booking";

const q = async (p: any) => { try { const r: any = await withTimeout(p); return r?.data || []; } catch { return []; } };
const STATUS: [string, string][] = [["new", "Nouveau"], ["confirmed", "Confirmé"], ["done", "Terminé"], ["cancelled", "Annulé"]];
const title = "text-lg font-semibold text-neutral-900 dark:text-neutral-100";
const muted = "text-sm text-neutral-600 dark:text-neutral-400";

function Contact({ phone, email }: { phone?: string; email?: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      {phone && <ButtonLink to={phoneHref(phone)} size="sm" variant="secondary"><Phone className="h-4 w-4" />Appeler</ButtonLink>}
      {email && <ButtonLink to={"mailto:" + email} size="sm" variant="outline"><Mail className="h-4 w-4" />Écrire</ButtonLink>}
    </div>
  );
}

function Clients() {
  const [rows, setRows] = useState<any[] | null>(null);
  const [s, setS] = useState("");
  const [busy, setBusy] = useState("");
  // The admins are not clients: never listed here (nor deletable by mistake).
  const load = async () => {
    const [list, admins] = await Promise.all([
      q(supabase.from("profiles").select("id,first_name,last_name,email,phone,created_at").order("created_at", { ascending: false }).limit(500)),
      q(supabase.from("app_admins").select("email")),
    ]);
    const adminEmails = new Set(((admins as any[]) || []).map((a) => String(a.email).toLowerCase()));
    setRows(((list as any[]) || []).filter((c) => !adminEmails.has(String(c.email || "").toLowerCase())));
  };
  useEffect(() => { load(); }, []);
  // The client receives an email with a link to choose a new password (the admin never sees it).
  const reset = async (c: any) => {
    if (!confirm(`Envoyer à ${c.email} un email pour choisir un nouveau mot de passe ?`)) return;
    setBusy(c.id);
    const { error } = await supabase.auth.resetPasswordForEmail(c.email, { redirectTo: window.location.origin + "/reset-password" });
    setBusy("");
    toast(error ? "L'email n'a pas pu partir : " + error.message : "Email envoyé à " + c.email, error ? "error" : "ok");
  };
  const remove = async (c: any) => {
    if (!confirm(`Supprimer définitivement le compte de ${c.email} et ses données (rendez-vous, messages) ? Cette action est irréversible.`)) return;
    setBusy(c.id);
    const { error } = await supabase.rpc("admin_delete_person", { p_email: c.email });
    setBusy("");
    if (error) return toast("Suppression impossible : " + error.message, "error");
    toast("Compte supprimé");
    load();
  };
  if (!rows) return <Skeleton className="h-40" />;
  const list = rows.filter((r) => !s || `${r.first_name} ${r.last_name} ${r.email}`.toLowerCase().includes(s.toLowerCase()));
  return (
    <div className="space-y-3">
      <h2 className={title}>Clients ({rows.length})</h2>
      <input value={s} onChange={(e) => setS(e.target.value)} placeholder="Rechercher un nom ou un email…" className="w-full h-11 rounded-2xl border border-neutral-300/80 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 px-4 text-base focus:outline-none focus:ring-2 focus:ring-[var(--brand)]" />
      {list.length ? list.map((c) => (
        <Card key={c.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0"><p className="font-medium text-neutral-900 dark:text-neutral-100">{c.first_name || c.last_name ? `${c.first_name || ""} ${c.last_name || ""}` : "Sans nom"}</p><p className={cn(muted, "break-all")}>{c.email}</p></div>
          <div className="flex flex-wrap items-center gap-2">
            <Contact phone={c.phone} email={c.email} />
            <Button size="sm" variant="ghost" loading={busy === c.id} onClick={() => reset(c)}>Réinitialiser le mot de passe</Button>
            <Button size="sm" variant="ghost" className="text-red-600" disabled={busy === c.id} onClick={() => remove(c)}>Supprimer</Button>
          </div>
        </Card>
      )) : <EmptyState icon={<Users />} title="Aucun client pour le moment" text="Les personnes qui créent un compte apparaîtront ici." />}
    </div>
  );
}

function Moderation() {
  // Les témoignages d'avant sont dans les avis : Anne leur donne les étoiles ici.
  return <ReviewsAdmin supabase={supabase} />;
}

export function GestionPage() {
  const app = useApp();
  if (!app.isAdmin) return <Container className="py-14"><EmptyState icon={<Settings />} title="Espace réservé à l'administratrice" text="Connectez-vous avec le compte administrateur." action={<ButtonLink to="/connexion">Se connecter</ButtonLink>} /></Container>;
  if (!isConfigured) return <Container className="py-14"><EmptyState icon={<Settings />} title="Base de données non connectée" text="La gestion sera disponible dès que la base de données sera configurée." /></Container>;
  return <Espace />;
}

/** L'espace d'Anne : cinq boutons, plus le tableau de bord et les réglages. Rien n'est stocké autrement. */
function Espace() {
  const e = useAdminElements();
  const [cards, looks, rules] = giftSections();
  const sections: WorkspaceSection[] = [
    { place: "home", id: "dash", label: "Tableau de bord", element: <Board /> },
    { place: "agenda", id: "agenda", label: "Calendrier", element: <div className="space-y-6"><BookingAgenda /><CalendarSync /></div> },
    { place: "agenda", id: "reservations", label: "Réservations", element: <BookingList /> },
    { place: "agenda", id: "wait", label: "Liste d'attente", element: e.wait },
    { place: "agenda", id: "booking", label: "Règles de réservation", element: e.booking },
    { place: "messages", id: "messages", label: "Messages", element: <Mailbox siteMessages />, aliases: ["mailbox", "msgs"] },
    { place: "clients", id: "clients", label: "Fiches clients", element: <Clients /> },
    { place: "clients", id: "orders", label: "Commandes", element: e.regs, aliases: ["regs"] },
    { place: "clients", id: cards.id, label: "Cartes cadeaux vendues", element: cards.element },
    { place: "clients", id: "reviews", label: "Avis", element: <Moderation /> },
    { place: "clients", id: "news", label: "Newsletter", element: e.news },
    { place: "offers", id: "offers", label: "Prestations et produits", element: e.offers, aliases: ["places", "ebooks"] },
    { place: "offers", id: looks.id, label: "Visuels des cartes cadeaux", element: looks.element },
    { place: "offers", id: rules.id, label: "Règles des cartes cadeaux", element: rules.element },
    { place: "site", id: "posts", label: "Blog", element: e.posts },
    { place: "site", id: "content", label: "Infos", element: e.content },
    { place: "site", id: "social", label: "Réseaux sociaux", element: e.social },
    { place: "settings", id: "account", label: "Mon compte", element: <ManagerAccount /> },
    { place: "settings", id: "notif", label: "Notifications", element: e.notif },
    { place: "settings", id: "admins", label: "Administrateurs", element: e.admins },
    { place: "settings", id: "legal", label: "Pages légales", element: e.legal },
    { place: "settings", id: "rgpd", label: "RGPD et bêta", element: e.rgpd },
  ];
  return <Workspace sections={sections} />;
}
