// Injected by Usin (site frame: floating header on computers and phones, "More" and admin menus, footer, cookies,
// errors, 404). Every app keeps its own look: brand colors, font, logo and the pages it puts inside. Do not edit.
import { Component, Suspense, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, LayoutGrid, LogOut, Menu, Pencil, Settings, Shield, User, X } from "lucide-react";
import { brand } from "./brand";
import { LanguageSwitcher, useI18n } from "./i18n";
import { StylePanel, useContent, useContact, getConsent, setConsent, usePreloadPages, Sections } from "./content";
import { Button, ButtonLink, Container, Skeleton, UiRoot, cn, toast, useBadge } from "./ui";
import { ViewAsSwitch } from "./admin";
import { TabBar, Sheet, type TabItem } from "./mobile";
import { NotificationBell } from "./notify";
import { NewsletterSignup } from "./engage";
import { LEGAL_PAGES, madeIn, type LegalKind } from "./legal";
import { completeGoogleSignIn } from "./google";
import { Avatar, ProfileSheet, logoCorner } from "./auth";
import { useSeo } from "./seo";

const T: Record<string, Record<string, string>> = {
  fr: {
    signout: "Se déconnecter",
    more: "Plus", menu: "Menu", account: "Mon compte", signin: "Connexion", admin: "Administration", manage: "Gestion", settings: "Réglages du site",
    pages: "Pages", newPage: "Nouvelle page", pageTitle: "Titre de la page", pageAddress: "Adresse de la page", pageDesc: "Description pour Google (facultatif)", emptyPage: "Page vide", inMenu: "Dans le menu", createPage: "Créer la page", pageNeedTitle: "Donnez un titre à la page.", pageTaken: "Cette adresse est déjà utilisée : choisissez-en une autre.", pageDelAsk: "Supprimer la page « {x} » et ses sections ?", delete: "Supprimer",
    menuEdit: "Menu", menuHint: "L'ordre du menu : les premiers sont dans la barre, les suivants sous « Plus ». Un onglet masqué reste accessible par son adresse.", shown: "Affiché", hidden: "Masqué", save: "Enregistrer", cancel: "Annuler", ann: "Bandeau", annTitle: "Bandeau d'annonce", annOn: "Afficher le bandeau", annText: "Texte", annLink: "Lien au clic (facultatif)", annLinkHint: "Une page du site (ex. /agenda) ou une adresse complète (https://…), qui s'ouvre alors dans un nouvel onglet.", annTone: "Couleur", annDates: "Seulement entre deux dates", annFrom: "Du", annTo: "Au", annAdd: "+ Ajouter un bandeau d'annonce",
    edit: "Modifier la page", stopEdit: "Quitter l'édition", editing: "Mode édition : touchez un texte ou une image pour le modifier.", cookies: "Gérer les cookies",
    cookieText: "Nous utilisons des cookies de mesure d'audience anonymes pour améliorer le site.", accept: "Accepter", refuse: "Refuser", privacy: "En savoir plus",
    notFound: "Page introuvable", notFoundText: "Cette page n'existe pas ou a été déplacée.", home: "Retour à l'accueil", errTitle: "Cette page n'a pas pu s'afficher",
    errText: "Un problème passager est survenu. Rechargez la page pour réessayer.", reload: "Recharger", rights: "Tous droits réservés", follow: "Suivre",
  },
  en: {
    signout: "Sign out",
    more: "More", menu: "Menu", account: "My account", signin: "Sign in", admin: "Administration", manage: "Management", settings: "Site settings",
    pages: "Pages", newPage: "New page", pageTitle: "Page title", pageAddress: "Page address", pageDesc: "Description for Google (optional)", emptyPage: "Empty page", inMenu: "In the menu", createPage: "Create the page", pageNeedTitle: "Give the page a title.", pageTaken: "This address is already used: choose another one.", pageDelAsk: "Delete the page « {x} » and its sections?", delete: "Delete",
    menuEdit: "Menu", menuHint: "Menu order: the first ones are in the bar, the next ones under « More ». A hidden tab stays reachable by its address.", shown: "Shown", hidden: "Hidden", save: "Save", cancel: "Cancel", ann: "Banner", annTitle: "Announcement banner", annOn: "Show the banner", annText: "Text", annLink: "Link on click (optional)", annLinkHint: "A page of the site (e.g. /agenda) or a full address (https://…), which then opens in a new tab.", annTone: "Color", annDates: "Only between two dates", annFrom: "From", annTo: "To", annAdd: "+ Add an announcement banner",
    edit: "Edit the page", stopEdit: "Stop editing", editing: "Edit mode: tap a text or an image to change it.", cookies: "Manage cookies",
    cookieText: "We use anonymous audience measurement cookies to improve the site.", accept: "Accept", refuse: "Decline", privacy: "Learn more",
    notFound: "Page not found", notFoundText: "This page does not exist or has moved.", home: "Back to home", errTitle: "This page couldn't be displayed",
    errText: "A temporary problem occurred. Reload the page to try again.", reload: "Reload", rights: "All rights reserved", follow: "Follow",
  },
  nl: {
    signout: "Afmelden",
    more: "Meer", menu: "Menu", account: "Mijn account", signin: "Inloggen", admin: "Beheer", manage: "Beheer", settings: "Instellingen van de site",
    pages: "Pagina's", newPage: "Nieuwe pagina", pageTitle: "Titel van de pagina", pageAddress: "Adres van de pagina", pageDesc: "Beschrijving voor Google (optioneel)", emptyPage: "Lege pagina", inMenu: "In het menu", createPage: "Pagina aanmaken", pageNeedTitle: "Geef de pagina een titel.", pageTaken: "Dit adres wordt al gebruikt: kies een ander.", pageDelAsk: "De pagina « {x} » en haar secties verwijderen?", delete: "Verwijderen",
    menuEdit: "Menu", menuHint: "Volgorde van het menu: de eerste staan in de balk, de volgende onder « Meer ». Een verborgen tab blijft bereikbaar via zijn adres.", shown: "Zichtbaar", hidden: "Verborgen", save: "Opslaan", cancel: "Annuleren", ann: "Banner", annTitle: "Aankondigingsbanner", annOn: "Banner tonen", annText: "Tekst", annLink: "Link bij klik (optioneel)", annLinkHint: "Een pagina van de site (bv. /agenda) of een volledig adres (https://…), dat dan in een nieuw tabblad opent.", annTone: "Kleur", annDates: "Alleen tussen twee data", annFrom: "Van", annTo: "Tot", annAdd: "+ Aankondigingsbanner toevoegen",
    edit: "Pagina bewerken", stopEdit: "Bewerken stoppen", editing: "Bewerkingsmodus: tik op een tekst of afbeelding om ze te wijzigen.", cookies: "Cookies beheren",
    cookieText: "We gebruiken anonieme cookies voor bezoekersstatistieken om de site te verbeteren.", accept: "Aanvaarden", refuse: "Weigeren", privacy: "Meer weten",
    notFound: "Pagina niet gevonden", notFoundText: "Deze pagina bestaat niet of is verplaatst.", home: "Terug naar home", errTitle: "Deze pagina kon niet worden weergegeven",
    errText: "Er trad een tijdelijk probleem op. Herlaad de pagina om opnieuw te proberen.", reload: "Herladen", rights: "Alle rechten voorbehouden", follow: "Volgen",
  },
};
function useT() {
  const { lang } = useI18n();
  return (k: string) => (T[lang] ?? T.en)[k] ?? T.fr[k] ?? k;
}

export type NavItem = { to: string; label: string; icon?: ReactNode; description?: string };
export type SocialLink = { network: "facebook" | "instagram" | "linkedin" | "youtube" | "tiktok" | "whatsapp" | "x" | "pinterest"; url: string };
export type FooterColumn = { title: string; links: NavItem[] };

// Same height, radius, background, border and shadow for every floating piece of the header (harmony).
const PILL = "h-12 rounded-full border border-black/5 bg-[var(--brand-bg,#fff)]/75 shadow-lg shadow-black/5 backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/75";
const ICON_BTN = "grid size-10 shrink-0 place-items-center rounded-full text-neutral-700 transition hover:bg-black/5 active:scale-95 dark:text-neutral-200 dark:hover:bg-white/10 [&_svg]:size-5";

const isActive = (pathname: string, to: string) => (to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(to + "/"));

function Logo({ showName = true, custom }: { showName?: boolean; custom?: ReactNode }) {
  if (custom) return <>{custom}</>;
  return (
    <Link to="/" className="flex min-w-0 items-center gap-2.5" aria-label={brand.name}>
      <img src={brand.logo} alt="" width={36} height={36} className="size-9 shrink-0" style={{ borderRadius: logoCorner() }} />
      {showName && <span className="truncate pr-[0.25em] text-base font-semibold text-neutral-900 dark:text-neutral-100">{brand.name}</span>}
    </Link>
  );
}

function AdminMenu({ adminLinks }: { adminLinks: NavItem[] }) {
  const tr = useT();
  const { realAdmin, isAdmin, editMode, setEditMode, supabase } = useContent();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  // Unread emails + new messages (counted by the management space): shown on the shield and next to « Gestion ».
  const waiting = useBadge("mail") + useBadge("messages");
  if (!realAdmin) return null;
  const row = "flex min-h-12 w-full items-center gap-3 rounded-2xl px-3 text-left text-sm font-medium text-neutral-800 hover:bg-black/5 dark:text-neutral-100 dark:hover:bg-white/10 [&_svg]:size-5";
  return (
    <>
      <button type="button" className={cn(ICON_BTN, "relative", open && "bg-[var(--brand)]/10 text-[var(--brand)]")} aria-label={tr("admin")} title={tr("admin")} onClick={() => setOpen(true)}>
        <Shield />
        {waiting > 0 && <span className="absolute right-1 top-1 grid min-w-4 place-items-center rounded-full bg-[var(--brand)] px-1 text-[10px] font-semibold leading-4 text-white">{waiting > 9 ? "9+" : waiting}</span>}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={tr("admin")}>
        <div className="space-y-1 pb-2">
          {adminLinks.map((l) => (
            <button
              key={l.to}
              type="button"
              className={row}
              onClick={() => {
                setOpen(false);
                navigate(l.to);
              }}
            >
              <span className="grid size-9 place-items-center rounded-full bg-[var(--brand)]/10 text-[var(--brand)]">{l.icon}</span>
              <span className="flex-1">{l.label}</span>
              {l.to === "/gestion" && waiting > 0 && <span className="rounded-full bg-[var(--brand)] px-2 text-xs leading-5 text-white">{waiting}</span>}
            </button>
          ))}
          {isAdmin && (
            <button
              type="button"
              className={row}
              onClick={() => {
                setEditMode(!editMode);
                setOpen(false);
              }}
            >
              <span className="grid size-9 place-items-center rounded-full bg-[var(--brand)]/10 text-[var(--brand)]">
                <Pencil />
              </span>
              {editMode ? tr("stopEdit") : tr("edit")}
            </button>
          )}
          <ViewAsSwitch className="pt-3" />
          <button
            type="button"
            className={row + " mt-2 border-t border-black/5 pt-3 dark:border-white/10"}
            onClick={async () => {
              setOpen(false);
              setEditMode(false);
              await supabase?.auth.signOut();
              navigate("/");
            }}
          >
            <span className="grid size-9 place-items-center rounded-full bg-black/5 dark:bg-white/10">
              <LogOut />
            </span>
            {tr("signout")}
          </button>
        </div>
      </Sheet>
    </>
  );
}

function MoreMenu({ items }: { items: NavItem[] }) {
  const tr = useT();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  if (!items.length) return null;
  const current = items.some((i) => isActive(pathname, i.to));
  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={cn("flex h-10 items-center gap-1 rounded-full px-4 text-sm font-medium transition", current || open ? "bg-[var(--brand)]/10 text-[var(--brand)]" : "text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white")}
      >
        {tr("more")} <ChevronDown className={cn("size-4 transition", open && "rotate-180")} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-1/2 top-[calc(100%+0.75rem)] z-50 grid w-[min(36rem,90vw)] -translate-x-1/2 gap-1 rounded-3xl border border-black/5 bg-[var(--brand-bg,#fff)] p-3 shadow-2xl sm:grid-cols-2 dark:border-white/10 dark:bg-neutral-900">
            {items.map((i) => (
              <Link key={i.to} to={i.to} className={cn("flex items-start gap-3 rounded-2xl p-3 transition hover:bg-black/5 dark:hover:bg-white/5", isActive(pathname, i.to) && "bg-[var(--brand)]/10")}>
                {i.icon && <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[var(--brand)]/10 text-[var(--brand)] [&_svg]:size-5">{i.icon}</span>}
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-neutral-900 dark:text-neutral-100">{i.label}</span>
                  {i.description && <span className="block text-xs text-neutral-600 dark:text-neutral-400">{i.description}</span>}
                </span>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** Signed in: the person's round photo (who is connected), opening « Mon profil »; otherwise « Connexion ». */
function AccountButton({ accountPath, signInPath }: { accountPath: string; signInPath: string }) {
  const tr = useT();
  const { user } = useContent();
  const [open, setOpen] = useState(false);
  if (!user)
    return (
      <Link to={signInPath} className={ICON_BTN} aria-label={tr("signin")} title={tr("signin")}>
        <User />
      </Link>
    );
  return (
    <>
      <button type="button" className={cn(ICON_BTN, "p-0")} aria-label={tr("account")} title={user.email ?? tr("account")} onClick={() => setOpen(true)}>
        <Avatar size={30} className="ring-2 ring-white dark:ring-neutral-900" />
      </button>
      <ProfileSheet open={open} onClose={() => setOpen(false)} accountPath={accountPath} />
    </>
  );
}

function Header({
  nav,
  primary,
  maxInBar,
  adminLinks,
  accountPath,
  signInPath,
  logo,
  logoCompact,
  offset = 0,
}: {
  nav: NavItem[];
  primary?: NavItem;
  maxInBar: number;
  adminLinks: NavItem[];
  accountPath: string;
  signInPath: string;
  logo?: ReactNode;
  logoCompact?: ReactNode;
  /** Height of the banner above the page: the floating bars sit under it until it scrolls away. */
  offset?: number;
}) {
  const tr = useT();
  const { pathname } = useLocation();
  const { supabase, user } = useContent();
  const [scrolled, setScrolled] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const below = Math.max(0, offset - scrollY);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const on = () => {
      setScrolled(window.scrollY > 12);
      setScrollY(window.scrollY);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setMenu(false), [pathname]);
  // The bar keeps only the entries that fit on one line (the rest goes to « Plus »): never a button on two lines.
  const row = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(maxInBar);
  const [, setWidth] = useState(0);
  useEffect(() => {
    const on = () => {
      setFit(maxInBar);
      setWidth(window.innerWidth);
    };
    window.addEventListener("resize", on);
    // Web fonts make the labels wider once loaded: measured again then.
    document.fonts?.ready.then(() => setWidth(window.innerWidth + 0.1)).catch(() => undefined);
    return () => window.removeEventListener("resize", on);
  }, [maxInBar]);
  // After every render: one entry less in the bar while the line overflows (the rest goes to « Plus »).
  useLayoutEffect(() => {
    const el = row.current;
    if (el && el.getClientRects().length && fit > 1 && el.scrollWidth > el.clientWidth + 1) setFit(fit - 1);
  });
  const inBar = nav.slice(0, fit);
  const more = nav.slice(fit);
  const pill = cn(PILL, "transition-all duration-200", scrolled ? "bg-[var(--brand-bg,#fff)]/90 dark:bg-neutral-900/90" : "");
  return (
    <>
      {/* Computers: logo, navigation and actions float on the same line, same height, same style. */}
      <header className="fixed inset-x-0 top-4 z-40 hidden px-4 md:block" style={below ? { transform: `translateY(${below}px)` } : undefined}>
        <div ref={row} className="mx-auto flex max-w-7xl items-center justify-between gap-3 2xl:max-w-[94rem]">
          <div className={cn(pill, "flex shrink-0 items-center pl-1.5 pr-4")}>
            <Logo showName custom={logo} />
          </div>
          <nav aria-label={tr("menu")} className={cn(pill, "flex shrink-0 items-center gap-1 px-1.5")}>
            {inBar.map((i) => (
              <NavLink
                key={i.to}
                to={i.to}
                end={i.to === "/"}
                className={cn("flex h-10 items-center rounded-full px-4 text-sm font-medium whitespace-nowrap transition", isActive(pathname, i.to) ? "bg-[var(--brand)]/10 text-[var(--brand)]" : "text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white")}
              >
                {i.label}
              </NavLink>
            ))}
            <MoreMenu items={more} />
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <div className={cn(pill, "flex items-center gap-1 px-1.5")}>
              <LanguageSwitcher />
              {supabase && user && <NotificationBell supabase={supabase} />}
              <AdminMenu adminLinks={adminLinks} />
              <AccountButton accountPath={accountPath} signInPath={signInPath} />
            </div>
            {primary && (
              <ButtonLink to={primary.to} className="h-12 shrink-0 whitespace-nowrap px-6 shadow-lg shadow-[var(--brand)]/25">
                {primary.label}
              </ButtonLink>
            )}
          </div>
        </div>
      </header>
      {/* Phones: one compact floating bar (logo, language, account, menu). */}
      <header className="fixed inset-x-3 top-[calc(var(--safe-top,env(safe-area-inset-top))+0.5rem)] z-40 md:hidden" style={below ? { transform: `translateY(${below}px)` } : undefined}>
        <div className={cn(pill, "flex items-center justify-between gap-1 pl-1.5 pr-1.5")}>
          <div className="min-w-0 flex-1">
            <Logo showName custom={logoCompact ?? logo} />
          </div>
          <LanguageSwitcher />
          {supabase && user && <NotificationBell supabase={supabase} />}
          <AdminMenu adminLinks={adminLinks} />
          <AccountButton accountPath={accountPath} signInPath={signInPath} />
          <button type="button" className={ICON_BTN} aria-label={tr("menu")} onClick={() => setMenu(true)}>
            <Menu />
          </button>
        </div>
      </header>
      <Sheet open={menu} onClose={() => setMenu(false)} title={tr("menu")}>
        <nav className="grid gap-1 pb-2">
          {nav.map((i) => (
            <Link key={i.to} to={i.to} className={cn("flex min-h-12 items-center gap-3 rounded-2xl px-3 text-base font-medium", isActive(pathname, i.to) ? "bg-[var(--brand)]/10 text-[var(--brand)]" : "text-neutral-800 dark:text-neutral-100")}>
              {i.icon && <span className="text-[var(--brand)] [&_svg]:size-5">{i.icon}</span>}
              {i.label}
            </Link>
          ))}
          {primary && (
            <ButtonLink to={primary.to} size="lg" className="mt-3 w-full">
              {primary.label}
            </ButtonLink>
          )}
        </nav>
      </Sheet>
    </>
  );
}


// ------------------------------------------------------------------ menu order and announcement banner (edited in edit mode)

type MenuPlan = { order?: string[]; hidden?: string[] };
/** The menu as the manager ordered it (« Menu » in edit mode): saved order first, new links at their place, hidden removed. */
function applyMenu(nav: NavItem[], plan: MenuPlan | undefined, keepHidden = false) {
  if (!plan || typeof plan !== "object") return nav;
  const known = (plan.order ?? []).map((to) => nav.find((n) => n.to === to)).filter(Boolean) as NavItem[];
  for (const n of nav) if (!known.includes(n)) known.splice(Math.min(nav.indexOf(n), known.length), 0, n);
  return keepHidden ? known : known.filter((n) => !(plan.hidden ?? []).includes(n.to));
}

export type Announce = { i18n?: Record<string, { text?: string }>; on?: boolean; text?: string; to?: string; tone?: "accent" | "brand" | "dark" | "soft"; from?: string; until?: string };
const TONES: Record<string, string> = { accent: "bg-[var(--brand-accent,var(--brand))] text-neutral-900", brand: "bg-[var(--brand)] text-white", dark: "bg-neutral-900 text-white", soft: "bg-[color-mix(in_srgb,var(--brand)_12%,white)] text-neutral-900" };
/** The banner saved by the manager; before their first edit, the older keys home.announce.* (with fallbackTo as link). */
function useAnnounce(fallbackTo?: string): Announce {
  const { get, flag, lang, editMode } = useContent();
  const a = get("announce") as (Announce & { i18n?: Record<string, { text?: string }> }) | undefined;
  // Text in the visitor's language (translated by Usin before publishing); the manager edits the original.
  if (a && typeof a === "object") return !editMode && a.i18n?.[lang]?.text ? { ...a, text: a.i18n[lang].text } : a;
  return { on: flag("home.announce.enabled"), text: String(get("home.announce.text") ?? ""), to: fallbackTo, tone: "accent" };
}
const annShown = (a: Announce) => {
  const d = new Date().toLocaleDateString("en-CA");
  return Boolean(a.on && a.text?.trim() && (!a.from || d >= a.from) && (!a.until || d <= a.until));
};
function AnnounceBar({ a, onEdit }: { a: Announce; onEdit?: () => void }) {
  const tr = useT();
  const cls = cn("block px-4 py-2 text-center text-sm font-medium", TONES[a.tone ?? "accent"] ?? TONES.accent);
  if (!annShown(a))
    return onEdit ? <button type="button" onClick={onEdit} className="block w-full border-b border-dashed border-[var(--brand)]/50 bg-[var(--brand)]/5 px-4 py-1.5 text-center text-xs font-medium text-[var(--brand)]">{a.on && a.text ? `✎ ${tr("annTitle")} (${a.from ?? ""} → ${a.until ?? ""})` : tr("annAdd")}</button> : null;
  if (onEdit) return <button type="button" onClick={onEdit} className={cn(cls, "w-full outline-dashed outline-2 -outline-offset-4 outline-white/60")}>✎ {a.text}</button>;
  if (!a.to) return <p className={cls}>{a.text}</p>;
  if (/^https?:/.test(a.to)) return <a href={a.to} target="_blank" rel="noopener" className={cn(cls, "hover:underline")}>{a.text} ↗</a>;
  return <Link to={a.to} className={cn(cls, "hover:underline")}>{a.text} →</Link>;
}
function AnnounceEditor({ open, onClose, a }: { open: boolean; onClose: () => void; a: Announce }) {
  const tr = useT();
  const { save } = useContent();
  const [d, setD] = useState<Announce>(a);
  useEffect(() => {
    if (open) setD({ tone: "accent", ...a, on: a.on ?? true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const f = "w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-base text-neutral-900 dark:border-white/15 dark:bg-neutral-900 dark:text-neutral-100";
  return (
    <Sheet open={open} onClose={onClose} title={tr("annTitle")}>
      <div className="space-y-4 pb-2">
        <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={Boolean(d.on)} onChange={(e) => setD({ ...d, on: e.target.checked })} /> {tr("annOn")}</label>
        <label className="block space-y-1 text-sm"><span className="text-xs opacity-70">{tr("annText")}</span><input className={f} maxLength={160} value={d.text ?? ""} onChange={(e) => setD({ ...d, text: e.target.value })} /></label>
        <label className="block space-y-1 text-sm"><span className="text-xs opacity-70">{tr("annLink")}</span><input className={f} placeholder="/agenda" value={d.to ?? ""} onChange={(e) => setD({ ...d, to: e.target.value.trim() || undefined })} /><span className="block text-xs opacity-60">{tr("annLinkHint")}</span></label>
        <div className="space-y-1"><span className="text-xs opacity-70">{tr("annTone")}</span><div className="flex gap-2">{Object.entries(TONES).map(([k, c]) => <button key={k} type="button" aria-label={k} onClick={() => setD({ ...d, tone: k as Announce["tone"] })} className={cn("size-10 rounded-full border-2", c, (d.tone ?? "accent") === k ? "border-neutral-900 ring-2 ring-[var(--brand)] dark:border-white" : "border-white")} />)}</div></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(d.from || d.until)} onChange={(e) => setD({ ...d, from: e.target.checked ? new Date().toLocaleDateString("en-CA") : undefined, until: undefined })} /> {tr("annDates")}</label>
        {(d.from || d.until) && (
          <div className="flex flex-wrap gap-3 text-sm">
            <label className="space-y-1"><span className="block text-xs opacity-70">{tr("annFrom")}</span><input type="date" className={f} value={d.from ?? ""} onChange={(e) => setD({ ...d, from: e.target.value || undefined })} /></label>
            <label className="space-y-1"><span className="block text-xs opacity-70">{tr("annTo")}</span><input type="date" className={f} value={d.until ?? ""} onChange={(e) => setD({ ...d, until: e.target.value || undefined })} /></label>
          </div>
        )}
        {d.text && <div className="overflow-hidden rounded-xl"><AnnounceBar a={{ ...d, on: true, from: undefined, until: undefined }} /></div>}
        <div className="flex justify-end gap-2">
          <button type="button" className="rounded-xl border px-4 py-2 text-sm" onClick={onClose}>{tr("cancel")}</button>
          <button type="button" className="rounded-xl bg-[var(--brand)] px-4 py-2 text-sm font-medium text-white" onClick={async () => { await save("announce", d, { translated: false }); onClose(); }}>{tr("save")}</button>
        </div>
      </div>
    </Sheet>
  );
}
function MenuEditor({ open, onClose, nav }: { open: boolean; onClose: () => void; nav: NavItem[] }) {
  const tr = useT();
  const { get, save } = useContent();
  const [list, setList] = useState<NavItem[]>([]);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!open) return;
    const plan = get("nav.menu") as MenuPlan | undefined;
    setList(applyMenu(nav, plan, true));
    setHidden(new Set(plan?.hidden ?? []));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const move = (i: number, d: number) => {
    const l = [...list];
    if (i + d < 0 || i + d >= l.length) return;
    [l[i], l[i + d]] = [l[i + d], l[i]];
    setList(l);
  };
  const g = "rounded-full border border-black/10 px-2.5 py-1 text-sm disabled:opacity-30 dark:border-white/15";
  return (
    <Sheet open={open} onClose={onClose} title={tr("menuEdit")}>
      <div className="space-y-2 pb-2">
        <p className="text-sm opacity-70">{tr("menuHint")}</p>
        {list.map((n, i) => (
          <div key={n.to} className={cn("flex items-center gap-2 rounded-2xl border border-black/10 p-2 dark:border-white/15", hidden.has(n.to) && "opacity-50")}>
            <span className="min-w-0 flex-1 truncate text-sm font-medium">{n.label} <span className="text-xs opacity-50">{n.to}</span></span>
            <button type="button" className={g} disabled={!i} onClick={() => move(i, -1)}>↑</button>
            <button type="button" className={g} disabled={i === list.length - 1} onClick={() => move(i, 1)}>↓</button>
            <button type="button" className={g + " min-w-20"} onClick={() => { const h = new Set(hidden); if (h.has(n.to)) h.delete(n.to); else h.add(n.to); setHidden(h); }}>{hidden.has(n.to) ? tr("hidden") : tr("shown")}</button>
          </div>
        ))}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="rounded-xl border px-4 py-2 text-sm" onClick={onClose}>{tr("cancel")}</button>
          <button type="button" className="rounded-xl bg-[var(--brand)] px-4 py-2 text-sm font-medium text-white" onClick={async () => { await save("nav.menu", { order: list.map((n) => n.to), hidden: [...hidden] }, { translated: false }); onClose(); }}>{tr("save")}</button>
        </div>
      </div>
    </Sheet>
  );
}

function EditBar({ nav, offset = 0 }: { nav: NavItem[]; offset?: number }) {
  const tr = useT();
  const { editMode, setEditMode, lang } = useContent();
  const [style, setStyle] = useState(false);
  const [menu, setMenu] = useState(false);
  const [pages, setPages] = useState(false);
  // Under the header, which sits under the announcement banner until it scrolls away.
  const [scrollY, setScrollY] = useState(0);
  useEffect(() => {
    const on = () => setScrollY(window.scrollY);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  if (!editMode) return null;
  return (
    <div style={{ "--eb": Math.max(0, offset - scrollY) + "px" } as CSSProperties} className="fixed inset-x-3 top-[calc(var(--safe-top,env(safe-area-inset-top))+4.5rem+var(--eb))] z-30 mx-auto flex max-w-4xl items-center justify-between gap-2 rounded-full bg-[var(--brand)] px-3 py-2 text-sm text-white shadow-lg md:top-[calc(5.75rem+var(--eb))] md:px-4">
      <span className="hidden min-w-0 truncate lg:inline">✎ {tr("editing")}</span>
      <div className="flex min-w-0 flex-1 items-center justify-between gap-1.5 overflow-x-auto lg:flex-none lg:justify-end [&>button]:shrink-0">
        <button type="button" onClick={() => setStyle(true)} className="flex items-center gap-1 rounded-full bg-white/20 px-3 py-1.5 font-medium">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22a10 10 0 1 1 10-10c0 2.5-2 3-3.5 3H16a2 2 0 0 0-1.5 3.3A2 2 0 0 1 12 22Z" /><circle cx="7.5" cy="10.5" r="1" /><circle cx="12" cy="7.5" r="1" /><circle cx="16.5" cy="10.5" r="1" /></svg>
          {lang === "fr" ? "Style" : lang === "nl" ? "Stijl" : "Style"}
        </button>
        {nav.length > 1 && (
          <button type="button" onClick={() => setMenu(true)} className="flex items-center gap-1 rounded-full bg-white/20 px-3 py-1.5 font-medium">
            <Menu className="size-4" /> {tr("menuEdit")}
          </button>
        )}
        <button type="button" onClick={() => setPages(true)} className="flex items-center gap-1 rounded-full bg-white/20 px-3 py-1.5 font-medium">
          + {tr("pages")}
        </button>
        <button type="button" onClick={() => setEditMode(false)} className="flex items-center gap-1 rounded-full bg-white/20 px-3 py-1.5 font-medium">
          <X className="size-4" /><span className="sr-only sm:not-sr-only">{tr("stopEdit")}</span>
        </button>
      </div>
      <StylePanel open={style} onClose={() => setStyle(false)} />
      <MenuEditor open={menu} onClose={() => setMenu(false)} nav={nav} />
      <PagesEditor open={pages} onClose={() => setPages(false)} nav={nav} />
    </div>
  );
}

// ------------------------------------------------------------------ footer

const SOCIAL_PATHS: Record<SocialLink["network"], string> = {
  facebook: "M14 8h3V4h-3c-2.8 0-4 1.8-4 4v2H8v4h2v8h4v-8h3l1-4h-4V8.5c0-.3.2-.5.5-.5Z",
  instagram: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.5-1.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z",
  linkedin: "M4 9h4v12H4zM6 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm4 6h4v1.7c.6-1 1.9-2 3.8-2 3.4 0 4.2 2.2 4.2 5.2V21h-4v-6.2c0-1.5-.3-2.8-1.9-2.8s-2.1 1.2-2.1 2.8V21h-4z",
  youtube: "M22 8.2c-.2-1.6-1-2.7-2.6-2.9C16.8 5 12 5 12 5s-4.8 0-7.4.3C3 5.5 2.2 6.6 2 8.2 1.8 9.8 1.8 12 1.8 12s0 2.2.2 3.8c.2 1.6 1 2.7 2.6 2.9 2.6.3 7.4.3 7.4.3s4.8 0 7.4-.3c1.6-.2 2.4-1.3 2.6-2.9.2-1.6.2-3.8.2-3.8s0-2.2-.2-3.8ZM10 15V9l5 3Z",
  tiktok: "M16 3c.4 2.3 1.9 3.8 4 4v3.2c-1.5 0-2.9-.4-4-1.2V15a6 6 0 1 1-6-6v3.3a2.7 2.7 0 1 0 2.7 2.7V3Z",
  whatsapp: "M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.4-.9-2.8-1.2-4.6-4.1-4.7-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.2.5.1.6-.1l.9-1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.8-.1 1.4Z",
  x: "M4 3h4.5l4 5.6L17.3 3H20l-6.2 7.4L21 21h-4.5l-4.4-6.1L7 21H4.3l6.6-7.8Z",
  pinterest: "M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.1-2 0-2.9l1.2-5s-.3-.6-.3-1.5c0-1.4.8-2.5 1.8-2.5.9 0 1.3.6 1.3 1.4 0 .9-.6 2.2-.9 3.4-.2 1 .5 1.9 1.6 1.9 1.9 0 3.3-2 3.3-4.9 0-2.5-1.8-4.3-4.4-4.3-3 0-4.8 2.3-4.8 4.6 0 .9.4 1.9.8 2.4l.1.4-.3 1.2c0 .2-.2.3-.4.2-1.3-.6-2.1-2.5-2.1-4.1 0-3.3 2.4-6.4 7-6.4 3.7 0 6.5 2.6 6.5 6.1 0 3.6-2.3 6.6-5.5 6.6-1.1 0-2.1-.6-2.4-1.2l-.7 2.5c-.2.9-.9 2.1-1.3 2.8A10 10 0 1 0 12 2Z",
};

function Social({ links }: { links: SocialLink[] }) {
  const tr = useT();
  if (!links.length) return null;
  return (
    <div className="flex flex-wrap gap-2" aria-label={tr("follow")}>
      {links.map((s) => (
        <a key={s.url} href={s.url} target="_blank" rel="noreferrer" aria-label={s.network} className="grid size-11 place-items-center rounded-full bg-black/5 text-neutral-700 transition hover:bg-[var(--brand)] hover:text-white dark:bg-white/10 dark:text-neutral-200">
          <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
            <path d={SOCIAL_PATHS[s.network]} />
          </svg>
        </a>
      ))}
    </div>
  );
}

function Footer({ columns, social, legalPages, newsletter, credit, extra }: { columns: FooterColumn[]; social: SocialLink[]; legalPages: LegalKind[]; newsletter: boolean; credit?: string; extra?: ReactNode }) {
  const tr = useT();
  const { supabase } = useContent();
  const contact = useContact();
  return (
    <footer className="mt-16 border-t border-black/5 bg-black/[0.02] pb-[calc(env(safe-area-inset-bottom)+6rem)] pt-12 md:pb-10 dark:border-white/10 dark:bg-white/[0.02]">
      <Container className="grid gap-10 md:grid-cols-[1.2fr_2fr]">
        <div className="space-y-4">
          <Logo />
          {brand.tagline && <p className="text-sm text-neutral-600 dark:text-neutral-400">{brand.tagline}</p>}
          <div className="space-y-1 text-sm text-neutral-700 dark:text-neutral-300">
            {contact.address && <p>{contact.address}</p>}
            {contact.phone && (
              <p>
                <a href={contact.phoneHref} className="hover:text-[var(--brand)]">
                  {contact.phone}
                </a>
              </p>
            )}
            {contact.email && (
              <p>
                <a href={contact.emailHref} className="break-all hover:text-[var(--brand)]">
                  {contact.email}
                </a>
              </p>
            )}
          </div>
          <Social links={social} />
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {columns.map((c) => (
            <div key={c.title} className="space-y-3">
              <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">{c.title}</p>
              <ul className="space-y-2 text-sm">
                {c.links.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="text-neutral-600 hover:text-[var(--brand)] dark:text-neutral-400">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {newsletter && supabase && (
            <div className="sm:col-span-2 lg:col-span-1">
              <NewsletterSignup supabase={supabase} />
            </div>
          )}
        </div>
      </Container>
      {extra && <Container className="mt-8">{extra}</Container>}
      <Container className="mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-black/5 pt-6 text-xs text-neutral-500 dark:border-white/10">
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <span>
            © {new Date().getFullYear()} {contact.name}
          </span>
          {legalPages.map((k) => (
            <Link key={k} to={LEGAL_PAGES[k].path} className="hover:text-[var(--brand)]">
              {LEGAL_PAGES[k].title}
            </Link>
          ))}
          <button type="button" className="hover:text-[var(--brand)]" onClick={() => window.dispatchEvent(new Event("usin:cookies"))}>
            {tr("cookies")}
          </button>
          {madeIn && <span>{madeIn}</span>}
        </div>
        {credit && <span>{credit}</span>}
      </Container>
    </footer>
  );
}

function CookieBanner({ privacyPath }: { privacyPath: string }) {
  const tr = useT();
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(getConsent() === null);
    const reopen = () => setShow(true);
    window.addEventListener("usin:cookies", reopen);
    return () => window.removeEventListener("usin:cookies", reopen);
  }, []);
  if (!show) return null;
  const choose = (measure: boolean) => {
    setConsent({ measure });
    setShow(false);
  };
  return (
    <div className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] z-50 mx-auto max-w-xl rounded-3xl border border-black/5 bg-[var(--brand-bg,#fff)] p-4 shadow-2xl md:bottom-6 dark:border-white/10 dark:bg-neutral-900">
      <p className="text-sm text-neutral-700 dark:text-neutral-300">
        {tr("cookieText")}{" "}
        <Link to={privacyPath} className="underline">
          {tr("privacy")}
        </Link>
      </p>
      <div className="mt-3 flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={() => choose(false)}>
          {tr("refuse")}
        </Button>
        <Button size="sm" onClick={() => choose(true)}>
          {tr("accept")}
        </Button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ pages: loading, errors, 404

function PageSkeleton() {
  return (
    <Container className="space-y-6 py-10">
      <Skeleton className="h-12 w-2/3" />
      <Skeleton className="h-6 w-full max-w-xl" />
      <div className="grid gap-6 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-56" />
        ))}
      </div>
    </Container>
  );
}

function ErrorView() {
  const tr = useT();
  return (
    <Container className="space-y-4 py-20 text-center">
      <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">{tr("errTitle")}</h1>
      <p className="text-neutral-600 dark:text-neutral-400">{tr("errText")}</p>
      <Button onClick={() => window.location.reload()}>{tr("reload")}</Button>
    </Container>
  );
}

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <ErrorView /> : this.props.children;
  }
}

/** Page for an unknown address: <Route path="*" element={<NotFound />} />. */
// ------------------------------------------------------------------ pages created from the site (edit mode → « Pages »)

export type SitePage = { slug: string; title: string; description?: string; menu?: boolean };
const RESERVED = /^(admin|gestion|compte|connexion|inscription|login|auth|api|assets|paiement|panier|commande|reset|mot-de-passe|sw\.js|robots\.txt|sitemap\.xml)$/;
const slugify = (x: string) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
function useSitePages(): SitePage[] {
  const { get } = useContent();
  const v = get("pages.custom");
  return Array.isArray(v) ? (v as SitePage[]).filter((p) => p && p.slug && p.title) : [];
}
/** A page created by the manager: its title, then its sections (bricks), all editable in edit mode. */
function SitePageView({ page }: { page: SitePage }) {
  useSeo({ title: page.title, description: page.description || undefined });
  // The site's title font, as on its other pages (remembered by the bricks).
  const [titleFont, setTitleFont] = useState<string | undefined>(undefined);
  useEffect(() => {
    try {
      setTitleFont(localStorage.getItem("usin:titleFont") ?? undefined);
    } catch {
      /* private mode */
    }
  }, []);
  return (
    <>
      <Container className="pb-2 pt-10 sm:pt-14">
        <h1 className="text-4xl font-semibold leading-tight text-neutral-900 sm:text-5xl dark:text-neutral-100" style={{ fontFamily: `var(--font-title, ${titleFont ?? "inherit"})` }}>{page.title}</h1>
        {page.description && <p className="mt-4 max-w-3xl text-lg text-neutral-700 dark:text-neutral-300">{page.description}</p>}
      </Container>
      <Sections k={`page.${page.slug}.sections`} items={[]} />
    </>
  );
}
function PagesEditor({ open, onClose, nav }: { open: boolean; onClose: () => void; nav: NavItem[] }) {
  const tr = useT();
  const { save, get } = useContent();
  const navigate = useNavigate();
  const pages = useSitePages();
  const [names, setNames] = useState<string[]>([]);
  const [d, setD] = useState({ title: "", slug: "", description: "", menu: true, model: "" });
  const [err, setErr] = useState("");
  useEffect(() => {
    if (open) void import("./blocks").then((m) => setNames(m.TEMPLATE_NAMES)).catch(() => setNames([]));
  }, [open]);
  const f = "w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-base text-neutral-900 dark:border-white/15 dark:bg-neutral-900 dark:text-neutral-100";
  const create = async () => {
    const slug = slugify(d.slug || d.title);
    if (!d.title.trim() || !slug) return setErr(tr("pageNeedTitle"));
    if (RESERVED.test(slug) || nav.some((n) => n.to === "/" + slug) || pages.some((p) => p.slug === slug)) return setErr(tr("pageTaken"));
    if (d.model) {
      const m = await import("./blocks");
      await save(`page.${slug}.sections`, m.templatePlan(d.model), { translated: false });
    }
    await save("pages.custom", [...pages, { slug, title: d.title.trim(), description: d.description.trim() || undefined, menu: d.menu }], { translated: false });
    setD({ title: "", slug: "", description: "", menu: true, model: "" });
    setErr("");
    onClose();
    navigate("/" + slug);
  };
  const update = (slug: string, patch: Partial<SitePage>) => save("pages.custom", pages.map((p) => (p.slug === slug ? { ...p, ...patch } : p)), { translated: false });
  return (
    <Sheet open={open} onClose={onClose} title={tr("pages")}>
      <div className="space-y-5 pb-2">
        {pages.length > 0 && (
          <div className="space-y-2">
            {pages.map((p) => (
              <div key={p.slug} className="flex flex-wrap items-center gap-2 rounded-2xl border border-black/10 p-2 dark:border-white/15">
                <Link to={"/" + p.slug} onClick={onClose} className="min-w-0 flex-1 truncate text-sm font-medium underline-offset-4 hover:underline">{p.title} <span className="text-xs opacity-50">/{p.slug}</span></Link>
                <label className="flex items-center gap-1.5 text-xs"><input type="checkbox" checked={Boolean(p.menu)} onChange={(e) => update(p.slug, { menu: e.target.checked })} /> {tr("inMenu")}</label>
                <button type="button" className="rounded-full border border-black/10 px-2.5 py-1 text-sm text-red-600 dark:border-white/15" onClick={async () => {
                  if (!window.confirm(tr("pageDelAsk").replace("{x}", p.title))) return;
                  await save("pages.custom", pages.filter((x) => x.slug !== p.slug), { translated: false });
                  if (get(`page.${p.slug}.sections`)) await save(`page.${p.slug}.sections`, null, { translated: false });
                }}>{tr("delete")}</button>
              </div>
            ))}
          </div>
        )}
        <div className="space-y-3 rounded-2xl border-2 border-dashed border-[var(--brand)]/40 p-3">
          <p className="text-sm font-semibold">{tr("newPage")}</p>
          <input className={f} placeholder={tr("pageTitle")} value={d.title} onChange={(e) => setD({ ...d, title: e.target.value, slug: d.slug && d.slug !== slugify(d.title) ? d.slug : slugify(e.target.value) })} />
          <label className="block space-y-1 text-sm"><span className="text-xs opacity-70">{tr("pageAddress")}</span><span className="flex items-center gap-1"><span className="opacity-60">/</span><input className={f} value={d.slug} onChange={(e) => setD({ ...d, slug: slugify(e.target.value) })} /></span></label>
          <textarea className={f + " min-h-20"} placeholder={tr("pageDesc")} maxLength={300} value={d.description} onChange={(e) => setD({ ...d, description: e.target.value })} />
          <div className="flex flex-wrap gap-1.5">
            {["", ...names].map((n) => <button key={n || "empty"} type="button" onClick={() => setD({ ...d, model: n })} className={cn("min-h-10 rounded-full border px-3 text-sm", d.model === n ? "border-[var(--brand)] bg-[var(--brand)] text-white" : "border-black/10 dark:border-white/15")}>{n || tr("emptyPage")}</button>)}
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={d.menu} onChange={(e) => setD({ ...d, menu: e.target.checked })} /> {tr("inMenu")}</label>
          {err && <p className="text-sm text-red-600">{err}</p>}
          <button type="button" className="rounded-xl bg-[var(--brand)] px-4 py-2 text-sm font-medium text-white" onClick={() => void create()}>{tr("createPage")}</button>
        </div>
      </div>
    </Sheet>
  );
}

export function NotFound() {
  const tr = useT();
  const { pathname } = useLocation();
  const page = useSitePages().find((p) => "/" + p.slug === pathname.replace(/\/$/, ""));
  if (page) return <SitePageView page={page} />;
  return <NotFoundView />;
}
function NotFoundView() {
  const tr = useT();
  useSeo({ title: tr("notFound"), noindex: true });
  return (
    <Container className="space-y-4 py-20 text-center">
      <p className="text-6xl font-semibold text-[var(--brand)]">404</p>
      <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">{tr("notFound")}</h1>
      <p className="text-neutral-600 dark:text-neutral-400">{tr("notFoundText")}</p>
      <ButtonLink to="/">{tr("home")}</ButtonLink>
    </Container>
  );
}

// ------------------------------------------------------------------ the frame

/**
 * The whole frame of the site around the routes (inside <BrowserRouter><ContentProvider>):
 * <SiteShell nav={[{ to: "/soins", label: "Soins", icon: <Sparkles />, description: "…" }, …]} primary={{ to: "/rendez-vous", label: "Prendre rendez-vous" }}
 *   tabs={[…3 to 5 phone tabs…]} footerColumns={[…]} social={[…]} legalPages={["mentions", "confidentialite", "cgv", "cgu"]} newsletter credit="Créé avec Usin"
 *   preload={[() => import("./pages/Blog"), …]}>
 *   <Routes>…</Routes>
 * </SiteShell>
 * overlayHero: the home page's first section goes under the floating header (its background only: the shell keeps its content below the bars).
 */
export function SiteShell({
  nav,
  primary,
  tabs = [],
  maxInBar = 4,
  footerColumns = [],
  social = [],
  legalPages = ["mentions", "confidentialite"],
  newsletter = false,
  credit,
  footerExtra,
  adminLinks,
  accountPath = "/compte",
  signInPath = "/connexion",
  overlayHero = false,
  preload = [],
  logo,
  logoCompact,
  footer,
  banner,
  announceLink,
  children,
}: {
  nav: NavItem[];
  primary?: NavItem;
  tabs?: TabItem[];
  maxInBar?: number;
  footerColumns?: FooterColumn[];
  social?: SocialLink[];
  legalPages?: LegalKind[];
  newsletter?: boolean;
  credit?: string;
  footerExtra?: ReactNode;
  adminLinks?: NavItem[];
  accountPath?: string;
  signInPath?: string;
  overlayHero?: boolean;
  preload?: (() => Promise<unknown>)[];
  /** The app's own logo (e.g. name in a script font) in the header; logoCompact for phones. */
  logo?: ReactNode;
  logoCompact?: ReactNode;
  /** The app's own footer, replacing the default one (keep the legal links and « Gérer les cookies »: window.dispatchEvent(new Event("usin:cookies"))). */
  footer?: ReactNode;
  /** A strip shown under the header (announcement…). */
  banner?: ReactNode;
  /** Link of the announcement banner kept under the older keys home.announce.* (until the manager edits it). */
  announceLink?: string;
  children: ReactNode;
}) {
  const tr = useT();
  const { pathname } = useLocation();
  const { supabase, get, editMode } = useContent();
  // Pages created from the site go into the menu when asked (then ordered like the others).
  const sitePages = useSitePages();
  const allNav = [...nav, ...sitePages.filter((p) => p.menu && !nav.some((n) => n.to === "/" + p.slug)).map((p) => ({ to: "/" + p.slug, label: p.title }))];
  nav = applyMenu(allNav, get("nav.menu") as MenuPlan | undefined);
  const ann = useAnnounce(announceLink);
  const [annEdit, setAnnEdit] = useState(false);
  const strip = annShown(ann) || editMode || Boolean(banner);
  usePreloadPages(preload);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  useEffect(() => {
    if (!supabase) return;
    completeGoogleSignIn(supabase).catch((e: Error) => toast(e.message, "error"));
  }, [supabase]);
  const admin = adminLinks ?? [
    { to: "/gestion", label: tr("manage"), icon: <LayoutGrid /> },
    { to: "/admin", label: tr("settings"), icon: <Settings /> },
  ];
  const underHeader = overlayHero && pathname === "/";
  // The banner (announcement, demo notice) opens the page above the floating bars, never hidden under them.
  const bannerRef = useRef<HTMLDivElement>(null);
  const [bannerH, setBannerH] = useState(0);
  useEffect(() => {
    const el = bannerRef.current;
    if (!el) return setBannerH(0);
    // Height of the banner itself (the safe-area padding above it is already in the bars' own top).
    const measure = () => setBannerH(el.offsetHeight - (parseFloat(getComputedStyle(el).paddingTop) || 0));
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    return () => ro.disconnect();
  }, [banner, strip]);
  return (
    <div className="flex min-h-[100dvh] flex-col">
      {strip && (
        <div ref={bannerRef} className="relative z-30 pt-[var(--safe-top,env(safe-area-inset-top))] md:pt-0">
          <AnnounceBar a={ann} onEdit={editMode ? () => setAnnEdit(true) : undefined} />
          {banner}
        </div>
      )}
      {editMode && <AnnounceEditor open={annEdit} onClose={() => setAnnEdit(false)} a={ann} />}
      <Header offset={bannerH} nav={nav} primary={primary} maxInBar={maxInBar} adminLinks={admin} accountPath={accountPath} signInPath={signInPath} logo={logo} logoCompact={logoCompact} />
      <EditBar nav={allNav} offset={bannerH} />
      <main
        className={cn(
          "flex-1",
          underHeader
            ? // The first section keeps its background under the bars, its content always starts below them.
              "[&>:first-child]:pt-[calc(var(--safe-top,env(safe-area-inset-top))+4.5rem)] md:[&>:first-child]:pt-24"
            : "pt-[calc(var(--safe-top,env(safe-area-inset-top))+4.5rem)] md:pt-24",
        )}
      >
        <Boundary key={pathname}>
          <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
        </Boundary>
      </main>
      {footer ?? <Footer columns={footerColumns} social={social} legalPages={legalPages} newsletter={newsletter} credit={credit} extra={footerExtra} />}
      <CookieBanner privacyPath={LEGAL_PAGES.confidentialite.path} />
      {tabs.length >= 3 && <TabBar items={tabs.slice(0, 5)} />}
      <UiRoot />
    </div>
  );
}
