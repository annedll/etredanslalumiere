import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GiftCenter } from "../lib/gift";
import { ClientsAdmin } from "../lib/clients";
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
  const sections: WorkspaceSection[] = [
    { place: "home", id: "dash", label: "Tableau de bord", element: <Board /> },
    { place: "agenda", id: "agenda", label: "Calendrier", element: <div className="space-y-6"><BookingAgenda /><CalendarSync /></div> },
    { place: "agenda", id: "reservations", label: "Réservations", element: <BookingList /> },
    { place: "agenda", id: "wait", label: "Liste d'attente", element: e.wait },
    { place: "agenda", id: "booking", label: "Règles de réservation", element: e.booking },
    { place: "messages", id: "messages", label: "Messages", element: <Mailbox siteMessages />, aliases: ["mailbox", "msgs"] },
    { place: "clients", id: "clients", label: "Fiches clients", element: <ClientsAdmin /> },
    { place: "clients", id: "orders", label: "Commandes", element: e.regs, aliases: ["regs"] },
    { place: "clients", id: "reviews", label: "Avis", element: <Moderation /> },
    { place: "clients", id: "news", label: "Newsletter", element: e.news },
    { place: "offers", id: "offers", label: "Prestations et produits", element: e.offers, aliases: ["places", "ebooks"] },
    { place: "offers", id: "cartes-cadeaux", label: "Cartes cadeaux", element: <GiftCenter />, aliases: ["visuels-cartes", "reglages-cartes"] },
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
