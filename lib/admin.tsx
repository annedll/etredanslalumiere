// Injected by Usin (management console: layout, dashboard, data tables, texts, legal pages, administrators). Do not edit.
import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useContent, useData, invalidate } from "./content";
import { languages } from "./i18n";
import { AddressInput, Badge, Button, Card, Container, Dialog, EmptyState, Field, Input, Select, Skeleton, Stat, Switch, Tabs, Textarea, cn, confirmAction, setBadge, toast, useBadge, useUnsaved, canLeave, RichTextarea } from "./ui";
import { ImageEditor, uploadImage } from "./image-editor";
import { LEGAL_PAGES, legalCountry, legalDefaultText, type LegalKind } from "./legal";
import { useSeo } from "./seo";
import { env } from "./env";

const T: Record<string, Record<string, string>> = {
  fr: {
    seo: "Référencement Google",
    seoIntro:
      "Le titre et la description que Google affiche pour chaque page. Écrivez ce que vos clients tapent dans Google : votre activité et votre ville (ex. « Soins énergétiques à Bailleul »). Chaque page doit avoir les siens.",
    seoTitle: "Titre dans Google",
    seoDesc: "Description dans Google",
    seoReset: "Reprendre le texte d'origine",
    seoNone: "La liste des pages apparaît sur le site publié (après une publication).",
    seoTitleTip: "Idéal : 30 à 60 caractères",
    seoDescTip: "Idéal : 120 à 160 caractères",
    seoLive: "Appliqué tout de suite sur le site ; pris en compte par Google à son prochain passage.",
    add: "Ajouter",
    edit: "Modifier",
    del: "Supprimer",
    save: "Enregistrer",
    cancel: "Annuler",
    search: "Rechercher…",
    export: "Exporter",
    saved: "Enregistré ✓",
    undo: "Annuler",
    undone: "C'est annulé",
    leaveAsk: "Vos changements ne sont pas enregistrés. Fermer sans enregistrer ?",
    deleted: "Supprimé ✓",
    delAsk: "Supprimer cet élément ?",
    empty: "Aucun élément pour le moment",
    emptyHint: "Ajoutez le premier avec le bouton « Ajouter ».",
    required: "Champ obligatoire",
    yes: "Oui",
    no: "Non",
    image: "Choisir une image",
    visits7: "Visites (7 jours)",
    visits30: "Visites (30 jours)",
    resetStats: "Remettre les statistiques à zéro",
    resetAsk: "Effacer toutes les visites enregistrées ?",
    ownVisits: "Vos propres visites (aperçu, appareils où vous êtes connecté) ne sont pas comptées.",
    admins: "Administrateurs",
    adminAdd: "Ajouter un administrateur",
    adminEmail: "Email de la personne (elle crée son compte avec ce même email)",
    you: "vous",
    viewAs: "Voir en tant que",
    asAdmin: "Admin",
    asClient: "Client",
    asVisitor: "Visiteur",
    content: "Textes du site",
    reset: "Revenir au texte par défaut",
    legal: "Pages légales",
    menu: "Menu",
    wHome: "Tableau de bord",
    wAgenda: "Agenda",
    wMessages: "Messages",
    wClients: "Clients",
    wOffers: "Offres",
    wSite: "Mon site",
    wSettings: "Réglages",
    wPages: "Pages",
    wFront: "Accueil",
    wVisits14: "Visites des 14 derniers jours",
    wVisitsSum: "{a} sur 7 jours · {b} sur 30 jours",
    wTop: "Pages les plus vues (30 jours)",
    wNoVisits: "Pas encore de visites mesurées.",
  },
  en: {
    seo: "Google search",
    seoIntro: "The title and description Google shows for each page. Write what your customers type into Google: your activity and your town. Each page needs its own.",
    seoTitle: "Title in Google",
    seoDesc: "Description in Google",
    seoReset: "Back to the original text",
    seoNone: "The list of pages appears on the published site (after a publication).",
    seoTitleTip: "Best: 30 to 60 characters",
    seoDescTip: "Best: 120 to 160 characters",
    seoLive: "Applied on the site right away; taken into account by Google on its next visit.",
    add: "Add",
    edit: "Edit",
    del: "Delete",
    save: "Save",
    cancel: "Cancel",
    search: "Search…",
    export: "Export",
    saved: "Saved ✓",
    undo: "Undo",
    undone: "Undone",
    leaveAsk: "Your changes are not saved. Close without saving?",
    deleted: "Deleted ✓",
    delAsk: "Delete this item?",
    empty: "Nothing here yet",
    emptyHint: "Add the first one with the « Add » button.",
    required: "Required",
    yes: "Yes",
    no: "No",
    image: "Choose an image",
    visits7: "Visits (7 days)",
    visits30: "Visits (30 days)",
    resetStats: "Reset statistics",
    resetAsk: "Erase all recorded visits?",
    ownVisits: "Your own visits (preview, devices where you are signed in) are not counted.",
    admins: "Administrators",
    adminAdd: "Add an administrator",
    adminEmail: "Their email (they sign up with this same email)",
    you: "you",
    viewAs: "View as",
    asAdmin: "Admin",
    asClient: "Customer",
    asVisitor: "Visitor",
    content: "Site texts",
    reset: "Back to the default text",
    legal: "Legal pages",
    menu: "Menu",
    wHome: "Dashboard",
    wAgenda: "Calendar",
    wMessages: "Messages",
    wClients: "Clients",
    wOffers: "Offers",
    wSite: "My site",
    wSettings: "Settings",
    wPages: "Pages",
    wFront: "Home",
    wVisits14: "Visits in the last 14 days",
    wVisitsSum: "{a} in 7 days · {b} in 30 days",
    wTop: "Most viewed pages (30 days)",
    wNoVisits: "No visits measured yet.",
  },
  nl: {
    add: "Toevoegen",
    edit: "Bewerken",
    del: "Verwijderen",
    save: "Opslaan",
    cancel: "Annuleren",
    search: "Zoeken…",
    export: "Exporteren",
    saved: "Opgeslagen ✓",
    undo: "Ongedaan maken",
    undone: "Ongedaan gemaakt",
    leaveAsk: "Uw wijzigingen zijn niet opgeslagen. Sluiten zonder opslaan?",
    deleted: "Verwijderd ✓",
    delAsk: "Dit element verwijderen?",
    empty: "Nog niets",
    emptyHint: "Voeg het eerste toe met de knop « Toevoegen ».",
    required: "Verplicht",
    yes: "Ja",
    no: "Nee",
    image: "Afbeelding kiezen",
    visits7: "Bezoeken (7 dagen)",
    visits30: "Bezoeken (30 dagen)",
    resetStats: "Statistieken op nul zetten",
    resetAsk: "Alle geregistreerde bezoeken wissen?",
    ownVisits: "Je eigen bezoeken (voorbeeld, toestellen waarop je bent ingelogd) tellen niet mee.",
    admins: "Beheerders",
    adminAdd: "Beheerder toevoegen",
    adminEmail: "Hun e-mailadres (ze maken een account met hetzelfde adres)",
    you: "jij",
    viewAs: "Bekijken als",
    asAdmin: "Beheerder",
    asClient: "Klant",
    asVisitor: "Bezoeker",
    content: "Teksten van de site",
    reset: "Terug naar de standaardtekst",
    legal: "Juridische pagina's",
    menu: "Menu",
    wHome: "Overzicht",
    wAgenda: "Agenda",
    wMessages: "Berichten",
    wClients: "Klanten",
    wOffers: "Aanbod",
    wSite: "Mijn site",
    wSettings: "Instellingen",
    wPages: "Pagina's",
    wFront: "Home",
    wVisits14: "Bezoeken in de laatste 14 dagen",
    wVisitsSum: "{a} in 7 dagen · {b} in 30 dagen",
    wTop: "Meest bekeken pagina's (30 dagen)",
    wNoVisits: "Nog geen bezoeken gemeten.",
  },
};
function useT() {
  const { lang } = useContent();
  return (k: string) => (T[lang] ?? T.en)[k] ?? T.fr[k] ?? k;
}

// ------------------------------------------------------------------ layout

export type AdminSection = {
  id: string;
  label: string;
  icon?: ReactNode;
  element: ReactNode;
  badge?: number;
  /** Kept for older apps: the layout is the same for every section. */ wide?: boolean;
  /** Heading the section is listed under (« Activité », « Clients »…): a long menu stays easy to scan. */ group?: string;
};

const MENU_KEY = "usin:admin-menu";

/**
 * A management space: the same menu for every section (column on computers, which can be reduced to icons to give
 * the section more room — remembered on the device; scrollable pills on phones) and the chosen section.
 * The chosen section is kept in the address (?s=…) so a reload or a shared link opens the same place.
 * <AdminConsole title="Gestion" sections={[{ id: "dashboard", label: "Tableau de bord", icon: <Gauge />, element: <… /> }, …]} actions={…} />
 */
export function AdminConsole({
  title,
  sections: own,
  actions,
  seo = true,
}: {
  title: string;
  sections: AdminSection[];
  actions?: ReactNode;
  /** false on a second console (daily management): Google titles stay in one place. */ seo?: boolean;
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const tr = useT();
  // Every management space can write the Google titles of the pages (once, even if the app adds its own).
  const sections: AdminSection[] =
    !seo || own.some((s) => s.id === "seo")
      ? own
      : [
          ...own,
          {
            id: "seo",
            label: tr("seo"),
            icon: <SearchIcon />,
            element: <SeoEditor />,
            group: own[own.length - 1]?.group,
          },
        ];
  useSeo({ title, noindex: true });
  useAdminTranslation();
  const current = new URLSearchParams(location.search).get("s");
  const active = sections.find((s) => s.id === current) ?? sections[0];
  const [small, setSmall] = useState(() => {
    try {
      return localStorage.getItem(MENU_KEY) === "small";
    } catch {
      return false;
    }
  });
  const toggle = () => {
    setSmall(!small);
    try {
      localStorage.setItem(MENU_KEY, small ? "full" : "small");
    } catch {
      /* private mode */
    }
  };
  const go = (id: string) => {
    const params = new URLSearchParams(location.search);
    params.set("s", id);
    navigate(location.pathname + "?" + params.toString(), { replace: true });
    window.scrollTo({ top: 0 });
  };
  return (
    // A work tool: it uses the width of large screens (lists, mailbox, calendar), with comfortable margins.
    <Container className="py-6 sm:py-10 lg:px-8 xl:max-w-[110rem] 2xl:max-w-[128rem]">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl dark:text-neutral-100">{title}</h1>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      <div className={cn("grid gap-6 md:transition-[grid-template-columns] md:duration-200", small ? "md:grid-cols-[3rem_minmax(0,1fr)]" : "md:grid-cols-[15rem_minmax(0,1fr)] 2xl:grid-cols-[16rem_minmax(0,1fr)]")}>
        <nav
          aria-label={title}
          data-usin-admin-nav=""
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:sticky md:top-24 md:mx-0 md:max-h-[calc(100dvh-7rem)] md:flex-col md:gap-1 md:self-start md:overflow-y-auto md:overflow-x-visible md:px-0 md:pb-4"
        >
          {sections.map((s, i) => (
            <Fragment key={s.id}>
              {s.group && s.group !== sections[i - 1]?.group && (
                <p className={cn("hidden px-4 pb-1 pt-4 text-xs font-semibold uppercase tracking-wide text-neutral-500 first:pt-0 dark:text-neutral-400", small ? "md:hidden" : "md:block")}>
                  {s.group}
                </p>
              )}
              <button
                type="button"
                onClick={() => go(s.id)}
                title={small ? s.label : undefined}
                aria-label={s.badge ? `${s.label} (${s.badge})` : s.label}
                aria-current={s.id === active?.id ? "page" : undefined}
                className={cn(
                  "relative flex min-h-11 shrink-0 items-center gap-3 rounded-full px-4 text-sm font-medium transition md:min-h-10 md:rounded-2xl [&_svg]:size-5 [&_svg]:shrink-0",
                  small && "md:size-12 md:justify-center md:px-0",
                  s.id === active?.id
                    ? "bg-[var(--brand)]/10 text-[var(--brand)] dark:bg-white/10 dark:text-neutral-100"
                    : "text-neutral-600 hover:bg-black/5 dark:text-neutral-400 dark:hover:bg-white/5",
                )}
              >
                {s.icon}
                <span className={cn("whitespace-nowrap", small && "md:sr-only")}>{s.label}</span>
                {Boolean(s.badge) && (
                  <span
                    className={cn(
                      "ml-auto min-w-5 rounded-full bg-[var(--brand)] px-1.5 text-center text-xs leading-5 text-white",
                      small && "md:absolute md:right-0.5 md:top-0.5 md:ml-0 md:min-w-4 md:px-1 md:text-[10px] md:leading-4",
                    )}
                  >
                    {s.badge}
                  </span>
                )}
              </button>
            </Fragment>
          ))}
          <button
            type="button"
            onClick={toggle}
            title={small ? "Agrandir le menu" : "Réduire le menu"}
            aria-label={small ? "Agrandir le menu" : "Réduire le menu"}
            className={cn(
              "mt-3 hidden min-h-10 items-center gap-3 rounded-2xl px-4 text-sm text-neutral-500 transition hover:bg-black/5 md:flex dark:hover:bg-white/5",
              small && "md:size-12 md:justify-center md:px-0",
            )}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className={cn("size-5 shrink-0 transition-transform", small && "rotate-180")}
            >
              <rect width="18" height="18" x="3" y="3" rx="2" />
              <path d="M9 3v18" />
              <path d="m16 15-3-3 3-3" />
            </svg>
            {!small && <span>Réduire le menu</span>}
          </button>
        </nav>
        <div className="min-w-0">{active?.element}</div>
      </div>
    </Container>
  );
}

// ------------------------------------------------------------------ the manager's space (one place, five buttons)

/** The places of the manager's space; « home » is the dashboard, « settings » what rarely changes. */
export type WorkspacePlace = "home" | "agenda" | "messages" | "clients" | "offers" | "site" | "settings";
export type WorkspaceSection = Omit<AdminSection, "group" | "wide" | "icon"> & {
  place: WorkspacePlace;
  /** Former ids (?s=…) that must keep opening this section: links in emails and notifications. */ aliases?: string[];
};
const PLACE_KEYS: Record<WorkspacePlace, string> = { home: "wHome", agenda: "wAgenda", messages: "wMessages", clients: "wClients", offers: "wOffers", site: "wSite", settings: "wSettings" };

/**
 * The manager's space, inside <SiteShell workspace={…}> (which draws the menu): the sections of the place shown, as tabs.
 * <Workspace sections={[{ place: "home", id: "dash", label: "Tableau de bord", element: <Board /> },
 *   { place: "agenda", id: "agenda", label: "Calendrier", element: <BookingAgenda /> }, …]} />
 * Addresses: /gestion (dashboard), /gestion?p=clients, /gestion?p=clients&s=orders; an older ?s=orders still opens it.
 */
export function Workspace({ sections: own, path = "/gestion" }: { sections: WorkspaceSection[]; path?: string }) {
  const location = useLocation();
  const navigate = useNavigate();
  const tr = useT();
  const sections: WorkspaceSection[] = own.some((s) => s.id === "seo") ? own : [...own, { place: "site", id: "seo", label: "Google", element: <SeoEditor /> }];
  const params = new URLSearchParams(location.search);
  const p = params.get("p") as WorkspacePlace | null;
  const s = params.get("s");
  const asked = s ? sections.find((x) => (x.id === s && (!p || x.place === p)) || x.aliases?.includes(s)) ?? sections.find((x) => x.id === s) : undefined;
  const place: WorkspacePlace = asked?.place ?? (p && sections.some((x) => x.place === p) ? p : "home");
  const tabs = sections.filter((x) => x.place === place);
  const active = asked ?? tabs[0];
  const title = tr(PLACE_KEYS[place]);
  useSeo({ title, noindex: true });
  useAdminTranslation();
  // One address per place: the menu knows where we are, a former address becomes the new one.
  const want = place === "home" ? null : place;
  useEffect(() => {
    if (location.pathname === path && p === want && (!s || s === active?.id)) return;
    const q = new URLSearchParams(location.search);
    if (want) q.set("p", want);
    else q.delete("p");
    if (s && active && want) q.set("s", active.id);
    else q.delete("s");
    navigate(path + (q.size ? "?" + q.toString() : ""), { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.search]);
  const go = async (id: string) => {
    if (id === active?.id || !(await canLeave())) return;
    navigate(`${path}?p=${place}&s=${id}`);
    window.scrollTo({ top: 0 });
  };
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    bar.current?.querySelector("[aria-selected=true]")?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [active?.id]);
  return (
    <Container className="py-5 sm:py-8 lg:px-8 xl:max-w-[110rem] 2xl:max-w-[128rem]">
      <h1 className="mb-4 text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl dark:text-neutral-100">{title}</h1>
      {(tabs.length > 1 || place === "site") && (
        <div ref={bar} role="tablist" aria-label={title} data-usin-admin-nav="" className="-mx-4 mb-6 flex gap-1 overflow-x-auto border-b border-black/10 px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 dark:border-white/10">
          {place === "site" && <WorkspaceTab label={tr("wPages")} on={false} onClick={() => window.dispatchEvent(new Event("usin:site"))} />}
          {tabs.map((x) => <WorkspaceTab key={x.id} label={x.label} badge={x.badge} on={x.id === active?.id} onClick={() => void go(x.id)} />)}
        </div>
      )}
      <div key={active?.id} className="min-w-0">{active?.element}</div>
    </Container>
  );
}
/** One tab of a place (the same look on the site being edited). */
export function WorkspaceTab({ label, on, onClick, badge }: { label: string; on: boolean; onClick: () => void; badge?: number }) {
  return (
    <button type="button" role="tab" aria-selected={on} onClick={onClick} className={cn("-mb-px flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap border-b-[3px] px-3 text-[15px] font-medium transition", on ? "border-[var(--brand)] text-[var(--brand)] dark:text-neutral-100" : "border-transparent text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white")}>
      {label}
      {Boolean(badge) && <span className="min-w-5 rounded-full bg-red-600 px-1.5 text-center text-xs font-semibold leading-5 text-white">{badge}</span>}
    </button>
  );
}

/**
 * The visits of the site for the dashboard: 7 and 30 days, the last 14 days as bars, the pages seen the most, reset.
 * names: how to call a page from its address (default: the address made readable).
 */
export function VisitsBoard({ names }: { names?: (path: string) => string }) {
  const tr = useT();
  const { supabase, lang } = useContent();
  const { data } = useData<{ path: string; created_at: string }[]>("admin:visits:rows", async () => {
    const since = new Date(Date.now() - 30 * 86_400_000).toISOString();
    const out: { path: string; created_at: string }[] = [];
    // The database gives at most 1000 lines at a time.
    for (let i = 0; i < 20; i++) {
      const r = await supabase!.from("page_views").select("path, created_at").gte("created_at", since).order("created_at", { ascending: false }).range(i * 1000, i * 1000 + 999);
      if (r.error) return { data: out, error: i ? null : r.error };
      out.push(...((r.data ?? []) as { path: string; created_at: string }[]));
      if ((r.data ?? []).length < 1000) break;
    }
    return { data: out, error: null };
  });
  if (!data) return <Skeleton className="h-56" />;
  const nameOf = names ?? ((p: string) => (p === "/" ? tr("wFront") : decodeURIComponent(p.split("/").filter(Boolean).pop() ?? p).replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase())));
  const day = (d: Date) => d.toLocaleDateString("en-CA");
  const days = Array.from({ length: 14 }, (_, i) => new Date(Date.now() - (13 - i) * 86_400_000));
  const per = new Map<string, number>();
  const pages = new Map<string, number>();
  const week = Date.now() - 7 * 86_400_000;
  let n7 = 0;
  for (const v of data) {
    const at = new Date(v.created_at);
    per.set(day(at), (per.get(day(at)) ?? 0) + 1);
    const n = nameOf(v.path);
    pages.set(n, (pages.get(n) ?? 0) + 1);
    if (+at >= week) n7++;
  }
  const top = [...pages].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const max = Math.max(1, ...days.map((d) => per.get(day(d)) ?? 0));
  const h = "font-semibold text-neutral-900 dark:text-neutral-100";
  return (
    <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
      <Card className="space-y-4 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className={h}>{tr("wVisits14")}</h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">{tr("wVisitsSum").replace("{a}", String(n7)).replace("{b}", String(data.length))}</p>
        </div>
        <div className="flex h-36 items-end gap-1.5">
          {days.map((d) => {
            const n = per.get(day(d)) ?? 0;
            const text = d.toLocaleDateString(lang, { weekday: "short", day: "numeric", month: "short" }) + " : " + n;
            return (
              <div key={day(d)} title={text} aria-label={text} role="img" className="group relative flex h-full flex-1 items-end">
                <div className="w-full rounded-t bg-[var(--brand)] transition group-hover:opacity-70" style={{ height: n ? Math.max(4, (100 * n) / max) + "%" : "2px", opacity: n ? undefined : 0.25 }} />
                <span className="pointer-events-none absolute -top-1 left-1/2 hidden -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-neutral-900 px-2 py-1 text-xs text-white group-hover:block">{text}</span>
              </div>
            );
          })}
        </div>
        <div className="flex justify-between text-xs text-neutral-500"><span>{days[0].toLocaleDateString(lang, { day: "numeric", month: "short" })}</span><span>{days[13].toLocaleDateString(lang, { day: "numeric", month: "short" })}</span></div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
          <span className="min-w-0 flex-1 basis-60">{tr("ownVisits")}</span>
          <Button variant="ghost" size="sm" onClick={async () => {
            if (!supabase || !(await confirmAction(tr("resetAsk")))) return;
            const { error } = await supabase.from("page_views").delete().gte("created_at", "1970-01-01");
            if (error) return toast(error.message, "error");
            invalidate("admin:visits");
            toast(tr("saved"));
          }}>{tr("resetStats")}</Button>
        </div>
      </Card>
      <Card className="space-y-3 p-5">
        <h2 className={h}>{tr("wTop")}</h2>
        {top.length ? top.map(([name, n]) => (
          <div key={name} className="flex justify-between gap-3 text-sm text-neutral-800 dark:text-neutral-200"><span className="min-w-0 truncate">{name}</span><span className="shrink-0 font-semibold">{n}</span></div>
        )) : <p className="text-sm text-neutral-500">{tr("wNoVisits")}</p>}
      </Card>
    </div>
  );
}

// ------------------------------------------------------------------ management spaces in every language

/*
 * The texts of the management spaces are written once, in the main language, right in the code. At each publication
 * Usin translates them (table usin_admin_i18n); here they are shown in the language chosen with the globe. Only texts
 * that are exactly a text of the code are replaced: customers' names, messages and emails are never touched (and
 * anything inside translate="no" is skipped).
 */
type AdminDict = {
  exact: Map<string, string>;
  patterns: { re: RegExp; to: string }[];
};
const adminDicts = new Map<string, Promise<AdminDict | null>>();
const ATTRS = ["placeholder", "title", "aria-label"] as const;

function loadAdminDict(supabase: NonNullable<ReturnType<typeof useContent>["supabase"]>, lang: string) {
  let p = adminDicts.get(lang);
  if (!p) {
    p = Promise.resolve(supabase.from("usin_admin_i18n").select("dict").eq("lang", lang).maybeSingle())
      .then(({ data }) => {
        const dict = ((data as { dict?: Record<string, string> } | null)?.dict ?? {}) as Record<string, string>;
        const exact = new Map<string, string>();
        const patterns: AdminDict["patterns"] = [];
        for (const [src, to] of Object.entries(dict)) {
          if (typeof to !== "string" || !to.trim() || to === src) continue;
          if (/\{\d\}/.test(src)) {
            const re = new RegExp("^" + src.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\\?\{(\d)\\?\}/g, "(?<v$1>.+?)") + "$");
            patterns.push({ re, to });
          } else exact.set(src, to);
        }
        return { exact, patterns };
      })
      .catch(() => null);
    adminDicts.set(lang, p);
  }
  return p;
}

function translateText(d: AdminDict, text: string): string | null {
  const core = text.trim();
  if (!core || !/\p{L}/u.test(core)) return null;
  const norm = core.replace(/\s+/g, " ");
  let to = d.exact.get(norm);
  if (!to)
    for (const p of d.patterns) {
      const m = norm.match(p.re);
      if (m) {
        to = p.to.replace(/\{(\d)\}/g, (_, i) => m.groups?.["v" + i] ?? "");
        break;
      }
    }
  if (!to) return null;
  const lead = text.match(/^\s*/)?.[0] ?? "";
  const tail = text.match(/\s*$/)?.[0] ?? "";
  return lead + to + tail;
}

/** Shows the management space in the visitor's language while it is open (texts, placeholders, tooltips, dialogs). */
function useAdminTranslation() {
  const { supabase, lang } = useContent();
  useEffect(() => {
    const main = languages[0] ?? "";
    const originals = new WeakMap<Node, string>();
    const shown = new Set<Text>();
    const attrOriginals = new WeakMap<Element, Record<string, string>>();
    const touched = new Set<Element>();
    let dict: AdminDict | null = null;
    let busy = false;
    const skip = (el: Element | null) => Boolean(el?.closest('script,style,textarea,code,[translate="no"],[contenteditable="true"],iframe'));
    const doText = (n: Text) => {
      if (!dict || skip(n.parentElement)) return;
      const value = n.nodeValue ?? "";
      const known = originals.get(n);
      // React wrote a new text since: it becomes the original.
      const source = known !== undefined && value === translateText(dict, known) ? known : value;
      const to = translateText(dict, source);
      if (to && to !== value) {
        originals.set(n, source);
        shown.add(n);
        n.nodeValue = to;
      }
    };
    // « Demandes à traiter ({n}) » is several text nodes for React: the sentence is translated as a whole.
    const groupOriginal = new WeakMap<Text, string>();
    const groupSet = new WeakMap<Text, string>();
    const doGroup = (el: Element | null) => {
      if (!dict || !el || skip(el)) return;
      const nodes = Array.from(el.childNodes);
      if (nodes.length < 2 || nodes.length > 7 || !nodes.every((n) => n.nodeType === Node.TEXT_NODE)) return;
      const texts = nodes as Text[];
      const shownValues = texts.map((n) => n.nodeValue ?? "");
      // A node still showing what was put there keeps its original; a node React changed since brings its new text.
      const sources = texts.map((n, i) => (groupSet.has(n) && groupSet.get(n) === shownValues[i] ? (groupOriginal.get(n) ?? shownValues[i]) : shownValues[i]));
      const to = translateText(dict, sources.join(""));
      if (!to || to === shownValues.join("")) return;
      texts.forEach((n, i) => {
        groupOriginal.set(n, sources[i]);
        shown.add(n);
        originals.set(n, sources[i]);
        n.nodeValue = i === 0 ? to : "";
        groupSet.set(n, n.nodeValue);
      });
    };
    const doEl = (el: Element) => {
      if (!dict || skip(el)) return;
      doGroup(el);
      for (const a of ATTRS) {
        const v = el.getAttribute(a);
        if (!v) continue;
        const saved = attrOriginals.get(el) ?? {};
        const source = saved[a] !== undefined && translateText(dict, saved[a]) === v ? saved[a] : v;
        const to = translateText(dict, source);
        if (to && to !== v) {
          attrOriginals.set(el, { ...saved, [a]: source });
          touched.add(el);
          el.setAttribute(a, to);
        }
      }
    };
    const walk = (root: Node) => {
      if (root.nodeType === Node.TEXT_NODE) return doText(root as Text);
      if (root.nodeType !== Node.ELEMENT_NODE) return;
      doEl(root as Element);
      const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      for (let n = it.nextNode(); n; n = it.nextNode()) n.nodeType === Node.TEXT_NODE ? doText(n as Text) : doEl(n as Element);
    };
    const observer = new MutationObserver((list) => {
      if (busy) return;
      busy = true;
      for (const m of list) {
        if (m.type === "characterData") {
          doText(m.target as Text);
          doGroup((m.target as Text).parentElement);
        } else if (m.type === "attributes") doEl(m.target as Element);
        else m.addedNodes.forEach(walk);
      }
      observer.takeRecords();
      busy = false;
    });
    let alive = true;
    if (supabase && lang && main && lang !== main)
      void loadAdminDict(supabase, lang).then((d) => {
        if (!alive || !d) return;
        dict = d;
        walk(document.body);
        observer.observe(document.body, {
          subtree: true,
          childList: true,
          characterData: true,
          attributes: true,
          attributeFilter: [...ATTRS],
        });
      });
    return () => {
      alive = false;
      observer.disconnect();
      // Back to the original texts (other language chosen, or the management space closed).
      for (const n of shown) {
        const o = originals.get(n);
        if (o === undefined || !dict) continue;
        if (groupOriginal.has(n) || n.nodeValue === translateText(dict, o)) n.nodeValue = o;
      }
      for (const el of touched) {
        const saved = attrOriginals.get(el);
        if (saved) for (const [a, v] of Object.entries(saved)) el.setAttribute(a, v);
      }
    };
  }, [supabase, lang]);
}

/** Title of a section, with its actions on the right. */
export function SectionTitle({ title, hint, children }: { title: string; hint?: string; children?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">{title}</h2>
        {hint && <p className="text-sm text-neutral-600 dark:text-neutral-400">{hint}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

// ------------------------------------------------------------------ data tables

export type ColumnType = "text" | "textarea" | "number" | "money" | "date" | "datetime" | "boolean" | "select" | "multi" | "image" | "slug" | "email" | "url" | "tags" | "address";
export type Column = {
  key: string;
  label: string;
  type?: ColumnType;
  /** select / multi (several choices, stored as a list): the choices. */
  options?: { value: string; label: string }[];
  required?: boolean;
  /** Shown in the list (default: the first three columns). */
  list?: boolean;
  /** Hidden in the form (computed column, id…). */
  readOnly?: boolean;
  hint?: string;
  /** slug: the column it is made from (default "title"). */
  from?: string;
  /** select: choices that depend on the other fields being edited (e.g. the prices of the chosen offer).
   * A choice that no longer fits is cleared; a single choice is picked automatically. */
  optionsFor?: (row: Row) => { value: string; label: string }[];
  /** select: text of the empty choice (default « — »), e.g. « Au choix du client ». */
  emptyLabel?: string;
  /** Title of the part of the form this field starts (« Présentation », « Réservation »…). */
  section?: string;
  /** Shown only when it makes sense, e.g. (r) => r.kind === "physical". */
  showIf?: (row: Row) => boolean;
  /** Something under the field (e.g. « + Nouveau lieu »), able to change its value. */
  below?: (value: any, set: (v: any) => void) => ReactNode;
  /** A field of its own instead of the usual one (it can change the other columns of the row too). */
  input?: (value: any, set: (v: any) => void, row: Row, setRow: (r: Row) => void) => ReactNode;
  /** textarea: a long text shown with its titles, bullets, indents and bold (RichText): toolbar and preview. */
  rich?: boolean;
  /** Saved with the row, changed by another field, never shown as a field. */
  silent?: boolean;
};

type Row = Record<string, any>;

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);

function display(col: Column, value: any, lang: string, tr: (k: string) => string): ReactNode {
  if (value === null || value === undefined || value === "") return <span className="text-neutral-400">—</span>;
  switch (col.type) {
    case "money":
      return new Intl.NumberFormat(lang, {
        style: "currency",
        currency: "EUR",
      }).format(Number(value) / 100);
    case "date":
      return new Intl.DateTimeFormat(lang, { dateStyle: "medium" }).format(new Date(value));
    case "datetime":
      return new Intl.DateTimeFormat(lang, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(value));
    case "boolean":
      return value ? <Badge tone="success">{tr("yes")}</Badge> : <Badge tone="neutral">{tr("no")}</Badge>;
    case "select":
      return col.options?.find((o) => String(o.value) === String(value))?.label ?? String(value);
    case "image":
      return <img src={String(value)} alt="" loading="lazy" className="size-12 rounded-xl object-cover" />;
    case "tags":
      return Array.isArray(value) ? value.join(", ") : String(value);
    case "multi":
      return (Array.isArray(value) ? value : [value]).map((v) => col.options?.find((o) => String(o.value) === String(v))?.label ?? String(v)).join(", ");
    default:
      return <span className="line-clamp-2">{String(value)}</span>;
  }
}

const toInput = (col: Column, v: any) => {
  if (v === null || v === undefined) return col.type === "boolean" ? false : "";
  if (col.type === "money") return String(Number(v) / 100);
  if (col.type === "datetime") return new Date(v).toISOString().slice(0, 16);
  if (col.type === "date") return String(v).slice(0, 10);
  if (col.type === "tags") return Array.isArray(v) ? v.join(", ") : String(v);
  return v;
};
const isEmptyValue = (v: any) => v === "" || v === null || v === undefined || (Array.isArray(v) && !v.length);
const fromInput = (col: Column, v: any) => {
  if (col.type === "boolean") return Boolean(v);
  if (col.type === "multi") return Array.isArray(v) ? v : [];
  if (v === "" || v === undefined) return null;
  if (col.type === "money") return Math.round(Number(String(v).replace(",", ".")) * 100);
  if (col.type === "number") return Number(String(v).replace(",", "."));
  if (col.type === "datetime") return new Date(v).toISOString();
  if (col.type === "tags")
    return String(v)
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
  return v;
};

function ImageField({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const tr = useT();
  const { supabase } = useContent();
  const [open, setOpen] = useState(false);
  return (
    <div className="flex items-center gap-3">
      {value && <img src={value} alt="" className="size-16 rounded-2xl object-cover" />}
      <Button variant="outline" size="sm" onClick={() => setOpen(true)} disabled={!supabase}>
        {tr("image")}
      </Button>
      {supabase && (
        <ImageEditor
          open={open}
          onClose={() => setOpen(false)}
          aspect={4 / 3}
          onSave={async ({ blob }) => {
            onChange(await uploadImage(supabase, blob));
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}

/** Fields that need the full width of a wide window (texts, images, choices, addresses). */
const LONG_FIELD = (c: Column) => Boolean(c.input) || ["textarea", "image", "multi", "address"].includes(c.type ?? "");

function RowForm({ columns, row, onChange, wide, insert }: { columns: Column[]; row: Row; onChange: (r: Row) => void; wide?: boolean; insert?: { before: string; node: ReactNode } }) {
  const tr = useT();
  const shown = columns.filter((c) => !c.readOnly && !c.silent && (!c.showIf || c.showIf(row)));
  return (
    <div className={wide ? "grid grid-cols-1 gap-4 md:grid-cols-2" : "space-y-4"}>
      {shown
        .map((c) => {
          // A part of the form starts here: its title (and a block given by the page, e.g. the prices, just before).
          const head = c.section ? (
            <Fragment key={"s-" + c.key}>
              {insert && insert.before === c.section && <div className={cn(wide && "md:col-span-2")}>{insert.node}</div>}
              <p className={cn("border-t border-black/5 pt-4 text-xs font-semibold uppercase tracking-[0.14em] text-neutral-500 first:border-0 first:pt-0 dark:border-white/10", wide && "md:col-span-2")}>{c.section}</p>
            </Fragment>
          ) : null;
          return [head, field(c)];
        })
        .flat()}
      {columns.some((c) => c.required) && <p className={cn("text-xs text-neutral-500", wide && "md:col-span-2")}>* {tr("required")}</p>}
    </div>
  );
  function field(c: Column) {
          const v = row[c.key];
          const set = (val: any) => {
            const next = { ...row, [c.key]: val };
            const slugCol = columns.find((x) => x.type === "slug" && (x.from ?? "title") === c.key);
            if (slugCol && (!row[slugCol.key] || row[slugCol.key] === slugify(String(row[c.key] ?? "")))) next[slugCol.key] = slugify(String(val));
            // Dependent choices (e.g. prices of the chosen offer): cleared when they no longer fit, picked when only one.
            for (const d of columns) {
              if (!d.optionsFor || d.key === c.key) continue;
              const opts = d.optionsFor(next);
              const cur = next[d.key];
              if (cur && !opts.some((o) => String(o.value) === String(cur))) next[d.key] = opts.length === 1 ? opts[0].value : null;
              else if (!cur && opts.length === 1) next[d.key] = opts[0].value;
            }
            onChange(next);
          };
          const span = wide && (LONG_FIELD(c) || c.type === "boolean") ? "md:col-span-2" : undefined;
          if (c.type === "boolean")
            return (
              <div key={c.key} className={span}>
                <Switch label={c.label} checked={Boolean(v)} onChange={set} />
              </div>
            );
          if (c.rich)
            return (
              <div key={c.key} className={cn("min-w-0 space-y-1.5", span)}>
                <span className="block text-sm font-medium text-neutral-800 dark:text-neutral-200">{c.label}</span>
                <RichTextarea label={c.label} rows={wide ? 10 : 6} value={v ?? ""} onChange={set} />
                {c.hint && <span className="block text-xs text-neutral-500">{c.hint}</span>}
              </div>
            );
          if (c.input)
            return (
              <div key={c.key} role="group" aria-label={c.label} className={cn("min-w-0 space-y-1.5", span)}>
                <span className="block text-sm font-medium text-neutral-800 dark:text-neutral-200">{c.label}</span>
                {c.input(v, set, row, onChange)}
                {c.hint && <span className="block text-xs text-neutral-500">{c.hint}</span>}
                {c.below && c.below(v, set)}
              </div>
            );
          return (
            <div key={c.key} className={cn("min-w-0", span)}>
            <Field label={c.label + (c.required ? " *" : "")} hint={c.hint} className={c.below ? "!h-auto" : undefined}>
              {c.type === "textarea" ? (
                <Textarea value={v ?? ""} onChange={(e) => set(e.target.value)} rows={wide ? 10 : undefined} />
              ) : c.type === "address" ? (
                <AddressInput value={v ?? ""} onChange={(x) => set(x)} />
              ) : c.type === "select" ? (
                <Select value={v ?? ""} onChange={(e) => set(e.target.value || (c.optionsFor ? null : ""))}>
                  <option value="">{c.emptyLabel ?? "—"}</option>
                  {/* A value no longer in the list (renamed place, old choice…) stays shown and kept. */}
                  {v && !(c.optionsFor ? c.optionsFor(row) : c.options)?.some((o) => String(o.value) === String(v)) && <option value={String(v)}>{String(v)}</option>}
                  {(c.optionsFor ? c.optionsFor(row) : c.options)?.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              ) : c.type === "multi" ? (
                <div className="flex flex-wrap gap-2">
                  {/* A chosen value no longer in the list stays shown, so it is never lost by surprise. */}
                  {[...(c.options ?? []), ...(Array.isArray(v) ? v : []).filter((x: string) => !c.options?.some((o) => o.value === x)).map((x: string) => ({ value: x, label: x }))].map((o) => {
                    const list: string[] = Array.isArray(v) ? v : [];
                    const on = list.includes(o.value);
                    return (
                      <button
                        key={o.value}
                        type="button"
                        aria-pressed={on}
                        onClick={() => set(on ? list.filter((x) => x !== o.value) : [...list, o.value])}
                        className={cn(
                          "min-h-10 rounded-full border px-4 text-sm font-medium transition",
                          on ? "border-transparent bg-[var(--brand)] text-white" : "border-neutral-300 text-neutral-700 dark:border-neutral-700 dark:text-neutral-300",
                        )}
                      >
                        {o.label}
                      </button>
                    );
                  })}
                </div>
              ) : c.type === "image" ? (
                <ImageField value={v ?? ""} onChange={set} />
              ) : (
                <Input
                  value={v ?? ""}
                  onChange={(e) => set(e.target.value)}
                  inputMode={c.type === "money" || c.type === "number" ? "decimal" : undefined}
                  type={c.type === "date" ? "date" : c.type === "datetime" ? "datetime-local" : c.type === "email" ? "email" : c.type === "url" ? "url" : "text"}
                  placeholder={c.type === "tags" ? "a, b, c" : undefined}
                />
              )}
            </Field>
            {c.below && <div className="mt-2">{c.below(v, set)}</div>}
            </div>
          );
  }
}

/**
 * Complete management of a database table: list (cards on phones), search, add / edit in a window, delete with
 * confirmation, CSV export. The public pages reading it with useData(table, …) refresh automatically.
 * <CrudTable table="posts" title="Articles du blog" columns={[{ key: "title", label: "Titre", required: true }, { key: "slug", label: "Adresse", type: "slug" }, …]} orderBy="published_at" />
 */
export function CrudTable({
  table,
  title,
  hint,
  columns,
  orderBy = "created_at",
  ascending = false,
  select = "*",
  defaults = {},
  filter,
  where,
  label,
  actions,
  noCreate,
  noDelete,
  limit = 500,
  addLabel,
  nouns,
  extra,
  afterSave,
  onChange,
  openRow,
  onClosed,
  windowOnly,
  undoSave,
  canDelete,
}: {
  table: string;
  title: string;
  hint?: string;
  columns: Column[];
  orderBy?: string;
  ascending?: boolean;
  select?: string;
  defaults?: Row;
  /** Narrows the rows, e.g. (q) => q.eq("kind", "atelier"). */
  filter?: (q: any) => any;
  /** Rows of one parent only, e.g. where={{ offering_id: offer.id }} (new rows get these values too). */
  where?: Record<string, string | number | boolean>;
  /** Main line of each row (default: the first column), e.g. (r) => r.offering?.title + " · " + r.email. */
  label?: (row: Row) => ReactNode;
  /** Buttons of each row (business actions): (row, reload) => <Button …/>. */
  actions?: (row: Row, reload: () => void) => ReactNode;
  /** Rows created elsewhere (bookings, messages…): no « Add » button, the window only edits. */
  noCreate?: boolean;
  /** Records that must be kept (gift cards, payments…): no « Supprimer » button. */
  noDelete?: boolean;
  limit?: number;
  /** Text of the add button, e.g. « Nouvelle prestation ». */
  addLabel?: string;
  /** Window titles: { add: "Nouvelle prestation", edit: "Modifier la prestation" }. */
  nouns?: { add: string; edit: string };
  /** A block of the window that is not a column (e.g. the prices of a service), placed before a section of the form. */
  extra?: { before: string; node: (row: Row) => ReactNode };
  /** After the row is saved (its id known): saves what `extra` edits. Returns an error text, or null. */
  afterSave?: (saved: Row, created: boolean, before?: Row) => Promise<string | null>;
  /** Opens this row by itself once loaded, e.g. (r) => r.slug === "reiki". */
  openRow?: (row: Row) => boolean;
  /** The window was closed (saved or not). */
  onClosed?: () => void;
  /** Only the window, no list: one row edited from another page (with openRow). */
  windowOnly?: boolean;
  /** « Annuler » after a change: puts back what `extra` edits (the columns are put back here). */
  undoSave?: (before: Row) => Promise<string | null>;
  /** Why this row can't be deleted (a sentence), or null. */
  canDelete?: (row: Row) => Promise<string | null> | string | null;
  /** After any save or deletion, e.g. to refresh counts shown elsewhere on the page. */
  onChange?: () => void;
}) {
  const tr = useT();
  const { supabase, lang } = useContent();
  const key = "admin:" + table + ":" + (filter ? filter.toString() : "") + (where ? JSON.stringify(where) : "");
  const { data, loading, error } = useData<Row[]>(key, () => {
    let q: any = supabase!.from(table).select(select);
    for (const [k, v] of Object.entries(where ?? {})) q = q.eq(k, v);
    if (filter) q = filter(q);
    return q.order(orderBy, { ascending }).limit(limit);
  });
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Row | null>(null);
  const [busy, setBusy] = useState(false);
  const opened = useRef<string>("");
  const changed = Boolean(editing) && JSON.stringify(editing) !== opened.current;
  useUnsaved(changed);
  const listCols = columns.filter((c) => c.list).length ? columns.filter((c) => c.list) : columns.filter((c) => !c.readOnly).slice(0, 3);
  const thumb = listCols.find((c) => c.type === "image");
  const textCols = listCols.filter((c) => c !== thumb);
  const mainCol = label ? undefined : textCols[0];
  const details = label ? textCols : textCols.slice(1);
  const rows = useMemo(() => {
    const all = data ?? [];
    const q = query.trim().toLowerCase();
    return q
      ? all.filter((r) =>
          columns.some((c) =>
            String(r[c.key] ?? "")
              .toLowerCase()
              .includes(q),
          ),
        )
      : all;
  }, [data, query, columns]);

  const refresh = () => {
    invalidate("admin:" + table);
    invalidate(table);
    onChange?.();
  };
  const save = async () => {
    if (!supabase || !editing) return;
    const missing = columns.find((c) => c.required && !c.readOnly && isEmptyValue(editing[c.key]));
    if (missing) return toast(missing.label + " : " + tr("required"), "error");
    const payload: Row = {};
    for (const c of columns) if (!c.readOnly) payload[c.key] = fromInput(c, editing[c.key]);
    // A new row: a field left empty keeps the database's default (e.g. the order), never a null it refuses.
    if (!editing.id) for (const k of Object.keys(payload)) if (payload[k] === null || payload[k] === undefined) delete payload[k];
    // Records born elsewhere (bookings, orders, gift cards): only what was really changed is written, so a payment that
    // arrives while the window is open is never overwritten by the older status shown in it.
    if (noCreate && editing.id) {
      const was = JSON.parse(opened.current || "{}") as Row;
      for (const c of columns) if (!c.readOnly && JSON.stringify(editing[c.key]) === JSON.stringify(was[c.key])) delete payload[c.key];
      if (!Object.keys(payload).length && !afterSave) {
        setEditing(null);
        return onClosed?.();
      }
    }
    setBusy(true);
    const q = editing.id ? supabase.from(table).update(payload).eq("id", editing.id) : supabase.from(table).insert({ ...defaults, ...where, ...payload });
    const res = afterSave ? await q.select().single() : await q;
    if (res.error) { setBusy(false); return toast(res.error.message, "error"); }
    const err = afterSave ? await afterSave({ ...editing, ...(res.data ?? {}) }, !editing.id, (data ?? []).find((r) => r.id === editing.id)) : null;
    setBusy(false);
    if (err) return toast(err, "error");
    const before = editing.id ? (data ?? []).find((r) => r.id === editing.id) : undefined;
    // What was there before is kept a moment: « Annuler » puts it back.
    const back = before && !noCreate && (!afterSave || undoSave) && Object.keys(payload).every((k) => k in before)
      ? async () => {
          const { error: e } = await supabase.from(table).update(Object.fromEntries(Object.keys(payload).map((k) => [k, before[k]]))).eq("id", before.id);
          const e2 = !e && undoSave ? await undoSave(before) : null;
          if (e || e2) return toast(e?.message ?? e2!, "error");
          refresh();
          toast(tr("undone"));
        }
      : null;
    toast(tr("saved"), "success", back ? { label: tr("undo"), run: () => void back() } : undefined);
    setEditing(null);
    onClosed?.();
    refresh();
    translateRows(supabase, table);
  };
  const leave = async () => {
    if (changed && !(await confirmAction(tr("leaveAsk")))) return;
    setEditing(null);
    onClosed?.();
  };
  const remove = async (row: Row) => {
    const no = canDelete ? await canDelete(row) : null;
    if (no) return toast(no, "error");
    if (!supabase || !(await confirmAction(tr("delAsk")))) return;
    const { error: err } = await supabase.from(table).delete().eq("id", row.id);
    if (err) return toast(err.message, "error");
    toast(tr("deleted"));
    refresh();
  };
  const exportCsv = () => {
    const cols = columns.map((c) => c.key);
    const esc = (v: any) => '"' + String(Array.isArray(v) ? v.join(", ") : (v ?? "")).replace(/"/g, '""') + '"';
    const csv = [columns.map((c) => esc(c.label)).join(";"), ...rows.map((r) => cols.map((k) => esc(r[k])).join(";"))].join("\n");
    const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = table + ".csv";
    a.click();
    URL.revokeObjectURL(url);
  };
  const open = (row?: Row) => {
    const base: Row = row ? { ...row } : { ...defaults };
    for (const c of columns) base[c.key] = toInput(c, base[c.key]);
    opened.current = JSON.stringify(base);
    setEditing(base);
  };
  const auto = useRef(false);
  useEffect(() => {
    if (!openRow || auto.current || !data) return;
    auto.current = true;
    const row = data.find(openRow);
    if (row) open(row);
    else onClosed?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  // Long forms (texts, several fields) get a wide window on a computer, fields side by side.
  const wideForm = columns.some((c) => !c.readOnly && LONG_FIELD(c)) || columns.filter((c) => !c.readOnly).length > 5;
  const list = windowOnly ? null : (
    <>
      <SectionTitle title={title} hint={hint}>
        {!noCreate && <Button onClick={() => open()}>+ {addLabel ?? tr("add")}</Button>}
        <Button variant="outline" onClick={exportCsv} disabled={!rows.length}>
          {tr("export")}
        </Button>
      </SectionTitle>
      {(data?.length ?? 0) > 5 && <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tr("search")} className="mb-4" />}
      {error && <p className="mb-4 rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">{error}</p>}
      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      ) : !rows.length ? (
        <EmptyState title={tr("empty")} text={noCreate ? undefined : tr("emptyHint")} action={noCreate ? undefined : <Button onClick={() => open()}>+ {addLabel ?? tr("add")}</Button>} />
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            // Phone first: photo, title and details, delete as an icon; the row's own buttons go on a second line on
            // phones and on the right on computers. Labels of the details only on large screens; a yes/no shows only
            // when it is « no » (the exception worth seeing).
            <Card key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 p-3 sm:flex-nowrap sm:gap-x-4 sm:p-4" onClick={() => open(r)}>
              {thumb && (r[thumb.key] ? <img src={String(r[thumb.key])} alt="" loading="lazy" className="size-12 shrink-0 rounded-xl object-cover sm:size-14" /> : <span className="size-12 shrink-0 rounded-xl bg-neutral-100 sm:size-14 dark:bg-neutral-800" />)}
              <div className="min-w-0 flex-1">
                <div className="break-words font-medium leading-snug text-neutral-900 dark:text-neutral-100">
                  {label ? label(r) : mainCol ? display(mainCol, r[mainCol.key], lang, tr) : null}
                </div>
                {details.length > 0 && (
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-neutral-600 dark:text-neutral-400">
                    {details.map((c) => c.type === "boolean" ? (r[c.key] ? null : <Badge key={c.key} tone="neutral">{c.label} : {tr("no")}</Badge>) : (
                      <span key={c.key} className="min-w-0">
                        <span className="mr-1 hidden text-xs text-neutral-400 lg:inline">{c.label} :</span>
                        {display(c, r[c.key], lang, tr)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              {actions && (
                <div className={cn("order-last flex basis-full flex-wrap items-center gap-1.5 empty:hidden sm:order-none sm:basis-auto sm:flex-nowrap", thumb && "pl-[3.75rem] sm:pl-0")} onClick={(e) => e.stopPropagation()}>
                  {actions(r, refresh)}
                </div>
              )}
              {!noDelete && (
                <button type="button" aria-label={tr("del")} title={tr("del")} className="grid size-10 shrink-0 place-items-center rounded-full text-neutral-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                  onClick={(e) => { e.stopPropagation(); void remove(r); }}>
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></svg>
                </button>
              )}
            </Card>
          ))}
        </div>
      )}
    </>
  );
  return (
    <div>
      {list}
      <Dialog
        open={Boolean(editing)}
        onClose={() => void leave()}
        wide={wideForm}
        title={editing?.id ? nouns?.edit ?? tr("edit") : nouns?.add ?? tr("add")}
        footer={
          <>
            <Button variant="ghost" onClick={() => void leave()}>
              {tr("cancel")}
            </Button>
            <Button onClick={() => void save()} loading={busy}>
              {tr("save")}
            </Button>
          </>
        }
      >
        {editing && <RowForm columns={columns} row={editing} onChange={setEditing} wide={wideForm} insert={extra ? { before: extra.before, node: extra.node(editing) } : undefined} />}
      </Dialog>
    </div>
  );
}

// ------------------------------------------------------------------ dashboard

/** Visits of the site (without the tests) + reset button. Put your own <Stat /> cards next to it. */
export function VisitStats() {
  const tr = useT();
  const { supabase } = useContent();
  const since = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
  const week = useData<number>("admin:visits:7", () =>
    supabase!
      .from("page_views")
      .select("id", { count: "exact", head: true })
      .gte("created_at", since(7))
      .then((r: any) => ({ data: r.count ?? 0, error: r.error })),
  );
  const month = useData<number>("admin:visits:30", () =>
    supabase!
      .from("page_views")
      .select("id", { count: "exact", head: true })
      .gte("created_at", since(30))
      .then((r: any) => ({ data: r.count ?? 0, error: r.error })),
  );
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Stat label={tr("visits7")} value={week.data ?? "…"} />
        <Stat label={tr("visits30")} value={month.data ?? "…"} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
        <span>{tr("ownVisits")}</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={async () => {
            if (!supabase || !(await confirmAction(tr("resetAsk")))) return;
            const { error } = await supabase.from("page_views").delete().gte("created_at", "1970-01-01");
            if (error) return toast(error.message, "error");
            invalidate("admin:visits");
            toast(tr("saved"));
          }}
        >
          {tr("resetStats")}
        </Button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ site texts, legal pages, administrators, view as

/**
 * The texts of the site in plain language (no technical keys): labels = { "home.hero.title": "Accueil · Grand titre", … }.
 * Edits the language shown (the switcher of the site changes the language edited).
 */
export function ContentEditor({ labels, defaults = {} }: { labels: Record<string, string>; defaults?: Record<string, string> }) {
  const tr = useT();
  const { text, save, remove } = useContent();
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const groups = useMemo(() => {
    const out: Record<string, [string, string][]> = {};
    for (const [k, label] of Object.entries(labels)) {
      const [group, ...rest] = label.split(" · ");
      (out[rest.length ? group : ""] ??= []).push([k, rest.join(" · ") || label]);
    }
    return out;
  }, [labels]);
  return (
    <div className="space-y-6">
      <SectionTitle title={tr("content")} />
      {Object.entries(groups).map(([group, items]) => (
        <div key={group} className="space-y-2">
          {group && <p className="text-sm font-semibold text-neutral-500">{group}</p>}
          {items.map(([k, label]) => (
            <Card
              key={k}
              className="p-4"
              onClick={() => {
                setDraft(text(k));
                setEditing(k);
              }}
            >
              <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">{label}</p>
              <p className="line-clamp-2 text-sm text-neutral-600 dark:text-neutral-400">{text(k) || "—"}</p>
            </Card>
          ))}
        </div>
      ))}
      <Dialog
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing ? labels[editing] : ""}
        footer={
          <>
            {editing && defaults[editing] !== undefined && (
              <Button
                variant="ghost"
                onClick={async () => {
                  await remove(editing);
                  setEditing(null);
                  toast(tr("saved"));
                }}
              >
                {tr("reset")}
              </Button>
            )}
            <Button
              onClick={async () => {
                if (!editing) return;
                try {
                  await save(editing, draft.trim());
                  toast(tr("saved"));
                  setEditing(null);
                } catch (e) {
                  toast((e as Error).message, "error");
                }
              }}
            >
              {tr("save")}
            </Button>
          </>
        }
      >
        <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
      </Dialog>
    </div>
  );
}

/** Edits the text of each legal page of the app (empty = the platform's complete default text). */
export function LegalPagesEditor({ kinds }: { kinds: LegalKind[] }) {
  const tr = useT();
  const { text, save, remove } = useContent();
  const [kind, setKind] = useState<LegalKind | null>(null);
  const [draft, setDraft] = useState("");
  return (
    <div>
      <SectionTitle title={tr("legal")} />
      <div className="space-y-2">
        {kinds.map((k) => (
          <Card
            key={k}
            className="flex items-center justify-between gap-3 p-4"
            onClick={() => {
              setDraft(text("legal_" + k) || legalDefaultText(k));
              setKind(k);
            }}
          >
            <span className="font-medium text-neutral-900 dark:text-neutral-100">{LEGAL_PAGES[k].title}</span>
            <span className="text-sm text-[var(--brand)]">{tr("edit")}</span>
          </Card>
        ))}
      </div>
      <Dialog
        open={Boolean(kind)}
        onClose={() => setKind(null)}
        title={kind ? LEGAL_PAGES[kind].title : ""}
        footer={
          <>
            <Button
              variant="ghost"
              onClick={async () => {
                if (!kind) return;
                await remove("legal_" + kind);
                setKind(null);
                toast(tr("saved"));
              }}
            >
              {tr("reset")}
            </Button>
            <Button
              onClick={async () => {
                if (!kind) return;
                await save("legal_" + kind, draft, { translated: false });
                setKind(null);
                toast(tr("saved"));
              }}
            >
              {tr("save")}
            </Button>
          </>
        }
      >
        <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} className="min-h-80" />
      </Dialog>
    </div>
  );
}

/** The administrators of the app (table app_admins): add by email, remove (never oneself). */
export function AdminsManager() {
  const tr = useT();
  const { supabase, session } = useContent();
  const { data } = useData<{ email: string }[]>("admin:app_admins", () => supabase!.from("app_admins").select("email").order("email"));
  const [email, setEmail] = useState("");
  const me = session?.user?.email?.toLowerCase();
  return (
    <div>
      <SectionTitle title={tr("admins")} />
      <div className="space-y-2">
        {(data ?? []).map((a) => (
          <Card key={a.email} className="flex items-center justify-between gap-3 p-4">
            <span className="min-w-0 break-all text-sm text-neutral-900 dark:text-neutral-100">
              {a.email} {a.email.toLowerCase() === me && <Badge tone="neutral">{tr("you")}</Badge>}
            </span>
            {a.email.toLowerCase() !== me && (
              <Button
                variant="ghost"
                size="sm"
                className="text-red-600"
                onClick={async () => {
                  if (!supabase || !(await confirmAction(tr("delAsk")))) return;
                  const { error } = await supabase.from("app_admins").delete().eq("email", a.email);
                  if (error) return toast(error.message, "error");
                  invalidate("admin:app_admins");
                }}
              >
                {tr("del")}
              </Button>
            )}
          </Card>
        ))}
      </div>
      <form
        className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end"
        onSubmit={async (e) => {
          e.preventDefault();
          const mail = email.trim().toLowerCase();
          if (!supabase || !mail) return;
          const { error } = await supabase.from("app_admins").insert({ email: mail });
          if (error) return toast(error.message, "error");
          setEmail("");
          invalidate("admin:app_admins");
          toast(tr("saved"));
        }}
      >
        <Field label={tr("adminAdd")} hint={tr("adminEmail")} className="flex-1">
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Button type="submit">{tr("add")}</Button>
      </form>
    </div>
  );
}

/** « Voir en tant que : Admin / Client / Visiteur » (only for administrators). */
export function ViewAsSwitch({ className }: { className?: string }) {
  const tr = useT();
  const { realAdmin, viewAs, setViewAs } = useContent();
  if (!realAdmin) return null;
  return (
    <div className={cn("space-y-1.5", className)}>
      <p className="text-xs font-medium text-neutral-500">{tr("viewAs")}</p>
      <Tabs
        value={viewAs}
        onChange={setViewAs}
        items={[
          { value: "admin", label: tr("asAdmin") },
          { value: "client", label: tr("asClient") },
          { value: "visitor", label: tr("asVisitor") },
        ]}
      />
    </div>
  );
}

/** Small helper: number of rows of a table (dashboard figures), e.g. useCount("bookings", (q) => q.gte("starts_at", today)). */
export function useCount(table: string, filter?: (q: any) => any) {
  const { supabase } = useContent();
  const key = "admin:count:" + table + ":" + (filter ? filter.toString() : "");
  return useData<number>(key, () => {
    let q: any = supabase!.from(table).select("id", { count: "exact", head: true });
    if (filter) q = filter(q);
    return q.then((r: any) => ({ data: r.count ?? 0, error: r.error }));
  }).data;
}

/** Keeps the browser tab title in sync with the section (useful when several sections are open in tabs). */
export function useSectionTitle(title: string) {
  useEffect(() => {
    const before = document.title;
    document.title = title + " · " + before.split(" · ").slice(-1)[0];
    return () => {
      document.title = before;
    };
  }, [title]);
}

// ------------------------------------------------------------------ Google search

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

type SeoPage = { path: string; title: string; description: string };

/**
 * Title and description of each public page in Google, written by the admin (settings seo:<path>:title / :description),
 * with a Google preview and length hints. Applied right away on the site and written into the pages at publication.
 */
export function SeoEditor() {
  const tr = useT();
  const { get, save, remove } = useContent();
  const [pages, setPages] = useState<SeoPage[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  useEffect(() => {
    fetch("/seo-pages.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((list: SeoPage[]) => setPages(Array.isArray(list) ? list : []))
      .catch(() => setFailed(true));
  }, []);
  const value = (p: SeoPage, field: "title" | "description") => {
    const k = "seo:" + p.path + ":" + field;
    if (draft[k] !== undefined) return draft[k];
    const own = get(k);
    return typeof own === "string" && own ? own : p[field];
  };
  const host = typeof window !== "undefined" ? window.location.host : "";
  if (failed) return <EmptyState title={tr("seo")} text={tr("seoNone")} />;
  if (!pages) return <Skeleton className="h-64" />;
  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">{tr("seo")}</h2>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">{tr("seoIntro")}</p>
      </div>
      {pages.map((p) => {
        const t = value(p, "title");
        const d = value(p, "description");
        const kt = "seo:" + p.path + ":title";
        const kd = "seo:" + p.path + ":description";
        const changed = draft[kt] !== undefined || draft[kd] !== undefined;
        const custom = Boolean(get(kt) || get(kd));
        return (
          <Card key={p.path} className="space-y-4 p-5">
            {/* What Google shows */}
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 dark:bg-neutral-900 dark:ring-white/10">
              <p className="truncate text-xs text-neutral-600 dark:text-neutral-400">{host + (p.path === "/" ? "" : p.path)}</p>
              <p className="line-clamp-1 text-lg text-[#1a0dab] dark:text-[#8ab4f8]">{t}</p>
              <p className="line-clamp-2 text-sm text-neutral-700 dark:text-neutral-300">{d}</p>
            </div>
            <Field label={tr("seoTitle")} hint={`${t.length} · ${tr("seoTitleTip")}`}>
              <Input value={t} maxLength={90} onChange={(e) => setDraft({ ...draft, [kt]: e.target.value })} />
            </Field>
            <Field label={tr("seoDesc")} hint={`${d.length} · ${tr("seoDescTip")}`}>
              <Textarea value={d} maxLength={220} onChange={(e) => setDraft({ ...draft, [kd]: e.target.value })} />
            </Field>
            <div className="flex flex-wrap items-center justify-between gap-2">
              {custom ? (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={busy === p.path}
                  onClick={async () => {
                    setBusy(p.path);
                    await remove(kt);
                    await remove(kd);
                    const next = { ...draft };
                    delete next[kt];
                    delete next[kd];
                    setDraft(next);
                    setBusy(null);
                  }}
                >
                  {tr("seoReset")}
                </Button>
              ) : (
                <span />
              )}
              <Button
                size="sm"
                disabled={!changed || busy === p.path}
                onClick={async () => {
                  setBusy(p.path);
                  try {
                    if (draft[kt] !== undefined) await save(kt, draft[kt].trim(), { translated: false });
                    if (draft[kd] !== undefined) await save(kd, draft[kd].trim(), { translated: false });
                    const next = { ...draft };
                    delete next[kt];
                    delete next[kd];
                    setDraft(next);
                    toast(tr("saved") + " " + tr("seoLive"));
                  } catch (e) {
                    toast((e as Error).message, "error");
                  } finally {
                    setBusy(null);
                  }
                }}
              >
                {tr("save")}
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

/** A row saved in a table with an « i18n » column is translated by Usin into the app's other languages (background). */
function translateRows(
  supabase: {
    auth: {
      getSession: () => Promise<{
        data: { session: { access_token: string } | null };
      }>;
    };
  } | null,
  table: string,
) {
  const base = env.paymentsUrl ? env.paymentsUrl.replace("/api/pay/", "/api/app-notify/") : "";
  if (!base || !supabase) return;
  supabase.auth
    .getSession()
    .then(
      ({ data }) =>
        data.session &&
        fetch(base + "/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            accessToken: data.session.access_token,
            tables: [table],
          }),
          keepalive: true,
        }),
    )
    .catch(() => undefined);
}

// ------------------------------------------------------------------ calendar sync

/**
 * Bookings in the admin's own calendar (iPhone, Mac, Google, Outlook): a private subscription link, refreshed by the
 * calendar itself (new bookings appear, cancelled ones disappear). Place it at the top of the bookings section.
 */
export function CalendarSync() {
  const { supabase } = useContent();
  const [links, setLinks] = useState<{
    https: string;
    webcal: string;
    google: string;
  } | null>(null);
  const [failed, setFailed] = useState<string | false>(false);
  const base = env.paymentsUrl ? env.paymentsUrl.replace("/api/pay/", "/api/app-notify/") : "";
  useEffect(() => {
    if (!base || !supabase) return setFailed("app non publiée");
    supabase.auth
      .getSession()
      .then(({ data }) =>
        fetch(base + "/calendar/link", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            accessToken: data.session?.access_token ?? "",
          }),
        }),
      )
      .then(async (r) =>
        r.ok
          ? r.json()
          : Promise.reject(
              new Error(
                (
                  (await r.json().catch(() => ({}))) as {
                    message?: string;
                    error?: string;
                  }
                ).error || "erreur " + r.status,
              ),
            ),
      )
      .then(setLinks)
      .catch((e: Error) => setFailed(e.message || "erreur"));
  }, [base, supabase]);
  if (failed) return <Card className="p-5 text-sm text-neutral-600 dark:text-neutral-400">📅 La synchronisation avec votre agenda n'est pas disponible pour le moment ({failed}).</Card>;
  return (
    <Card className="space-y-3 p-5">
      <div className="space-y-1">
        <p className="font-semibold text-neutral-900 dark:text-neutral-100">📅 Mes rendez-vous dans mon agenda</p>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Abonnez votre agenda une seule fois : chaque nouvelle réservation y apparaît toute seule, une annulation l'enlève. Le lien est privé, ne le partagez pas.
        </p>
      </div>
      {links ? (
        <div className="flex flex-wrap gap-2">
          <a href={links.webcal} className="inline-flex min-h-11 items-center rounded-full bg-[var(--brand)] px-4 text-sm font-medium text-white">
            iPhone / Mac
          </a>
          <a
            href={links.google}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-full border border-black/10 px-4 text-sm font-medium dark:border-white/15"
          >
            Google Agenda
          </a>
          <Button
            variant="ghost"
            onClick={async () => {
              await navigator.clipboard.writeText(links.https).catch(() => undefined);
              toast("Lien copié : collez-le dans Outlook ou un autre agenda (ajouter un calendrier par URL).");
            }}
          >
            Copier le lien
          </Button>
        </div>
      ) : (
        <Skeleton className="h-11" />
      )}
    </Card>
  );
}

// ------------------------------------------------------------------ month calendar

export type CalendarTone = "free" | "booked" | "blocked" | "session" | "closed" | "special" | "cancelled" | "holiday" | "celebration";
export type CalendarEvent = {
  id: string;
  /** ISO start; a whole-day item (closed / special day) can give just the date "2027-01-15". */
  start: string;
  end?: string;
  title: string;
  /** Second line in the day panel (client name, places taken…). */
  detail?: string;
  tone: CalendarTone;
  allDay?: boolean;
  /** Lasts several days (set by the calendar, which shows it on each of them): 2 of 3. */
  part?: [number, number];
  /** Runs over weeks (« 5 week-ends »): only its first and its last day are marked, never the days between. */
  long?: "first" | "last";
  onClick?: () => void;
};

const CAL: Record<string, Record<string, string>> = {
  fr: { part: "Jour {i} sur {n}", fromTo: "Du {a} au {b}", last: "Fin", week: "Semaine", month: "Mois", today: "Aujourd'hui", free: "Libre", booked: "Réservé", blocked: "Bloqué", session: "Session", closed: "Fermé", special: "Événement", holiday: "Férié", celebration: "Fête", cancelled: "Annulé", nothing: "Rien ce jour-là.", more: "de plus", allDay: "Toute la journée", prev: "Précédent", next: "Suivant" },
  en: { part: "Day {i} of {n}", fromTo: "From {a} to {b}", last: "End", week: "Week", month: "Month", today: "Today", free: "Free", booked: "Booked", blocked: "Blocked", session: "Session", closed: "Closed", special: "Event", holiday: "Public holiday", celebration: "Celebration", cancelled: "Cancelled", nothing: "Nothing that day.", more: "more", allDay: "All day", prev: "Previous", next: "Next" },
  nl: { part: "Dag {i} van {n}", fromTo: "Van {a} tot {b}", last: "Einde", week: "Week", month: "Maand", today: "Vandaag", free: "Vrij", booked: "Gereserveerd", blocked: "Geblokkeerd", session: "Sessie", closed: "Gesloten", special: "Evenement", holiday: "Feestdag", celebration: "Feest", cancelled: "Geannuleerd", nothing: "Niets op die dag.", more: "meer", allDay: "Hele dag", prev: "Vorige maand", next: "Volgende maand" },
};

const TONE: Record<CalendarTone, string> = {
  free: "border border-emerald-500/60 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300",
  booked: "bg-[var(--brand)] text-white",
  blocked: "bg-neutral-300 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200",
  session: "bg-amber-500 text-white",
  closed: "bg-red-500/15 text-red-700 dark:text-red-300",
  special: "bg-sky-500/15 text-sky-800 dark:text-sky-300",
  cancelled: "bg-neutral-100 text-neutral-400 line-through dark:bg-neutral-800",
  holiday: "bg-violet-500/15 text-violet-800 dark:text-violet-300",
  celebration: "bg-pink-500/15 text-pink-800 dark:text-pink-300",
};
const DOT: Record<CalendarTone, string> = {
  free: "bg-emerald-500", booked: "bg-[var(--brand)]", blocked: "bg-neutral-400", session: "bg-amber-500", closed: "bg-red-500", special: "bg-sky-500", cancelled: "bg-neutral-300", holiday: "bg-violet-500", celebration: "bg-pink-500",
};

// ---- public holidays and celebrations (country of the business, read from its legal address)

function easter(y: number) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, month - 1, day);
}
/** n-th Sunday of a month (n = -1: the last one). */
function sunday(y: number, month: number, n: number) {
  if (n < 0) { const d = new Date(y, month + 1, 0); d.setDate(d.getDate() - d.getDay()); return d; }
  const d = new Date(y, month, 1);
  d.setDate(1 + ((7 - d.getDay()) % 7) + (n - 1) * 7);
  return d;
}
/** Equinoxes and solstices (Meeus, a few minutes' precision), as local dates. */
function season(y: number, q: 0 | 1 | 2 | 3) {
  const Y = (y - 2000) / 1000;
  const jde = [
    2451623.80984 + 365242.37404 * Y + 0.05169 * Y ** 2 - 0.00411 * Y ** 3 - 0.00057 * Y ** 4,
    2451716.56767 + 365241.62603 * Y + 0.00325 * Y ** 2 + 0.00888 * Y ** 3 - 0.0003 * Y ** 4,
    2451810.21715 + 365242.01767 * Y - 0.11575 * Y ** 2 + 0.00337 * Y ** 3 + 0.00078 * Y ** 4,
    2451900.05952 + 365242.74049 * Y - 0.06223 * Y ** 2 - 0.00823 * Y ** 3 + 0.00032 * Y ** 4,
  ][q];
  return new Date((jde - 2440587.5) * 86400000);
}
const HOLI: Record<string, Record<string, string>> = {
  fr: { ny: "Nouvel An", easter: "Pâques", easterMon: "Lundi de Pâques", labour: "Fête du Travail", victory: "Victoire 1945", ascension: "Ascension", pentecost: "Pentecôte", pentecostMon: "Lundi de Pentecôte", nationalBE: "Fête nationale", nationalFR: "Fête nationale", assumption: "Assomption", allSaints: "Toussaint", armistice: "Armistice", christmas: "Noël", epiphany: "Épiphanie", candlemas: "Chandeleur", valentine: "Saint-Valentin", mardiGras: "Mardi gras", mothers: "Fête des mères", fathers: "Fête des pères", halloween: "Halloween", nicholas: "Saint-Nicolas", xmasEve: "Réveillon de Noël", nye: "Saint-Sylvestre", spring: "Équinoxe de printemps", summer: "Solstice d'été", autumn: "Équinoxe d'automne", winter: "Solstice d'hiver" },
  en: { ny: "New Year's Day", easter: "Easter", easterMon: "Easter Monday", labour: "Labour Day", victory: "Victory in Europe Day", ascension: "Ascension Day", pentecost: "Pentecost", pentecostMon: "Whit Monday", nationalBE: "National Day", nationalFR: "Bastille Day", assumption: "Assumption", allSaints: "All Saints' Day", armistice: "Armistice Day", christmas: "Christmas", epiphany: "Epiphany", candlemas: "Candlemas", valentine: "Valentine's Day", mardiGras: "Mardi Gras", mothers: "Mother's Day", fathers: "Father's Day", halloween: "Halloween", nicholas: "Saint Nicholas", xmasEve: "Christmas Eve", nye: "New Year's Eve", spring: "Spring equinox", summer: "Summer solstice", autumn: "Autumn equinox", winter: "Winter solstice" },
  nl: { ny: "Nieuwjaar", easter: "Pasen", easterMon: "Paasmaandag", labour: "Dag van de Arbeid", victory: "Bevrijdingsdag 1945", ascension: "Hemelvaart", pentecost: "Pinksteren", pentecostMon: "Pinkstermaandag", nationalBE: "Nationale feestdag", nationalFR: "Nationale feestdag", assumption: "O.L.V.-Hemelvaart", allSaints: "Allerheiligen", armistice: "Wapenstilstand", christmas: "Kerstmis", epiphany: "Driekoningen", candlemas: "Maria-Lichtmis", valentine: "Valentijnsdag", mardiGras: "Vastenavond", mothers: "Moederdag", fathers: "Vaderdag", halloween: "Halloween", nicholas: "Sinterklaas", xmasEve: "Kerstavond", nye: "Oudejaarsavond", spring: "Lente-equinox", summer: "Zomerzonnewende", autumn: "Herfst-equinox", winter: "Winterzonnewende" },
};

/** Public holidays (Belgium or France) and celebrations of a year: [date, key, isPublicHoliday]. */
export function holidaysOf(y: number, country: string = legalCountry): [Date, string, boolean][] {
  const e = easter(y);
  const plus = (n: number) => new Date(e.getFullYear(), e.getMonth(), e.getDate() + n);
  const D = (m: number, d: number) => new Date(y, m - 1, d);
  const out: [Date, string, boolean][] = [];
  const pub = country === "BE" || country === "FR";
  if (pub) {
    out.push([D(1, 1), "ny", true], [plus(1), "easterMon", true], [D(5, 1), "labour", true], [plus(39), "ascension", true], [plus(50), "pentecostMon", true], [D(8, 15), "assumption", true], [D(11, 1), "allSaints", true], [D(11, 11), "armistice", true], [D(12, 25), "christmas", true]);
    if (country === "BE") out.push([e, "easter", true], [plus(49), "pentecost", true], [D(7, 21), "nationalBE", true]);
    else out.push([D(5, 8), "victory", true], [D(7, 14), "nationalFR", true], [e, "easter", false], [plus(49), "pentecost", false]);
  } else out.push([D(1, 1), "ny", false], [e, "easter", false], [D(12, 25), "christmas", false]);
  // Mother's / Father's day: Belgium 2nd Sunday of May / June; France last Sunday of May (1st of June if Pentecost) / 3rd Sunday of June.
  let mothers = country === "FR" ? sunday(y, 4, -1) : sunday(y, 4, 2);
  if (country === "FR" && mothers.getTime() === plus(49).getTime()) mothers = sunday(y, 5, 1);
  out.push(
    [D(1, 6), "epiphany", false], [D(2, 2), "candlemas", false], [D(2, 14), "valentine", false], [plus(-47), "mardiGras", false],
    [mothers, "mothers", false], [country === "FR" ? sunday(y, 5, 3) : sunday(y, 5, 2), "fathers", false],
    [D(10, 31), "halloween", false], [D(12, 24), "xmasEve", false], [D(12, 31), "nye", false],
    [season(y, 0), "spring", false], [season(y, 1), "summer", false], [season(y, 2), "autumn", false], [season(y, 3), "winter", false],
  );
  if (country !== "FR") out.push([D(12, 6), "nicholas", false]);
  return out;
}

const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const eventDay = (e: CalendarEvent) => (/^\d{4}-\d{2}-\d{2}$/.test(e.start) ? e.start : dayKey(new Date(e.start)));

/**
 * Week or month calendar for the admin (the week first on a computer; the choice is remembered): each day shows its items in colour (free / booked / blocked slots, sessions,
 * closed or special days); a tap on a day opens its detail with the actions given by renderDay.
 * Phone: coloured dots in the grid, the detail below. Computer: labelled items in the grid, the detail on the side.
 */
export function AgendaCalendar({
  load,
  renderDay,
  eventActions,
  legend = ["free", "booked", "blocked", "session", "closed", "special", "holiday", "celebration"],
  reloadKey,
  holidays = true,
}: {
  load: (from: Date, to: Date) => Promise<CalendarEvent[]>;
  renderDay?: (day: Date, events: CalendarEvent[], reload: () => void) => ReactNode;
  /** Buttons under each item of the day chosen. */
  eventActions?: (event: CalendarEvent, reload: () => void) => ReactNode;
  legend?: CalendarTone[];
  reloadKey?: unknown;
  /** Public holidays and celebrations of the business's country (default: shown). */
  holidays?: boolean;
}) {
  const { lang } = useContent();
  const w = (k: string) => (CAL[lang] ?? CAL.fr)[k] ?? CAL.fr[k] ?? k;
  const [view, setViewState] = useState<"week" | "month">(() => {
    try {
      const v = localStorage.getItem("usin:agenda-view");
      if (v === "week" || v === "month") return v;
    } catch {
      /* private mode */
    }
    return window.matchMedia("(min-width: 1024px)").matches ? "week" : "month";
  });
  // The first day of the month shown, or any day of the week shown.
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), view === "week" ? new Date().getDate() : 1));
  const [selected, setSelected] = useState(() => dayKey(new Date()));
  const setView = (v: "week" | "month") => {
    const d = new Date(selected + "T12:00:00");
    setMonth(new Date(d.getFullYear(), d.getMonth(), v === "week" ? d.getDate() : 1));
    setViewState(v);
    try {
      localStorage.setItem("usin:agenda-view", v);
    } catch {
      /* private mode */
    }
  };
  const [events, setEvents] = useState<CalendarEvent[] | null>(null);
  const [tick, setTick] = useState(0);
  const first = new Date(month);
  const gridStart = new Date(first.getFullYear(), first.getMonth(), first.getDate() - ((first.getDay() + 6) % 7));
  const days = Array.from({ length: view === "week" ? 7 : 42 }, (_, i) => new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i));
  useEffect(() => {
    let live = true;
    setEvents(null);
    load(days[0], new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + days.length))
      .then((list) => live && setEvents(list))
      .catch(() => live && setEvents([]));
    return () => {
      live = false;
    };
  }, [gridStart.getTime(), days.length, tick, reloadKey]);
  const byDay = useMemo(() => {
    const m = new Map<string, CalendarEvent[]>();
    const hw = (k: string) => (HOLI[lang] ?? HOLI.fr)[k] ?? HOLI.fr[k];
    const feasts: CalendarEvent[] = holidays
      ? [month.getFullYear() - 1, month.getFullYear(), month.getFullYear() + 1].flatMap((y) =>
          holidaysOf(y).map(([d, k, pub]) => ({ id: `h-${y}-${k}`, start: dayKey(d), title: hw(k), tone: (pub ? "holiday" : "celebration") as CalendarTone, allDay: true })),
        )
      : [];
    for (const e of [...feasts, ...(events ?? [])]) {
      const k = eventDay(e);
      // Several days (a course on a week-end): on each of its days, not only the first. A late evening stays on its own day.
      const n = !e.allDay && e.end && +new Date(e.end) - +new Date(e.start) > 16 * 3600e3 ? Math.round((+new Date(dayKey(new Date(e.end)) + "T12:00:00") - +new Date(k + "T12:00:00")) / 864e5) + 1 : 1;
      if (n > 7) {
        const last = dayKey(new Date(e.end!));
        m.set(k, [...(m.get(k) ?? []), { ...e, long: "first" }]);
        m.set(last, [...(m.get(last) ?? []), { ...e, long: "last" }]);
        continue;
      }
      for (let i = 0; i < n; i++) {
        const d = new Date(k + "T12:00:00");
        d.setDate(d.getDate() + i);
        const key = i ? dayKey(d) : k;
        m.set(key, [...(m.get(key) ?? []), n > 1 ? { ...e, part: [i + 1, n] as [number, number] } : e]);
      }
    }
    for (const list of m.values()) list.sort((a, b) => Number(!a.allDay) - Number(!b.allDay) || a.start.localeCompare(b.start));
    return m;
  }, [events, holidays, lang, month]);
  const today = dayKey(new Date());
  const time = (iso: string) => new Date(iso).toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" });
  const dayName = (iso: string) => new Date(iso).toLocaleDateString(lang, { day: "numeric", month: "long", year: "numeric" });
  const spanOf = (e: CalendarEvent) => (e.part ? w("part").replace("{i}", String(e.part[0])).replace("{n}", String(e.part[1])) : w("fromTo").replace("{a}", dayName(e.start)).replace("{b}", dayName(e.end ?? e.start)));
  const selDate = new Date(selected + "T12:00:00");
  const selEvents = byDay.get(selected) ?? [];
  const reload = () => setTick((t) => t + 1);
  const go = (delta: number) => {
    if (view === "month") return setMonth((m) => new Date(m.getFullYear(), m.getMonth() + delta, 1));
    // The same day of the next / previous week stays selected.
    const d = new Date(selected + "T12:00:00");
    const to = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7 * delta);
    setSelected(dayKey(to));
    setMonth(new Date(to.getFullYear(), to.getMonth(), to.getDate()));
  };
  const short = (d: Date, year = false) => d.toLocaleDateString(lang, { day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}) });
  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(lang, { weekday: "short" }).replace(".", ""));

  return (
    // The week takes the whole width (its day opens under it); on a very large screen the day sits on the side.
    <div className={cn("grid grid-cols-1 gap-4 2xl:grid-cols-[minmax(0,1fr)_400px]", view === "month" && "lg:grid-cols-[minmax(0,1fr)_340px]")}>
      <Card className="min-w-0 p-3 sm:p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className={cn("text-lg font-semibold", view === "month" && "capitalize")}>{view === "month" ? month.toLocaleDateString(lang, { month: "long", year: "numeric" }) : `${short(days[0])} – ${short(days[6], true)}`}</h3>
          <div className="flex flex-wrap items-center gap-1">
            <div className="mr-1 flex rounded-full bg-black/5 p-1 dark:bg-white/10">
              {(["week", "month"] as const).map((v) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={cn("min-h-9 rounded-full px-3.5 text-sm font-medium transition", view === v ? "bg-white text-neutral-900 shadow-sm dark:bg-neutral-700 dark:text-white" : "text-neutral-600 dark:text-neutral-400")}>{w(v)}</button>
              ))}
            </div>
            <Button size="sm" variant="ghost" aria-label={w("prev")} onClick={() => go(-1)}>‹</Button>
            <Button size="sm" variant="outline" onClick={() => { setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), view === "week" ? new Date().getDate() : 1)); setSelected(today); }}>{w("today")}</Button>
            <Button size="sm" variant="ghost" aria-label={w("next")} onClick={() => go(1)}>›</Button>
          </div>
        </div>
        {view === "week" ? (
          // The whole week: a column per day on a computer, a line per day on a phone or a tablet.
          <div className="grid gap-1.5 lg:grid-cols-7 lg:gap-1">
            {days.map((d) => {
              const k = dayKey(d);
              const list = byDay.get(k) ?? [];
              const closed = list.some((e) => e.tone === "closed");
              return (
                <div key={k} className={cn("flex min-w-0 gap-2 rounded-xl border p-1.5 lg:min-h-[20rem] lg:flex-col lg:gap-1", selected === k ? "border-[var(--brand)] ring-1 ring-[var(--brand)]" : "border-black/5 dark:border-white/10", closed ? "bg-red-500/10" : "bg-white/60 dark:bg-neutral-900/40")}>
                  <button type="button" aria-pressed={selected === k} onClick={() => setSelected(k)} className="flex w-14 shrink-0 flex-col items-center gap-0.5 rounded-lg py-1.5 transition hover:bg-black/5 lg:w-full dark:hover:bg-white/5">
                    <span className="text-xs font-medium uppercase text-neutral-500">{d.toLocaleDateString(lang, { weekday: "short" }).replace(".", "")}</span>
                    <span className={cn("grid size-8 place-items-center rounded-full text-base font-semibold", k === today && "bg-[var(--brand)] text-white")}>{d.getDate()}</span>
                  </button>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    {events === null ? <Skeleton className="h-12" /> : list.map((e) => (
                      <button key={e.id} type="button" onClick={() => { setSelected(k); e.onClick?.(); }} className={cn("w-full min-w-0 rounded-lg px-2 py-1.5 text-left text-xs leading-snug transition hover:opacity-80", TONE[e.tone])}>
                        {!e.allDay && <span className="block font-semibold">{time(e.start)}{e.end ? " – " + time(e.end) : ""}{(e.part || e.long) && ` · ${spanOf(e)}`}</span>}
                        <span className="block break-words font-medium">{e.title}</span>
                        {e.detail && <span className="line-clamp-3 break-words opacity-80">{e.detail}</span>}
                      </button>
                    ))}
                    <button type="button" aria-label={d.toLocaleDateString(lang, { weekday: "long", day: "numeric", month: "long" })} onClick={() => setSelected(k)} className="min-h-8 flex-1 rounded-lg" />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
        <>
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium uppercase text-neutral-500">
          {weekdays.map((d) => (
            <span key={d} className="py-1">{d}</span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {days.map((d) => {
            const k = dayKey(d);
            const list = byDay.get(k) ?? [];
            const out = d.getMonth() !== month.getMonth();
            const closed = list.some((e) => e.tone === "closed");
            const special = list.find((e) => e.tone === "special");
            const feast = list.find((e) => e.tone === "holiday") ?? list.find((e) => e.tone === "celebration");
            const timed = list.filter((e) => !e.allDay);
            return (
              <button
                key={k}
                type="button"
                onClick={() => setSelected(k)}
                aria-pressed={selected === k}
                className={cn(
                  "flex min-h-14 min-w-0 flex-col items-stretch gap-0.5 rounded-xl border p-1 text-left transition sm:min-h-24 2xl:min-h-32",
                  selected === k ? "border-[var(--brand)] ring-1 ring-[var(--brand)]" : "border-black/5 hover:border-[var(--brand)]/40 dark:border-white/10",
                  closed ? "bg-red-500/10" : special ? "bg-sky-500/10" : feast?.tone === "holiday" ? "bg-violet-500/10" : out ? "bg-black/[0.02] dark:bg-white/[0.02]" : "bg-white/60 dark:bg-neutral-900/40",
                  out && "opacity-50",
                )}
              >
                <span className={cn("grid size-6 place-items-center self-start rounded-full text-xs font-semibold", k === today && "bg-[var(--brand)] text-white")}>{d.getDate()}</span>
                {(closed || special) && (
                  <span className={cn("hidden truncate rounded px-1 text-[10px] font-medium sm:block", closed ? "text-red-700 dark:text-red-300" : "text-sky-800 dark:text-sky-300")}>
                    {(list.find((e) => e.tone === "closed") ?? special)?.title}
                  </span>
                )}
                {feast && (
                  <span className={cn("hidden truncate rounded px-1 text-[10px] font-medium sm:block", feast.tone === "holiday" ? "text-violet-800 dark:text-violet-300" : "text-pink-800 dark:text-pink-300")}>{feast.title}</span>
                )}
                {/* Computer: labelled items. */}
                <span className="hidden flex-col gap-0.5 sm:flex">
                  {timed.slice(0, 3).map((e) => (
                    <span key={e.id} className={cn("truncate rounded-md px-1 py-0.5 text-[10px] font-medium leading-tight", TONE[e.tone])}>
                      {e.part ? `${e.part[0]}/${e.part[1]}` : e.long === "last" ? w("last") : time(e.start)} {e.title}
                    </span>
                  ))}
                  {timed.length > 3 && <span className="px-1 text-[10px] text-neutral-500">+{timed.length - 3} {w("more")}</span>}
                </span>
                {/* Phone: dots. */}
                <span className="flex flex-wrap gap-0.5 px-0.5 sm:hidden">
                  {list.slice(0, 5).map((e) => (
                    <span key={e.id} className={cn("size-1.5 rounded-full", DOT[e.tone])} />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
        </>
        )}
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-neutral-600 dark:text-neutral-400">
          {legend.map((t) => (
            <span key={t} className="inline-flex items-center gap-1.5">
              <span className={cn("size-2.5 rounded-full", DOT[t])} />
              {w(t)}
            </span>
          ))}
        </div>
      </Card>
      <Card className="min-w-0 space-y-3 p-4 lg:sticky lg:top-24 lg:self-start">
        <h3 className="font-semibold capitalize">{selDate.toLocaleDateString(lang, { weekday: "long", day: "numeric", month: "long" })}</h3>
        {events === null ? (
          <Skeleton className="h-20" />
        ) : selEvents.length ? (
          <ul className="space-y-2">
            {selEvents.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  disabled={!e.onClick}
                  onClick={e.onClick}
                  className={cn("flex w-full items-start gap-3 rounded-2xl border border-black/5 p-3 text-left transition dark:border-white/10", e.onClick && "hover:border-[var(--brand)]/50 active:scale-[0.99]")}
                >
                  <span className={cn("mt-0.5 shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-semibold", TONE[e.tone])}>{w(e.tone)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{e.allDay ? w("allDay") : `${time(e.start)}${e.end ? " – " + time(e.end) : ""}`} · {e.title}</span>
                    {(e.part || e.long) && <span className="block text-xs font-medium text-[var(--brand)]">{spanOf(e)}</span>}
                    {e.detail && <span className="block break-words text-xs text-neutral-600 dark:text-neutral-400">{e.detail}</span>}
                  </span>
                </button>
                {eventActions?.(e, reload)}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-neutral-500">{w("nothing")}</p>
        )}
        {renderDay?.(selDate, selEvents, reload)}
      </Card>
    </div>
  );
}

// ------------------------------------------------------------------ weekly planner

const DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

/**
 * Creates many time slots at once: days of the week, start times, duration, number of weeks. Shows how many slots will
 * be created before doing it. <WeeklyPlanner onCreate={(slots) => insert(slots.map((s) => ({ starts_at: s.start, ends_at: s.end })))} />
 */
export function WeeklyPlanner({ onCreate, extra }: { onCreate: (slots: { start: string; end: string }[]) => Promise<void>; extra?: ReactNode }) {
  const today = new Date().toISOString().slice(0, 10);
  const [days, setDays] = useState<number[]>([1, 2, 3, 4]);
  const [times, setTimes] = useState<string[]>(["09:30", "14:00"]);
  const [time, setTime] = useState("");
  const [duration, setDuration] = useState(90);
  const [from, setFrom] = useState(today);
  const [weeks, setWeeks] = useState(4);
  const [busy, setBusy] = useState(false);
  const slots = useMemo(() => {
    const out: { start: string; end: string }[] = [];
    const first = new Date(from + "T00:00");
    for (let d = 0; d < weeks * 7; d++) {
      const day = new Date(first);
      day.setDate(first.getDate() + d);
      if (!days.includes((day.getDay() + 6) % 7)) continue;
      for (const t of times) {
        const [h, m] = t.split(":").map(Number);
        const start = new Date(day);
        start.setHours(h, m, 0, 0);
        if (+start < Date.now()) continue;
        out.push({
          start: start.toISOString(),
          end: new Date(+start + duration * 60e3).toISOString(),
        });
      }
    }
    return out;
  }, [days, times, duration, from, weeks]);
  const chip = (on: boolean) =>
    "min-h-10 rounded-full border px-3 text-sm font-medium transition " + (on ? "border-[var(--brand)] bg-[var(--brand)] text-white" : "border-black/10 dark:border-white/15");
  return (
    <Card className="space-y-4 p-5">
      <p className="font-semibold text-neutral-900 dark:text-neutral-100">Créer plusieurs créneaux d'un coup</p>
      <div className="space-y-2">
        <p className="text-sm font-medium">Jours</p>
        <div className="flex flex-wrap gap-2">
          {DAYS.map((d, i) => (
            <button key={d} type="button" className={chip(days.includes(i))} onClick={() => setDays(days.includes(i) ? days.filter((x) => x !== i) : [...days, i].sort())}>
              {d}
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium">Heures de début</p>
        <div className="flex flex-wrap items-center gap-2">
          {times.map((t) => (
            <button key={t} type="button" className={chip(true)} title="Retirer" onClick={() => setTimes(times.filter((x) => x !== t))}>
              {t} ✕
            </button>
          ))}
          <Input type="time" className="h-10 w-32" value={time} onChange={(e) => setTime(e.target.value)} />
          <Button
            size="sm"
            variant="secondary"
            disabled={!time || times.includes(time)}
            onClick={() => {
              setTimes([...times, time].sort());
              setTime("");
            }}
          >
            + Ajouter
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Field label="Durée (minutes)">
          <Input type="number" min={10} step={5} value={duration} onChange={(e) => setDuration(Math.max(10, Number(e.target.value) || 60))} />
        </Field>
        <Field label="À partir du">
          <Input type="date" value={from} min={today} onChange={(e) => setFrom(e.target.value || today)} />
        </Field>
        <Field label="Pendant (semaines)">
          <Input type="number" min={1} max={26} value={weeks} onChange={(e) => setWeeks(Math.min(26, Math.max(1, Number(e.target.value) || 1)))} />
        </Field>
      </div>
      {extra}
      <Button
        disabled={!slots.length || busy}
        onClick={async () => {
          setBusy(true);
          try {
            await onCreate(slots);
            toast(slots.length + " créneaux créés ✓");
          } catch (e) {
            toast((e as Error).message, "error");
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "…" : `Créer ${slots.length} créneau${slots.length > 1 ? "x" : ""}`}
      </Button>
    </Card>
  );
}

// ------------------------------------------------------------------ reply to a customer

/**
 * « Répondre » to a customer from the app: a message written here leaves by email in the business's name, and the
 * customer's answer reaches the business's pro address. <ReplyButton to={m.email} subject={"Re : " + m.subject} onSent={…} />
 */
export function ReplyButton({ to, subject, quote, onSent }: { to: string; subject: string; quote?: string; onSent?: () => void }) {
  const { supabase } = useContent();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(subject);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const base = env.paymentsUrl ? env.paymentsUrl.replace("/api/pay/", "/api/app-notify/") : "";
  if (!base || !to) return null;
  return (
    <>
      <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
        Répondre
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={"Répondre à " + to}
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button
              disabled={busy || !body.trim()}
              onClick={async () => {
                if (!supabase) return;
                setBusy(true);
                try {
                  const { data } = await supabase.auth.getSession();
                  const res = await fetch(base + "/reply", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      accessToken: data.session?.access_token ?? "",
                      to,
                      subject: title,
                      body: body + (quote ? "\n\n> " + quote.split("\n").join("\n> ") : ""),
                    }),
                  });
                  if (!res.ok)
                    throw new Error(
                      (
                        (await res.json().catch(() => ({}))) as {
                          error?: string;
                        }
                      ).error || "Envoi impossible",
                    );
                  toast("Réponse envoyée ✓");
                  setOpen(false);
                  setBody("");
                  onSent?.();
                } catch (e) {
                  toast((e as Error).message, "error");
                } finally {
                  setBusy(false);
                }
              }}
            >
              {busy ? "…" : "Envoyer"}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Objet">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} />
          </Field>
          <Field label="Message">
            <Textarea value={body} onChange={(e) => setBody(e.target.value)} rows={8} autoFocus />
          </Field>
          {quote && <p className="line-clamp-4 border-l-2 border-black/10 pl-3 text-sm opacity-70 dark:border-white/15">{quote}</p>}
        </div>
      </Dialog>
    </>
  );
}

// ------------------------------------------------------------------ mailbox

type MailServer = { host: string; port: number; secure: boolean };
type MailFolder = {
  path: string;
  name: string;
  role: "inbox" | "sent" | "drafts" | "junk" | "trash" | "archive" | "other";
  total: number;
  unseen: number;
};
type MailItem = {
  uid: number;
  /** « Toutes les boîtes »: the mailbox of this email. */
  account?: number;
  from: string;
  fromEmail: string;
  to: string;
  subject: string;
  date: string;
  seen: boolean;
  flagged: boolean;
  attachments: boolean;
};
type MailFull = {
  uid: number;
  from: string;
  fromEmail: string;
  to: string;
  cc: string;
  subject: string;
  date: string;
  text: string;
  html: string;
  messageId: string;
  references: string;
  attachments: { index: number; name: string; size: number; type: string }[];
};
type MailDraft = {
  /** The mailbox it is sent from. */
  account?: number;
  to: string;
  cc: string;
  bcc: string;
  subject: string;
  body: string;
  inReplyTo?: string;
  references?: string;
  draftUid?: number;
  attachments: { name: string; type: string; data: string; size: number }[];
  showCc: boolean;
};

type MailSignature = {
  on: boolean;
  name?: string;
  role?: string;
  style?: "card" | "simple";
  font?: string;
  note?: string;
  button?: string;
  hideSlogan?: boolean;
  hideAddress?: boolean;
  hideButton?: boolean;
  frame?: boolean;
};
const SIGNATURE_FONTS = ["Great Vibes", "Dancing Script", "Playfair Display", "Cormorant Garamond", "Lora", "Montserrat", "Poppins", "Nunito"];
type MailAccount = {
  id: number;
  email: string;
  watch: boolean;
  every: number;
  signature: MailSignature;
  oauth: string | null;
  shared: boolean;
  mine: boolean;
  unclaimed: boolean;
};
type MailStatus = {
  connected: boolean;
  accounts: MailAccount[];
  oauth: string[];
};
const blankDraft = (): MailDraft => ({
  to: "",
  cc: "",
  bcc: "",
  subject: "",
  body: "",
  attachments: [],
  showCc: false,
});

// Line icons in the app's colours (they take the colour of the text around them, like the rest of the design).
const MAIL_ICONS = {
  threads: '<path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  sent: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  drafts: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  archive: '<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
  junk: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  other: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  reply: '<path d="M9 17 4 12l5-5"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/>',
  replyAll: '<path d="m7 17-5-5 5-5"/><path d="m12 17-5-5 5-5"/><path d="M22 18v-2a4 4 0 0 0-4-4H7"/>',
  forward: '<path d="m15 17 5-5-5-5"/><path d="M4 18v-2a4 4 0 0 1 4-4h12"/>',
  star: '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
  unread: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  read: '<path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z"/><path d="m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10"/>',
  more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  write: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  settings: '<path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>',
  clip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  move: '<path d="M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1"/><path d="M2 13h10"/><path d="m9 16 3-3-3-3"/>',
  remove: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="m10 11 4 4"/><path d="m14 11-4 4"/>',
  open: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  keyboard: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 12h.01M12 12h.01M16 12h.01M7 16h10"/>',
} as const;
type MailIconName = keyof typeof MAIL_ICONS;
function MailIcon({ name, filled, className }: { name: MailIconName; filled?: boolean; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-[1.15rem] shrink-0", className)}
      dangerouslySetInnerHTML={{ __html: MAIL_ICONS[name] }}
    />
  );
}

/** One email in the list: right-click (computer) or long press (phone) opens its menu; swipe right = archive, left = bin. */
function MailRow({
  m,
  active,
  outgoing,
  date,
  canArchive,
  onOpen,
  onStar,
  onSwipe,
  onMenu,
  checked,
  selecting,
  onSelect,
  count = 1,
  box,
}: {
  /** Emails in this conversation. */
  count?: number;
  /** « Toutes les boîtes »: the mailbox it arrived in. */
  box?: string;
  checked: boolean;
  /** Selection under way: a tap selects instead of opening. */
  selecting: boolean;
  onSelect: (range: boolean) => void;
  m: MailItem;
  active: boolean;
  outgoing: boolean;
  date: string;
  canArchive: boolean;
  onOpen: () => void;
  onStar: () => void;
  onSwipe: (to: "archive" | "trash") => void;
  onMenu: (x: number, y: number) => void;
}) {
  const [dx, setDx] = useState(0);
  const g = useRef<{
    x: number;
    y: number;
    dir: "h" | "v" | null;
    press: ReturnType<typeof setTimeout> | null;
    menu: boolean;
  } | null>(null);
  const LIMIT = 90;
  const who = outgoing ? m.to || "—" : m.from || m.fromEmail;
  const initial = (who.replace(/^[^\p{L}\p{N}]+/u, "")[0] ?? "?").toUpperCase();
  return (
    <div className="relative overflow-hidden rounded-2xl" translate="no">
      {dx !== 0 && (
        <div className={cn("absolute inset-0 flex items-center px-5 text-sm font-medium text-white", dx > 0 ? "justify-start bg-[var(--brand)]" : "justify-end bg-red-600")}>
          {dx > 0 ? (
            <span className="flex items-center gap-2">
              <MailIcon name="archive" /> Archiver
            </span>
          ) : (
            <span className="flex items-center gap-2">
              Corbeille <MailIcon name="trash" />
            </span>
          )}
        </div>
      )}
      <div
        role="button"
        tabIndex={0}
        onClick={(e) => {
          if (g.current?.menu) return;
          // Ctrl / ⌘ + click: add to the selection; Shift + click: select up to here.
          if (selecting || e.metaKey || e.ctrlKey || e.shiftKey) onSelect(e.shiftKey);
          else onOpen();
        }}
        onKeyDown={(e) => e.key === "Enter" && onOpen()}
        onContextMenu={(e) => {
          e.preventDefault();
          onMenu(e.clientX, e.clientY);
        }}
        onTouchStart={(e) => {
          const t = e.touches[0];
          const press = setTimeout(() => {
            if (!g.current || g.current.dir) return;
            g.current.menu = true;
            navigator.vibrate?.(10);
            onMenu(t.clientX, t.clientY);
          }, 500);
          g.current = {
            x: t.clientX,
            y: t.clientY,
            dir: null,
            press,
            menu: false,
          };
        }}
        onTouchMove={(e) => {
          const s = g.current;
          if (!s) return;
          const t = e.touches[0];
          const mx = t.clientX - s.x;
          const my = t.clientY - s.y;
          if (!s.dir && Math.abs(mx) + Math.abs(my) > 8) {
            s.dir = Math.abs(mx) > Math.abs(my) * 1.3 ? "h" : "v";
            if (s.press) clearTimeout(s.press);
          }
          if (s.dir === "h") setDx(Math.max(-160, Math.min(canArchive ? 160 : 0, mx)));
        }}
        onTouchEnd={() => {
          const s = g.current;
          if (s?.press) clearTimeout(s.press);
          if (s?.dir === "h" && Math.abs(dx) > LIMIT) onSwipe(dx > 0 ? "archive" : "trash");
          setDx(0);
          // The click that follows a long press must not open the email.
          setTimeout(() => {
            if (g.current === s) g.current = null;
          }, 50);
        }}
        style={dx ? { transform: `translateX(${dx}px)` } : undefined}
        className={cn(
          "group relative flex cursor-pointer select-none items-start gap-3 bg-white px-3 py-3 outline-none transition-colors [-webkit-touch-callout:none] focus-visible:ring-2 focus-visible:ring-[var(--brand)]/40 dark:bg-neutral-900",
          dx === 0 && "transition-transform",
          active ? "bg-[color-mix(in_srgb,var(--brand)_10%,white)] dark:bg-[color-mix(in_srgb,var(--brand)_18%,#171717)]" : "hover:bg-neutral-50 dark:hover:bg-white/5",
        )}
      >
        <button
          type="button"
          role="checkbox"
          aria-checked={checked}
          aria-label="Sélectionner"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(e.shiftKey);
          }}
          className={cn(
            "group/check mt-0.5 grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold transition",
            checked ? "bg-[var(--brand)] text-white" : m.seen ? "bg-neutral-100 text-neutral-500 dark:bg-white/10 dark:text-neutral-400" : "bg-[var(--brand)]/15 text-[var(--brand)]",
          )}
        >
          {checked ? (
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="size-4">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          ) : (
            <>
              <span className={cn(selecting ? "hidden" : "[@media(pointer:fine)]:group-hover/check:hidden")}>{initial}</span>
              <span className={cn("size-4 rounded-full border-2 border-current", selecting ? "block" : "hidden [@media(pointer:fine)]:group-hover/check:block")} />
            </>
          )}
        </button>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span className={cn("min-w-0 truncate text-sm", m.seen ? "text-neutral-700 dark:text-neutral-300" : "font-semibold text-neutral-900 dark:text-neutral-100")}>
              {outgoing ? "À : " : ""}
              {who}
              {count > 1 && <span className="ml-1.5 rounded-full bg-black/[0.06] px-1.5 text-xs font-medium text-neutral-600 dark:bg-white/10 dark:text-neutral-300">{count}</span>}
            </span>
            <span className={cn("shrink-0 text-xs", m.seen ? "text-neutral-500" : "font-semibold text-[var(--brand)]")}>{date}</span>
          </span>
          <span className="mt-0.5 flex items-center gap-1.5">
            <span className={cn("min-w-0 flex-1 truncate text-sm", m.seen ? "text-neutral-500 dark:text-neutral-400" : "font-medium text-neutral-800 dark:text-neutral-200")}>{m.subject}</span>
            {box && <span className="max-w-[40%] shrink-0 truncate rounded-full bg-[var(--brand)]/10 px-2 text-[11px] leading-5 text-[var(--brand)]">{box.split("@")[0]}</span>}
            {m.attachments && <MailIcon name="clip" className="size-3.5 text-neutral-400" />}
            <button
              type="button"
              aria-label={m.flagged ? "Ne plus suivre" : "Suivre"}
              onClick={(e) => {
                e.stopPropagation();
                onStar();
              }}
              className={cn(
                "-m-1.5 grid size-8 place-items-center rounded-full transition hover:bg-black/5 dark:hover:bg-white/10",
                m.flagged ? "text-amber-500" : "text-neutral-400 opacity-0 group-hover:opacity-100 max-lg:opacity-60",
              )}
            >
              <MailIcon name="star" filled={m.flagged} className="size-4" />
            </button>
          </span>
        </span>
        {!m.seen && <span className="absolute left-1 top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-[var(--brand)]" />}
      </div>
    </div>
  );
}

type MenuItem = { label: string; icon: MailIconName; run: () => void; danger?: boolean } | "-";

/** Menu at the place of the click (or at the finger), kept inside the screen. Escape / click elsewhere closes it. */
function MailMenu({ at, items, onClose }: { at: { x: number; y: number }; items: MenuItem[]; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ left: at.x, top: at.y });
  useEffect(() => {
    const el = ref.current;
    if (el) {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      setPos({
        left: Math.max(8, Math.min(at.x, window.innerWidth - w - 8)),
        top: Math.max(8, Math.min(at.y, window.innerHeight - h - 8)),
      });
      el.querySelector<HTMLButtonElement>("button")?.focus();
    }
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    window.addEventListener("resize", onClose);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("resize", onClose);
    };
  }, [at.x, at.y, onClose]);
  return (
    <div
      className="fixed inset-0 z-[90]"
      onClick={onClose}
      onContextMenu={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div
        ref={ref}
        role="menu"
        style={pos}
        onClick={(e) => e.stopPropagation()}
        className="absolute max-h-[80vh] min-w-56 overflow-y-auto rounded-2xl border border-black/5 bg-white p-1.5 shadow-xl shadow-black/10 dark:border-white/10 dark:bg-neutral-900"
      >
        {items.map((it, i) =>
          it === "-" ? (
            <div key={i} className="my-1 h-px bg-black/5 dark:bg-white/10" />
          ) : (
            <button
              key={i}
              type="button"
              role="menuitem"
              onClick={() => {
                onClose();
                it.run();
              }}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm outline-none transition focus-visible:bg-black/5 dark:focus-visible:bg-white/10",
                it.danger ? "text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10" : "text-neutral-800 hover:bg-black/5 dark:text-neutral-200 dark:hover:bg-white/10",
              )}
            >
              <MailIcon name={it.icon} className={it.danger ? "" : "text-neutral-500 dark:text-neutral-400"} />
              {it.label}
            </button>
          ),
        )}
      </div>
    </div>
  );
}

async function mailCall<T>(supabase: NonNullable<ReturnType<typeof useContent>["supabase"]>, action: string, body: Record<string, unknown> = {}): Promise<T> {
  const base = env.paymentsUrl ? env.paymentsUrl.replace("/api/pay/", "/api/app-notify/") : "";
  const { data } = await supabase.auth.getSession();
  const res = await fetch(base + "/mailbox/" + action, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...body,
      accessToken: data.session?.access_token ?? "",
    }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((json as { error?: string }).error || "Erreur " + res.status);
  return json as T;
}

/**
 * Unread emails of the connected mailbox, refreshed every 2 minutes: the counter next to « Boîte mail » in the menu
 * and on the icon of the installed app. 0 when no mailbox is connected.
 * { id: "mailbox", label: "Boîte mail", icon: <Inbox />, element: <Mailbox />, wide: true, badge: useMailUnread() }
 */
export function useMailUnread() {
  const { supabase } = useContent();
  const n = useBadge("mail");
  useEffect(() => {
    if (!supabase || !env.paymentsUrl) return;
    let stop = false;
    const tick = () => {
      if (document.visibilityState !== "visible") return;
      mailCall<{ unseen: number }>(supabase, "unseen")
        .then((r) => !stop && setBadge("mail", r.unseen))
        .catch(() => undefined);
    };
    tick();
    const t = setInterval(tick, 120_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      stop = true;
      clearInterval(t);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [supabase]);
  return n;
}

/** Web addresses in a message become links (e.g. Google's page to create an app password). */
function linkify(text: string): ReactNode {
  return text.split(/((?:https?:\/\/)?(?:[\w-]+\.)+[a-z]{2,}\/[\w\-./?=&%#]*[\w/])/i).map((part, i) =>
    i % 2 ? (
      <a key={i} href={/^https?:/.test(part) ? part : "https://" + part} target="_blank" rel="noreferrer" className="font-medium underline">
        {part}
      </a>
    ) : (
      part
    ),
  );
}

/** Settings of one mailbox: alerts for new emails, signature (built from the app's brand and contact details), removal. */
function MailAccountSettings({
  acc,
  single,
  back,
  onChange,
  onRemoved,
}: {
  acc: MailAccount;
  single: boolean;
  back: string;
  onChange: (s: MailStatus | null, patch?: Partial<MailAccount>) => void;
  onRemoved: () => void;
}) {
  const { supabase } = useContent();
  const call = <T,>(action: string, body: Record<string, unknown> = {}) => mailCall<T>(supabase!, action, { account: acc.id, ...body });
  const [busy, setBusy] = useState(false);
  const [sig, setSig] = useState(acc.signature);
  // Shown at once from the last time (kept on this device), then refreshed.
  const cacheKey = "usin:signature:" + acc.id;
  const [preview, setPreviewState] = useState<{ html: string; framed: string } | null>(() => {
    try {
      return JSON.parse(localStorage.getItem(cacheKey) ?? "null");
    } catch {
      return null;
    }
  });
  const setPreview = (r: { html: string; framed?: string }) => {
    const v = { html: r.html, framed: r.framed ?? "" };
    setPreviewState(v);
    try {
      localStorage.setItem(cacheKey, JSON.stringify(v));
    } catch {}
  };
  useEffect(() => {
    void call<{ html: string; framed?: string }>("signature")
      .then(setPreview)
      .catch(() => setPreviewState((p) => p ?? { html: "", framed: "" }));
  }, [acc.id]);
  const watch = async (on: boolean, every: number) => {
    setBusy(true);
    try {
      const r = await call<{ watch: boolean; every: number }>("watch", {
        on,
        every,
        url: back,
      });
      onChange(null, { watch: r.watch, every: r.every });
      toast(r.watch ? "Vous serez prévenu des nouveaux emails ✓" : "Alertes des nouveaux emails coupées ✓");
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setBusy(false);
    }
  };
  const share = async (input: { shared?: boolean; claim?: boolean }) => {
    setBusy(true);
    try {
      onChange(await call<MailStatus>("share", input));
      toast("Enregistré ✓");
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setBusy(false);
    }
  };
  const saveSig = async (next: MailAccount["signature"]) => {
    setSig(next);
    setBusy(true);
    try {
      const r = await call<{ html: string; framed?: string }>("signature-set", next);
      setPreview(r);
      onChange(null, { signature: next });
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card className="space-y-5 p-4 sm:p-5">
      <p className="flex items-center gap-2 font-semibold text-neutral-900 dark:text-neutral-100">
        <MailIcon name="inbox" className="text-[var(--brand)]" />
        <span className="min-w-0 truncate">{acc.email}</span>
        {acc.oauth && <Badge tone="neutral">{acc.oauth === "microsoft" ? "Microsoft" : "Google"}</Badge>}
      </p>
      {acc.unclaimed && (
        <div className="space-y-2 rounded-xl bg-amber-500/10 p-3 text-sm">
          <p>Cette boîte a été connectée avant le choix « privée / partagée ». Si c'est la vôtre, elle redevient visible par vous seul(e).</p>
          <Button size="sm" disabled={busy} onClick={() => void share({ claim: true, shared: false })}>
            C'est ma boîte
          </Button>
        </div>
      )}
      {(acc.mine || acc.unclaimed) && (
        <div className="space-y-1">
          <Switch label="Boîte partagée avec les autres administrateurs" checked={acc.shared} disabled={busy} onChange={(shared) => void share({ shared })} />
          <p className="text-xs leading-relaxed text-neutral-500">Pour une adresse commune (info@, contact@…). Sinon, vous seul(e) voyez cette boîte et recevez ses alertes.</p>
        </div>
      )}
      {!acc.mine && !acc.unclaimed && <p className="text-xs text-neutral-500">Boîte partagée par un autre administrateur.</p>}
      <div className="space-y-2">
        <Switch label="Me prévenir des nouveaux emails dans l'appli" checked={acc.watch} disabled={busy} onChange={(on) => void watch(on, acc.every)} />
        {acc.watch && (
          <Field label="Vérifier la boîte">
            <Select value={String(acc.every)} disabled={busy} onChange={(e) => void watch(true, Number(e.target.value))}>
              <option value="1">Toutes les minutes</option>
              <option value="2">Toutes les 2 minutes</option>
              <option value="5">Toutes les 5 minutes</option>
            </Select>
          </Field>
        )}
        <p className="text-xs leading-relaxed text-neutral-500">
          Une notification dans l'appli et sur votre téléphone pour chaque nouvel email. Dès qu'une boîte vous prévient, les alertes de l'appli (réservations, messages, avis…) ne vous sont plus
          envoyées par email : vous les voyez dans l'appli et sur votre téléphone. Vos clients reçoivent toujours leurs emails.
        </p>
      </div>
      <div className="space-y-3 border-t border-black/5 pt-4 dark:border-white/10">
        <Switch label="Signature automatique" checked={sig.on} disabled={busy} onChange={(on) => void saveSig({ ...sig, on })} />
        <p className="text-xs leading-relaxed text-neutral-500">Faite avec le logo, le nom, les couleurs et les coordonnées de votre site, avec votre nom et votre téléphone de « Mon profil » (votre photo en haut à droite) : elle suit toute seule vos changements. Chaque administrateur a la sienne.</p>
        {sig.on && (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Nom affiché" hint="Sinon, celui de votre profil">
                <Input value={sig.name ?? ""} onChange={(e) => setSig({ ...sig, name: e.target.value })} onBlur={() => void saveSig(sig)} placeholder="ex. Anne Kételair" />
              </Field>
              <Field label="Votre fonction" hint="Facultatif">
                <Input value={sig.role ?? ""} onChange={(e) => setSig({ ...sig, role: e.target.value })} onBlur={() => void saveSig(sig)} placeholder="ex. Thérapeute énergéticienne" />
              </Field>
            </div>
            <details className="group rounded-xl border border-black/5 px-3 py-2 dark:border-white/10">
              <summary className="cursor-pointer select-none py-1 text-sm font-medium">Personnaliser la carte</summary>
              <div className="space-y-3 pt-2 pb-1">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Style" hint={sig.style === "simple" ? "Texte seul : s'affiche partout" : "Carte de visite avec les polices de l'appli"}>
                    <Select value={sig.style ?? "card"} onChange={(e) => void saveSig({ ...sig, style: e.target.value === "simple" ? "simple" : undefined })}>
                      <option value="card">Carte de visite</option>
                      <option value="simple">Simple (texte)</option>
                    </Select>
                  </Field>
                  <Field label="Police du nom" hint="Sinon, celle des titres de l'appli">
                    <Select value={sig.font ?? ""} onChange={(e) => void saveSig({ ...sig, font: e.target.value || undefined })}>
                      <option value="">Celle de l'appli</option>
                      {SIGNATURE_FONTS.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Phrase en plus" hint="Horaires, offre du moment… (facultatif)">
                    <Input value={sig.note ?? ""} maxLength={140} onChange={(e) => setSig({ ...sig, note: e.target.value })} onBlur={() => void saveSig(sig)} placeholder="ex. Sur rendez-vous, du mardi au samedi" />
                  </Field>
                  <Field label="Texte du bouton" hint="Sinon, l'adresse du site">
                    <Input value={sig.button ?? ""} maxLength={40} onChange={(e) => setSig({ ...sig, button: e.target.value })} onBlur={() => void saveSig(sig)} placeholder="ex. Prendre rendez-vous" />
                  </Field>
                </div>
                <div className="grid gap-1 sm:grid-cols-3">
                  <Switch label="Slogan" checked={!sig.hideSlogan} disabled={busy} onChange={(v) => void saveSig({ ...sig, hideSlogan: !v || undefined })} />
                  <Switch label="Adresse" checked={!sig.hideAddress} disabled={busy} onChange={(v) => void saveSig({ ...sig, hideAddress: !v || undefined })} />
                  <Switch label="Bouton du site" checked={!sig.hideButton} disabled={busy} onChange={(v) => void saveSig({ ...sig, hideButton: !v || undefined })} />
                </div>
              </div>
            </details>
            <Switch label="Mettre tout l'email dans le cadre de la marque" checked={Boolean(sig.frame)} disabled={busy} onChange={(v) => void saveSig({ ...sig, frame: v || undefined })} />
            <p className="-mt-2 text-xs leading-relaxed text-neutral-500">Comme un papier à lettre : en-tête avec le logo, page blanche sur un fond aux couleurs de l'appli, pied de page. Les citations des réponses restent en dessous.</p>
            {preview === null ? (
              <Skeleton className="h-24" />
            ) : preview.framed || preview.html ? (
              <iframe
                title="Aperçu"
                sandbox=""
                srcDoc={'<body style="margin:' + (preview.framed ? 0 : 12) + 'px;background:#fff">' + (preview.framed || preview.html) + "</body>"}
                className={cn("w-full rounded-xl border border-black/5 bg-white dark:border-white/10", preview.framed ? "h-[30rem]" : "h-60")}
              />
            ) : null}
          </>
        )}
      </div>
      <div className="border-t border-black/5 pt-4 dark:border-white/10">
        <Button
          variant="outline"
          disabled={busy}
          onClick={async () => {
            if (!(await confirmAction(`Retirer ${acc.email} de l'appli ? (vos emails ne sont pas supprimés)`))) return;
            const s = await call<MailStatus>("disconnect");
            onChange(s);
            onRemoved();
          }}
        >
          {single ? "Déconnecter la boîte mail" : "Retirer cette boîte"}
        </Button>
      </div>
    </Card>
  );
}

/**
 * The business's own mailbox in the console, like a modern mail app: folders (réception, envoyés, brouillons, spam,
 * corbeille, archives…), search, star, unread, archive, spam, bin, move, attachments (read and send), reply / reply
 * all / forward, drafts. Any IMAP / SMTP provider; the settings are found from the address; the password stays on
 * Usin's server, encrypted. Emails stay in the mailbox (phone and computer unchanged). <Mailbox />
 */
/** « Toutes les boîtes » in the picker; in that view a row's key holds its mailbox (key = mailbox × 10¹⁰ + uid). */
const ALL = -1;
const KEY = 1e10;
const threadKey = (s: string) => {
  let t = s.trim();
  for (let i = 0; i < 5; i++) t = t.replace(/^(?:re|tr|fw|fwd|aw|wg|sv|antw|réf)\s*(?:\[\d+\])?\s*:\s*/i, "").trim();
  return t.toLowerCase();
};
type ThreadItem = MailItem & { folder: string };

/** A message left with the site's contact form. */
export type SiteMessage = { id: string; name: string; email: string; phone?: string | null; subject?: string | null; message: string; created_at: string; handled: boolean };

/** The messages of the site not handled yet: counter of the menu (refreshed every 2 minutes). */
export function useSiteUnread() {
  const { supabase } = useContent();
  const n = useBadge("messages");
  useEffect(() => {
    if (!supabase) return;
    const tick = async () => {
      if (document.visibilityState !== "visible") return;
      const { count } = await supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("handled", false);
      if (typeof count === "number") setBadge("messages", count);
    };
    void tick();
    const t = setInterval(() => void tick(), 120_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [supabase]);
  return n;
}

/** Paid orders with something to hand over, not yet ready (files and videos are delivered at once): counter of « Clients » (refreshed every 2 minutes; nothing without a shop). */
export function useOrdersToPrepare() {
  const { supabase } = useContent();
  const n = useBadge("clients");
  useEffect(() => {
    if (!supabase) return;
    let t: ReturnType<typeof setInterval> | null = null;
    const tick = async () => {
      if (document.visibilityState !== "visible") return;
      const { count, error } = await supabase.from("usin_orders").select("id", { count: "exact", head: true }).in("status", ["paid", "preparing"]).neq("delivery", "none");
      if (error && t) clearInterval(t);
      if (typeof count === "number") setBadge("clients", count);
    };
    t = setInterval(() => void tick(), 120_000);
    void tick();
    window.addEventListener("usin:orders", tick);
    return () => {
      window.removeEventListener("usin:orders", tick);
      if (t) clearInterval(t);
    };
  }, [supabase]);
  return n;
}

/** The messages of the site: read, answer, call, mark as handled, correct, delete, export. */
function useSiteMessages(on: boolean) {
  const { supabase } = useContent();
  const [items, setItems] = useState<SiteMessage[] | null>(on ? null : []);
  const load = async () => {
    if (!on || !supabase) return;
    const { data, error } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(1000);
    if (error) return setItems((x) => x ?? []);
    setItems((data ?? []) as SiteMessage[]);
    setBadge("messages", ((data ?? []) as SiteMessage[]).filter((m) => !m.handled).length);
  };
  useEffect(() => {
    void load();
    if (!on) return;
    const t = setInterval(() => document.visibilityState === "visible" && void load(), 60_000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase, on]);
  const update = async (id: string, patch: Partial<SiteMessage>) => {
    const { error } = await supabase!.from("contact_messages").update(patch).eq("id", id);
    if (error) toast(error.message, "error");
    await load();
    return !error;
  };
  const remove = async (id: string) => {
    if (!(await confirmAction("Supprimer ce message ?"))) return false;
    const { error } = await supabase!.from("contact_messages").delete().eq("id", id);
    if (error) toast(error.message, "error");
    await load();
    return !error;
  };
  const exportCsv = () => {
    const esc = (v: unknown) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
    const csv = ["Date;Nom;Email;Téléphone;Sujet;Message;Traité", ...(items ?? []).map((m) => [m.created_at, m.name, m.email, m.phone, m.subject, m.message, m.handled ? "Oui" : "Non"].map(esc).join(";"))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = "messages-du-site.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return { items, load, update, remove, exportCsv };
}

function SiteMessageView({ m, onBack, box }: { m: SiteMessage; onBack?: () => void; box: ReturnType<typeof useSiteMessages> }) {
  const [fix, setFix] = useState<{ name: string; email: string } | null>(null);
  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        {onBack && <Button size="sm" variant="ghost" onClick={onBack}><MailIcon name="back" />Retour</Button>}
        <Badge tone="brand">Message du site</Badge>
        <Badge tone={m.handled ? "success" : "warning"}>{m.handled ? "Traité" : "À traiter"}</Badge>
        <span className="ml-auto text-sm text-neutral-500">{new Date(m.created_at).toLocaleString(undefined, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}</span>
      </div>
      <div translate="no">
        <h3 className="text-xl font-semibold leading-snug text-neutral-900 dark:text-neutral-100">{m.subject || "Message de " + m.name}</h3>
        <p className="mt-1 break-words text-sm text-neutral-600 dark:text-neutral-400">{[m.name, m.email, m.phone].filter(Boolean).join(" · ")}</p>
      </div>
      <p translate="no" className="whitespace-pre-line break-words text-base leading-relaxed text-neutral-800 dark:text-neutral-200">{m.message}</p>
      <div className="flex flex-wrap gap-2 border-t border-black/5 pt-4 dark:border-white/10">
        <ReplyButton to={m.email} subject={"Re : " + (m.subject || "votre message")} quote={m.message} onSent={() => void box.update(m.id, { handled: true })} />
        {m.phone && <a href={"tel:" + m.phone.replace(/[^\d+]/g, "")} className="inline-flex min-h-9 items-center rounded-full bg-[var(--brand)]/10 px-4 text-sm font-medium text-[var(--brand)]">Appeler</a>}
        <Button size="sm" variant="outline" onClick={() => void box.update(m.id, { handled: !m.handled })}>{m.handled ? "Marquer à traiter" : "Marquer traité"}</Button>
        <Button size="sm" variant="ghost" onClick={() => setFix({ name: m.name, email: m.email })}>Corriger le nom ou l'email</Button>
        <Button size="sm" variant="ghost" className="text-red-600" onClick={async () => { if (await box.remove(m.id)) onBack?.(); }}>Supprimer</Button>
      </div>
      <Dialog open={Boolean(fix)} onClose={() => setFix(null)} title="Corriger le nom ou l'email" footer={<Button onClick={async () => { if (fix && (await box.update(m.id, { name: fix.name.trim(), email: fix.email.trim() }))) setFix(null); }}>Enregistrer</Button>}>
        <Field label="Nom"><Input value={fix?.name ?? ""} onChange={(e) => setFix((x) => x && { ...x, name: e.target.value })} /></Field>
        <Field label="Email"><Input type="email" value={fix?.email ?? ""} onChange={(e) => setFix((x) => x && { ...x, email: e.target.value })} /></Field>
      </Dialog>
    </div>
  );
}
function SiteMessageRow({ m, date, active, onOpen }: { m: SiteMessage; date: string; active: boolean; onOpen: () => void }) {
  return (
    <button type="button" translate="no" onClick={onOpen} className={cn("flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition", active ? "bg-[var(--brand)]/10" : "hover:bg-black/[0.03] dark:hover:bg-white/5")}>
      <span className={cn("size-2 shrink-0 rounded-full", !m.handled && "bg-[var(--brand)]")} />
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[var(--brand)]/15 font-semibold text-[var(--brand)]">{(m.name.trim()[0] ?? "?").toUpperCase()}</span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className={cn("min-w-0 truncate text-sm text-neutral-900 dark:text-neutral-100", !m.handled && "font-semibold")}>{m.name}</span>
          <span translate="yes" className="shrink-0 rounded-full bg-[var(--brand)]/10 px-2 text-[11px] font-medium leading-5 text-[var(--brand)]">Site</span>
          <span className="ml-auto shrink-0 text-xs text-neutral-500">{date}</span>
        </span>
        <span className={cn("block truncate text-sm", m.handled ? "text-neutral-500" : "font-medium text-neutral-800 dark:text-neutral-200")}>{m.subject || m.message}</span>
      </span>
    </button>
  );
}

/**
 * The mailbox. siteMessages: the messages of the contact form (table contact_messages) are in the same list as the
 * emails, marked « Site »; without a connected mailbox they are shown alone, with the connection just under.
 */
export function Mailbox({ siteMessages = false }: { siteMessages?: boolean } = {}) {
  const { supabase } = useContent();
  const site = useSiteMessages(siteMessages);
  const [openSite, setOpenSite] = useState<string | null>(null);
  const [onlySite, setOnlySite] = useState(false);
  const siteOpen = site.items?.find((m) => m.id === openSite);
  const dayOf = (d: string) => {
    const x = new Date(d);
    return x.toDateString() === new Date().toDateString() ? x.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }) : x.toLocaleDateString(undefined, { day: "numeric", month: "short" });
  };
  const exportSite = <Button size="sm" variant="outline" disabled={!site.items?.length} onClick={site.exportCsv}>Exporter</Button>;
  /** The messages of the site on their own (no mailbox, or while it loads). */
  const siteAlone = (after: ReactNode) => (
    <div className="space-y-6">
      <SectionTitle title="Messages du site">{exportSite}</SectionTitle>
      {!site.items ? <Skeleton className="h-40" /> : siteOpen ? <Card className="p-0"><SiteMessageView m={siteOpen} box={site} onBack={() => setOpenSite(null)} /></Card> : site.items.length ? (
        <Card className="space-y-0.5 p-1.5">{site.items.map((m) => <SiteMessageRow key={m.id} m={m} date={dayOf(m.created_at)} active={false} onOpen={() => setOpenSite(m.id)} />)}</Card>
      ) : <EmptyState title="Aucun message pour le moment" text="Les messages envoyés depuis votre site arrivent ici." />}
      {after}
    </div>
  );
  const base = env.paymentsUrl ? env.paymentsUrl.replace("/api/pay/", "/api/app-notify/") : "";
  // Several mailboxes (contact@, anne@…): every call is for the one shown.
  const accountRef = useRef<number | null>(null);
  const [account, setAccount] = useState<number | null>(null);
  const call = <T,>(action: string, body: Record<string, unknown> = {}) =>
    mailCall<T>(supabase!, action, {
      ...(accountRef.current && accountRef.current > 0 ? { account: accountRef.current } : {}),
      ...body,
    });
  /** The mailbox and real number of a row (they differ in « Toutes les boîtes »). */
  const split = (key: number) => (accountRef.current === ALL ? { account: Math.floor(key / KEY), uid: key % KEY } : { account: accountRef.current ?? undefined, uid: key });
  const callAt = <T,>(key: number, action: string, body: Record<string, unknown> = {}) => {
    const s = split(key);
    return mailCall<T>(supabase!, action, { ...body, ...(s.account && s.account > 0 ? { account: s.account } : {}), uid: s.uid });
  };
  // Conversations: the emails of one exchange on one line (switch kept on this device).
  // The earlier emails of a conversation stay folded (one line) until asked: on a phone the open email comes first.
  const [earlier, setEarlier] = useState(false);
  const [threads, setThreads] = useState(() => {
    try {
      return localStorage.getItem("usin:mail-threads") !== "off";
    } catch {
      return true;
    }
  });
  const [thread, setThread] = useState<ThreadItem[] | null>(null);
  const [opened, setOpened] = useState<Record<string, MailFull | "loading">>({});
  const [sigs, setSigs] = useState<Record<number, string>>({});
  const location = useLocation();
  const [status, setStatus] = useState<MailStatus | null>(null);
  const [adding, setAdding] = useState(false);
  const [signature, setSignature] = useState<{
    html: string;
    on: boolean;
  } | null>(null);
  const [menu, setMenu] = useState<{
    x: number;
    y: number;
    uid: number;
    reader?: boolean;
  } | null>(null);
  const [moving, setMoving] = useState<number[] | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  // Several emails at once: the avatar (or Ctrl / ⌘ + click, Shift + click for a range, « x » on the keyboard).
  const [selected, setSelected] = useState<number[]>([]);
  const [selecting, setSelecting] = useState(false);
  const anchor = useRef<number | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const keyHandler = useRef<((e: KeyboardEvent) => void) | null>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => keyHandler.current?.(e);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  // List and email side by side only when the section is wide enough (menu reduced, big screen); otherwise one at a time.
  const box = useRef<HTMLDivElement>(null);
  const [two, setTwo] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setTwo(el.clientWidth >= 880));
    ro.observe(el);
    setTwo(el.clientWidth >= 880);
    return () => ro.disconnect();
  }, [status?.connected]);
  const [error, setError] = useState<string | null>(null);
  const [folders, setFolders] = useState<MailFolder[]>([]);
  const [folder, setFolder] = useState("INBOX");
  const [list, setList] = useState<MailItem[] | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [openUid, setOpenUid] = useState<number | null>(null);
  const [full, setFull] = useState<MailFull | null>(null);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<MailDraft | null>(null);
  const cache = useMemo(() => new Map<string, MailFull>(), []);
  const openRef = useRef<number | null>(null);
  // Connection form
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [advanced, setAdvanced] = useState(false);
  const [imapS, setImapS] = useState<MailServer>({
    host: "",
    port: 993,
    secure: true,
  });
  const [smtpS, setSmtpS] = useState<MailServer>({
    host: "",
    port: 465,
    secure: true,
  });
  const [user, setUser] = useState("");

  const role = folders.find((f) => f.path === folder)?.role ?? "inbox";
  const current_ = status?.accounts.find((a) => a.id === account) ?? status?.accounts[0];
  const loadFolders = () =>
    (accountRef.current === ALL ? mailCall<{ unseen: number }>(supabase!, "unseen").then((r) => (setBadge("mail", r.unseen), [] as MailFolder[])) : call<MailFolder[]>("folders"))
      .then((fs) => {
        if (accountRef.current === ALL) return;
        setFolders(fs);
        // The counter of the menu: every mailbox together.
        if ((status?.accounts.length ?? 1) > 1)
          void mailCall<{ unseen: number }>(supabase!, "unseen")
            .then((r) => setBadge("mail", r.unseen))
            .catch(() => undefined);
        else setBadge("mail", fs.find((f) => f.role === "inbox")?.unseen ?? 0);
      })
      .catch(() => undefined);
  const switchTo = (id: number | null, s: MailStatus | null = status) => {
    setOnlySite(false);
    setOpenSite(null);
    accountRef.current = id;
    setAccount(id);
    setFolder("INBOX");
    setFolders([]);
    setOpenUid(null);
    setFull(null);
    setQuery("");
    setSearch("");
    cache.clear();
    setSignature(null);
    setThread(null);
    if (id === ALL && s?.connected) {
      void loadFolders();
      void load({ folder: "INBOX", search: "" });
    } else if (id && s?.connected) {
      void loadFolders();
      void load({ folder: "INBOX", search: "" });
      void call<{ html: string }>("signature")
        .then((r) =>
          setSignature({
            html: r.html,
            on: s.accounts.find((a) => a.id === id)?.signature.on ?? true,
          }),
        )
        .catch(() => undefined);
    }
  };
  const load = async (opts: { folder?: string; page?: number; search?: string } = {}) => {
    const f = opts.folder ?? folder;
    const p = opts.page ?? 1;
    const q = opts.search ?? query;
    setError(null);
    if (p === 1) {
      setList(null);
      setSelected([]);
    }
    try {
      const r =
        accountRef.current === ALL
          ? await mailCall<{ items: MailItem[]; hasMore: boolean }>(supabase!, "list-all", { page: p, search: q || undefined }).then((x) => ({
              ...x,
              items: x.items.map((m) => ({ ...m, uid: (m.account ?? 0) * KEY + m.uid })),
            }))
          : await call<{ items: MailItem[]; hasMore: boolean }>("list", {
              folder: f,
              page: p,
              search: q || undefined,
            });
      setList((old) => (p === 1 ? r.items : [...(old ?? []), ...r.items]));
      setHasMore(r.hasMore);
      setPage(p);
      // The first emails are fetched in the background: they open at once.
      void (async () => {
        for (const m of r.items.slice(0, 6)) {
          const k = accountRef.current + ":" + f + ":" + m.uid;
          if (cache.has(k)) continue;
          const one = await callAt<MailFull>(m.uid, "read", {
            folder: f,
            peek: true,
          }).catch(() => null);
          if (one) cache.set(k, one);
        }
      })();
    } catch (e) {
      setError((e as Error).message);
      setList([]);
    }
  };

  useEffect(() => {
    if (!base || !supabase) return;
    // Back from Microsoft's / Google's page: ?box=<new mailbox> or ?mailerr=<reason>.
    const params = new URLSearchParams(window.location.search);
    const wanted = Number(params.get("box")) || null;
    const failed = params.get("mailerr");
    if (wanted || failed) {
      params.delete("box");
      params.delete("mailerr");
      window.history.replaceState(null, "", window.location.pathname + (params.size ? "?" + params : ""));
      if (failed) toast(failed, "error");
    }
    call<MailStatus>("status")
      .then((s) => {
        setStatus(s);
        if (s.connected) switchTo(s.accounts.find((a) => a.id === wanted)?.id ?? s.accounts[0].id, s);
      })
      .catch((e: Error) => setError(e.message));
  }, [base, supabase]);

  // New emails appear on their own (every minute while the page is open).
  useEffect(() => {
    if (!status?.connected) return;
    const t = setInterval(() => {
      if (document.visibilityState !== "visible" || query || page > 1) return;
      void loadFolders();
      (accountRef.current === ALL
        ? mailCall<{ items: MailItem[]; hasMore: boolean }>(supabase!, "list-all", { page: 1 }).then((x) => ({ ...x, items: x.items.map((m) => ({ ...m, uid: (m.account ?? 0) * KEY + m.uid })) }))
        : call<{ items: MailItem[]; hasMore: boolean }>("list", { folder, page: 1 })
      )
        .then((r) => setList((old) => (old && r.items.length && old[0]?.uid === r.items[0]?.uid ? old : r.items)))
        .catch(() => undefined);
    }, 60_000);
    return () => clearInterval(t);
  }, [status?.connected, folder, query, page]);

  const openMail = async (m: MailItem) => {
    setOpenSite(null);
    openRef.current = m.uid;
    setOpenUid(m.uid);
    setThread(null);
    setEarlier(false);
    setOpened({});
    // The whole conversation (my answers included) is fetched next to it.
    if (threads && role !== "drafts") {
      // Opening a conversation reads all of it: its other unread emails of this folder are marked read too.
      const others = expand([m.uid]).filter((k) => k !== m.uid && list?.find((x) => x.uid === k && !x.seen));
      if (others.length) void act("read", others, undefined, true);
      const base = m.uid - split(m.uid).uid;
      void callAt<{ items: ThreadItem[] }>(m.uid, "thread", { subject: m.subject })
        .then((r) => {
          if (openRef.current !== m.uid) return;
          setThread(r.items.length > 1 ? r.items : null);
          const unread = r.items.filter((t) => t.folder === folder && !t.seen && t.uid !== split(m.uid).uid).map((t) => base + t.uid).filter((k) => !others.includes(k));
          if (unread.length) void act("read", unread, undefined, true);
        })
        .catch(() => undefined);
    }
    const k = accountRef.current + ":" + folder + ":" + m.uid;
    const hit = cache.get(k);
    setFull(hit ?? null);
    if (!m.seen) {
      setList((l) => l?.map((x) => (x.uid === m.uid ? { ...x, seen: true } : x)) ?? l);
      setFolders((fs) => fs.map((f) => (f.path === folder ? { ...f, unseen: Math.max(0, f.unseen - 1) } : f)));
      if (role === "inbox") setBadge("mail", Math.max(0, (folders.find((f) => f.path === folder)?.unseen ?? 1) - 1));
    }
    if (role === "drafts") {
      const d = hit ?? (await callAt<MailFull>(m.uid, "read", { folder, peek: true }).catch(() => null));
      if (d)
        setDraft({
          ...blankDraft(),
          to: d.to,
          cc: d.cc,
          subject: d.subject === "(sans objet)" ? "" : d.subject,
          body: d.text,
          draftUid: split(m.uid).uid,
          account: split(m.uid).account,
          showCc: Boolean(d.cc),
        });
      return;
    }
    if (hit) {
      if (!m.seen) void act("read", [m.uid], undefined, true);
      return;
    }
    try {
      const one = await callAt<MailFull>(m.uid, "read", { folder });
      cache.set(k, one);
      if (openRef.current === m.uid) setFull(one);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  /** A conversation's line stands for all its emails of this folder. */
  const expand = (keys: number[]) => {
    if (!threads || !list) return keys;
    const groups = new Map<string, number[]>();
    for (const x of list) {
      const g = (accountRef.current === ALL ? Math.floor(x.uid / KEY) + ":" : "") + threadKey(x.subject);
      groups.set(g, [...(groups.get(g) ?? []), x.uid]);
    }
    return Array.from(new Set(keys.flatMap((k) => {
      const x = list.find((y) => y.uid === k);
      return x ? groups.get((accountRef.current === ALL ? Math.floor(x.uid / KEY) + ":" : "") + threadKey(x.subject)) ?? [k] : [k];
    })));
  };
  const act = async (action: string, keys: number[], to?: string, only = false) => {
    const uids = only ? keys : expand(keys);
    const moving = !["read", "unread", "star", "unstar"].includes(action);
    setList((l) =>
      moving
        ? (l?.filter((x) => !uids.includes(x.uid)) ?? l)
        : (l?.map((x) =>
            uids.includes(x.uid)
              ? {
                  ...x,
                  seen: action === "read" ? true : action === "unread" ? false : x.seen,
                  flagged: action === "star" ? true : action === "unstar" ? false : x.flagged,
                }
              : x,
          ) ?? l),
    );
    if (moving && openUid && uids.includes(openUid)) {
      setOpenUid(null);
      setFull(null);
    }
    try {
      // In « Toutes les boîtes », each mailbox gets its own emails.
      const byBox = new Map<number | undefined, number[]>();
      for (const k of uids) {
        const s2 = split(k);
        byBox.set(s2.account, [...(byBox.get(s2.account) ?? []), s2.uid]);
      }
      for (const [acc, real] of byBox) await mailCall(supabase!, "act", { ...(acc && acc > 0 ? { account: acc } : {}), uids: real, folder, action, to });
      if (moving || action === "read" || action === "unread") void loadFolders();
    } catch (e) {
      toast((e as Error).message, "error");
      void load({ page: 1 });
    }
  };

  const download = async (a: { index: number; name: string }) => {
    if (!full) return;
    try {
      const f = await callAt<{ name: string; type: string; data: string }>(openUid ?? full.uid, "attachment", { index: a.index, folder });
      const bytes = Uint8Array.from(atob(f.data), (ch) => ch.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: f.type || "application/octet-stream" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = f.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch (e) {
      toast((e as Error).message, "error");
    }
  };

  if (!base) return siteMessages ? siteAlone(null) : <EmptyState title="Boîte mail" text="Disponible sur le site publié." />;
  if (!status) {
    const wait = error ? <p className="text-sm text-red-600">{error}</p> : <Skeleton className="h-40" />;
    return siteMessages && error ? siteAlone(wait) : wait;
  }

  if (!status.connected || adding) {
    const connect = (
      <Card className="space-y-4 p-5">
        <div className="space-y-1">
          <p className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">{status.connected ? "Ajouter une boîte mail" : "Connecter ma boîte mail pro"}</p>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Lisez, répondez et écrivez vos emails ici, depuis votre adresse habituelle (OVH, Zimbra, Infomaniak, Gandi, Orange, Yahoo, iCloud, Gmail, Outlook…). Vos emails restent dans votre boîte :
            rien ne change sur votre téléphone ou votre ordinateur. Le mot de passe est chiffré et n'est jamais affiché.
          </p>
        </div>
        {status.oauth.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {status.oauth.map((provider) => (
              <Button
                key={provider}
                variant="outline"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    const r = await call<{ url: string }>("oauth-start", {
                      provider,
                      back: window.location.href,
                    });
                    window.location.href = r.url;
                  } catch (e) {
                    setError((e as Error).message);
                    setBusy(false);
                  }
                }}
              >
                {provider === "microsoft" ? "Se connecter avec Microsoft (Outlook, Hotmail, 365)" : "Se connecter avec Google (Gmail)"}
              </Button>
            ))}
          </div>
        )}
        <Field label="Adresse email">
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" />
        </Field>
        <Field label="Mot de passe de la boîte mail">
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        </Field>
        {/@(gmail|googlemail)\.com$/i.test(email.trim()) && (
          <p className="rounded-xl bg-[var(--brand)]/5 p-3 text-sm text-neutral-700 dark:text-neutral-300">
            Gmail : utilisez un <strong>mot de passe d'application</strong> (pas votre mot de passe habituel). Créez-le sur{" "}
            <a className="underline" href="https://myaccount.google.com/apppasswords" target="_blank" rel="noreferrer">
              myaccount.google.com/apppasswords
            </a>{" "}
            (la validation en deux étapes doit être activée), puis collez-le ici.
          </p>
        )}
        {/@(outlook|hotmail|live|msn)\.[a-z.]+$/i.test(email.trim()) && !status.oauth.includes("microsoft") && (
          <p className="rounded-xl bg-amber-500/10 p-3 text-sm text-neutral-700 dark:text-neutral-300">
            Outlook / Hotmail : Microsoft n'accepte plus les mots de passe pour les autres applis. La connexion « Se connecter avec Microsoft » arrive bientôt dans votre appli.
          </p>
        )}
        <button type="button" className="text-sm underline opacity-70" onClick={() => setAdvanced(!advanced)}>
          {advanced ? "Masquer les réglages avancés" : "Réglages avancés (si la connexion automatique échoue)"}
        </button>
        {advanced && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Serveur de réception (IMAP)">
              <Input value={imapS.host} placeholder="ex. ssl0.ovh.net" onChange={(e) => setImapS({ ...imapS, host: e.target.value.trim() })} />
            </Field>
            <Field label="Port IMAP">
              <Input
                type="number"
                value={imapS.port}
                onChange={(e) =>
                  setImapS({
                    ...imapS,
                    port: Number(e.target.value) || 993,
                    secure: Number(e.target.value) !== 143,
                  })
                }
              />
            </Field>
            <Field label="Serveur d'envoi (SMTP)">
              <Input value={smtpS.host} placeholder="ex. ssl0.ovh.net" onChange={(e) => setSmtpS({ ...smtpS, host: e.target.value.trim() })} />
            </Field>
            <Field label="Port SMTP">
              <Input
                type="number"
                value={smtpS.port}
                onChange={(e) =>
                  setSmtpS({
                    ...smtpS,
                    port: Number(e.target.value) || 465,
                    secure: Number(e.target.value) === 465,
                  })
                }
              />
            </Field>
            <Field label="Identifiant (si différent de l'adresse)">
              <Input value={user} onChange={(e) => setUser(e.target.value)} autoComplete="off" />
            </Field>
          </div>
        )}
        {error && <p className="text-sm text-red-600">{linkify(error)}</p>}
        <div className="flex flex-wrap gap-2">
          <Button
            disabled={busy || !email || !password}
            onClick={async () => {
              setBusy(true);
              setError(null);
              try {
                const s = await mailCall<MailStatus & { account: number }>(supabase!, "connect", {
                  email,
                  password,
                  ...(user ? { user } : {}),
                  ...(advanced && imapS.host && smtpS.host ? { imap: imapS, smtp: smtpS } : {}),
                });
                setStatus(s);
                setPassword("");
                setEmail("");
                setAdding(false);
                switchTo(s.account, s);
              } catch (e) {
                setError((e as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? "Connexion…" : "Connecter"}
          </Button>
          {adding && (
            <Button
              variant="ghost"
              onClick={() => {
                setAdding(false);
                setError(null);
              }}
            >
              Annuler
            </Button>
          )}
        </div>
      </Card>
    );
    return siteMessages && !adding ? siteAlone(connect) : connect;
  }

  const fmt = (d: string) => {
    const date = new Date(d);
    return date.toDateString() === new Date().toDateString()
      ? date.toLocaleTimeString(undefined, {
          hour: "2-digit",
          minute: "2-digit",
        })
      : date.toLocaleDateString(undefined, { day: "numeric", month: "short" });
  };
  const current = list?.find((m) => m.uid === openUid);
  const boxOf = (key: number) => status.accounts.find((a) => a.id === Math.floor(key / KEY))?.email ?? "";
  // One line per conversation (the newest email, how many, unread if one is).
  const rows: (MailItem & { count: number })[] = !list
    ? []
    : !threads
      ? list.map((m) => ({ ...m, count: 1 }))
      : (() => {
          const seen = new Map<string, MailItem & { count: number }>();
          for (const m of list) {
            const g = (account === ALL ? Math.floor(m.uid / KEY) + ":" : "") + threadKey(m.subject);
            const top = seen.get(g);
            if (!top) seen.set(g, { ...m, count: 1 });
            else seen.set(g, { ...top, count: top.count + 1, seen: top.seen && m.seen, flagged: top.flagged || m.flagged, attachments: top.attachments || m.attachments });
          }
          return Array.from(seen.values());
        })();
  // The messages of the site among the emails received, by date (only as far back as the emails already loaded).
  const words = query.trim().toLowerCase();
  const oldest = list?.length && hasMore && !onlySite ? +new Date(list[list.length - 1].date) : 0;
  const siteRows = !siteMessages || (role !== "inbox" && !onlySite) || !site.items ? [] : site.items.filter((m) => +new Date(m.created_at) >= oldest && (!words || [m.name, m.email, m.subject, m.message, m.phone].some((x) => String(x ?? "").toLowerCase().includes(words))));
  const mixed: ({ at: number; mail: MailItem & { count: number } } | { at: number; msg: SiteMessage })[] = [...(onlySite ? [] : rows.map((m) => ({ at: +new Date(m.date), mail: m }))), ...siteRows.map((m) => ({ at: +new Date(m.created_at), msg: m }))].sort((a, b) => (siteRows.length ? b.at - a.at : 0));
  const outgoing = role === "sent" || role === "drafts";
  const fullOf = async (m: MailItem) =>
    cache.get(accountRef.current + ":" + folder + ":" + m.uid) ?? (openUid === m.uid && full ? full : await callAt<MailFull>(m.uid, "read", { folder, peek: true }).catch(() => null));
  /** The mailbox an answer leaves from: the one of the email, else the one shown, else the person's first. */
  const fromBox = (key?: number | null) => {
    const a = key != null ? split(key).account : undefined;
    return a && a > 0 ? a : accountRef.current && accountRef.current > 0 ? accountRef.current : (status.accounts.find((x) => x.mine) ?? status.accounts[0])?.id;
  };
  const compose = (d: MailDraft) => {
    const acc = d.account ?? fromBox(openUid);
    setDraft({ ...d, account: acc });
    if (acc && sigs[acc] === undefined)
      void mailCall<{ html: string }>(supabase!, "signature", { account: acc })
        .then((r) => setSigs((x) => ({ ...x, [acc]: status.accounts.find((a) => a.id === acc)?.signature.on === false ? "" : r.html })))
        .catch(() => undefined);
  };
  const reply = (f: MailFull | null, all: boolean) => {
    if (!f) return;
    const others = all
      ? [f.to, f.cc]
          .join(",")
          .split(",")
          .map((x) => x.trim())
          .filter((x) => x && !x.toLowerCase().includes((current_?.email ?? "").toLowerCase()) && !x.includes(f.fromEmail))
      : [];
    compose({
      ...blankDraft(),
      to: f.fromEmail,
      cc: others.join(", "),
      showCc: others.length > 0,
      subject: /^re\s*:/i.test(f.subject) ? f.subject : "Re : " + f.subject,
      body:
        "\n\n" +
        `Le ${new Date(f.date).toLocaleString()}, ${f.from} a écrit :\n` +
        f.text
          .split("\n")
          .slice(0, 60)
          .map((l) => "> " + l)
          .join("\n"),
      inReplyTo: f.messageId,
      references: f.references,
    });
  };
  const forward = (f: MailFull | null) =>
    f &&
    compose({
      ...blankDraft(),
      subject: "Tr : " + f.subject,
      body: "\n\n---------- Message transféré ----------\n" + `De : ${f.from} <${f.fromEmail}>\nDate : ${new Date(f.date).toLocaleString()}\nObjet : ${f.subject}\n\n` + f.text,
    });
  const close = () => {
    setOpenUid(null);
    setFull(null);
    setThread(null);
  };
  const choose = (path: string) => {
    setOnlySite(false);
    setOpenSite(null);
    setFolder(path);
    close();
    void load({ folder: path, page: 1 });
  };
  const toggleSelect = (uid: number, range: boolean) => {
    if (!list) return;
    if (range && anchor.current !== null) {
      const a = list.findIndex((x) => x.uid === anchor.current);
      const b = list.findIndex((x) => x.uid === uid);
      const ids = list.slice(Math.min(a, b), Math.max(a, b) + 1).map((x) => x.uid);
      setSelected((sel) => Array.from(new Set([...sel, ...ids])));
    } else setSelected((sel) => (sel.includes(uid) ? sel.filter((x) => x !== uid) : [...sel, uid]));
    anchor.current = uid;
  };
  const clearSelection = () => {
    setSelected([]);
    setSelecting(false);
  };
  /** An action on the selected emails, or on the open one. */
  const onTargets = async (action: string) => {
    const uids = selected.length ? selected : openUid ? [openUid] : [];
    if (!uids.length) return;
    if (action === "trash" && role === "trash") {
      if (!(await confirmAction(uids.length > 1 ? `Supprimer définitivement ${uids.length} emails ?` : "Supprimer définitivement cet email ?"))) return;
      action = "delete";
    }
    void act(action, uids);
    if (selected.length) clearSelection();
  };
  const remove = async (m: MailItem) => {
    if (role === "trash") {
      if (await confirmAction("Supprimer définitivement cet email ?")) void act("delete", [m.uid]);
    } else void act("trash", [m.uid]);
  };
  // Same actions everywhere: right-click / long press in the list, « ⋯ » in the email.
  const actions = (m: MailItem, inReader: boolean): MenuItem[] => [
    ...(inReader
      ? []
      : [
          {
            label: "Ouvrir",
            icon: "open" as const,
            run: () => void openMail(m),
          },
        ]),
    ...(role === "drafts"
      ? []
      : [
          {
            label: "Répondre",
            icon: "reply" as const,
            run: async () => reply(await fullOf(m), false),
          },
          {
            label: "Répondre à tous",
            icon: "replyAll" as const,
            run: async () => reply(await fullOf(m), true),
          },
          {
            label: "Transférer",
            icon: "forward" as const,
            run: async () => forward(await fullOf(m)),
          },
          "-" as const,
        ]),
    m.seen
      ? {
          label: "Marquer comme non lu",
          icon: "unread",
          run: () => (void act("unread", [m.uid]), inReader && close()),
        }
      : {
          label: "Marquer comme lu",
          icon: "read",
          run: () => void act("read", [m.uid]),
        },
    {
      label: m.flagged ? "Ne plus suivre" : "Suivre (étoile)",
      icon: "star",
      run: () => void act(m.flagged ? "unstar" : "star", [m.uid]),
    },
    ...(role !== "archive"
      ? [
          {
            label: "Archiver",
            icon: "archive" as const,
            run: () => void act("archive", [m.uid]),
          },
        ]
      : []),
    role === "junk"
      ? {
          label: "Ce n'est pas du spam",
          icon: "inbox",
          run: () => void act("inbox", [m.uid]),
        }
      : {
          label: "Signaler comme spam",
          icon: "junk",
          run: () => void act("junk", [m.uid]),
        },
    { label: "Déplacer vers…", icon: "move", run: () => setMoving([m.uid]) },
    ...(inReader
      ? []
      : [
          {
            label: "Sélectionner",
            icon: "read" as const,
            run: () => (setSelecting(true), toggleSelect(m.uid, false)),
          },
        ]),
    "-",
    {
      label: role === "trash" ? "Supprimer définitivement" : "Supprimer",
      icon: role === "trash" ? "remove" : "trash",
      danger: true,
      run: () => void remove(m),
    },
  ];
  const inbox = folders.find((f) => f.role === "inbox");
  const back = location.pathname + "?s=" + (new URLSearchParams(location.search).get("s") ?? "mailbox");
  // Keyboard, like a mail app (« ? » shows the list). The listener is set once, above; it calls this.
  keyHandler.current = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null;
    if (t?.closest("input,textarea,select,[contenteditable='true']") || draft || settingsOpen || moving || menu || helpOpen || !list) return;
    const idx = rows.findIndex((m) => m.uid === openUid);
    const cur = idx >= 0 ? rows[idx] : null;
    const go = (i: number) => {
      const m = rows[Math.max(0, Math.min(rows.length - 1, i))];
      if (m) void openMail(m);
    };
    const k = e.key;
    if ((e.metaKey || e.ctrlKey) && k.toLowerCase() === "a") {
      e.preventDefault();
      setSelected(list.map((m) => m.uid));
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const keys: Record<string, () => void> = {
      j: () => go(idx + 1),
      ArrowDown: () => go(idx + 1),
      k: () => go(idx < 0 ? 0 : idx - 1),
      ArrowUp: () => go(idx < 0 ? 0 : idx - 1),
      x: () => cur && toggleSelect(cur.uid, false),
      e: () => void onTargets("archive"),
      "#": () => void onTargets("trash"),
      Delete: () => void onTargets("trash"),
      Backspace: () => void onTargets("trash"),
      r: () => cur && fullOf(cur).then((f) => reply(f, false)),
      a: () => cur && fullOf(cur).then((f) => reply(f, true)),
      f: () => cur && fullOf(cur).then((f) => forward(f)),
      u: () => void onTargets("unread"),
      i: () => void onTargets("read"),
      s: () => cur && void act(cur.flagged ? "unstar" : "star", [cur.uid]),
      c: () => compose(blankDraft()),
      "/": () => searchRef.current?.focus(),
      "?": () => setHelpOpen(true),
      Escape: () => (selected.length || selecting ? clearSelection() : close()),
    };
    const run = keys[k];
    if (!run) return;
    e.preventDefault();
    run();
  };
  const tool =
    "inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-neutral-700 transition hover:bg-black/5 active:scale-[0.97] dark:text-neutral-200 dark:hover:bg-white/10";

  return (
    <div ref={box} className="space-y-4">
      {/* Top: write, search, refresh, settings */}
      <div className="flex items-center gap-2">
        <Button onClick={() => compose(blankDraft())} className="shrink-0">
          <MailIcon name="write" />
          <span className="max-sm:hidden">Écrire</span>
        </Button>
        {status.accounts.length > 1 && (
          <Select aria-label="Boîte mail" className="w-auto max-w-[40%] shrink-0 rounded-full" value={String(account ?? "")} onChange={(e) => switchTo(Number(e.target.value))}>
            <option value={ALL}>Toutes les boîtes</option>
            {status.accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.email}
                {a.shared ? " · partagée" : ""}
              </option>
            ))}
          </Select>
        )}
        <form
          className="relative min-w-0 flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            setQuery(search);
            close();
            void load({ page: 1, search });
          }}
        >
          <MailIcon name="search" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
          <Input ref={searchRef} type="search" className="rounded-full pl-11 pr-10" value={search} placeholder="Rechercher dans les emails" onChange={(e) => setSearch(e.target.value)} />
          {query && (
            <button
              type="button"
              aria-label="Effacer la recherche"
              className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-neutral-500 hover:bg-black/5 dark:hover:bg-white/10"
              onClick={() => {
                setSearch("");
                setQuery("");
                void load({ page: 1, search: "" });
              }}
            >
              <MailIcon name="close" className="size-4" />
            </button>
          )}
        </form>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Actualiser"
          title="Actualiser"
          onClick={() => {
            void loadFolders();
            void load({ page: 1 });
          }}
        >
          <MailIcon name="refresh" />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Réglages de la boîte mail" title="Réglages" onClick={() => setSettingsOpen(true)}>
          <MailIcon name="settings" />
        </Button>
      </div>

      {/* Folders (in « Toutes les boîtes »: the inboxes together) */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        {siteMessages && (
          <button type="button" onClick={() => { close(); setOpenSite(null); setOnlySite(!onlySite); }} aria-pressed={onlySite} className={cn("order-2 inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium transition", onlySite ? "bg-[var(--brand)] text-white" : "bg-black/[0.04] text-neutral-700 hover:bg-black/[0.07] dark:bg-white/5 dark:text-neutral-300 dark:hover:bg-white/10")}>
            <MailIcon name="threads" className="size-4" />
            Messages du site
            {(site.items ?? []).some((m) => !m.handled) && <span className={cn("rounded-full px-1.5 text-xs leading-5", onlySite ? "bg-white/25" : "bg-[var(--brand)] text-white")}>{(site.items ?? []).filter((m) => !m.handled).length}</span>}
          </button>
        )}
        {account === ALL && (
          <span className="order-1 inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full bg-[var(--brand)] px-4 text-sm font-medium text-white shadow-sm shadow-[var(--brand)]/20">
            <MailIcon name="inbox" className="size-4" />
            Réception de toutes les boîtes
          </span>
        )}
        {account !== ALL && folders.map((f) => (
          <button
            key={f.path}
            type="button"
            onClick={() => choose(f.path)}
            style={{ order: f.role === "inbox" ? 1 : 3 }}
            className={cn(
              "inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium transition",
              folder === f.path && !onlySite
                ? "bg-[var(--brand)] text-white shadow-sm shadow-[var(--brand)]/20"
                : "bg-black/[0.04] text-neutral-700 hover:bg-black/[0.07] dark:bg-white/5 dark:text-neutral-300 dark:hover:bg-white/10",
            )}
          >
            <MailIcon name={f.role} className="size-4" />
            {f.name}
            {f.unseen > 0 && f.role !== "sent" && f.role !== "trash" && (
              <span className={cn("rounded-full px-1.5 text-xs leading-5", folder === f.path && !onlySite ? "bg-white/25" : "bg-[var(--brand)] text-white")}>{f.unseen}</span>
            )}
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-red-600">{linkify(error)}</p>}
      {query && <p className="text-sm text-neutral-500">Résultats pour « {query} »</p>}

      <div className={cn("grid gap-4", two && "grid-cols-[minmax(18rem,24rem)_minmax(0,1fr)] 2xl:grid-cols-[minmax(22rem,30rem)_minmax(0,1fr)]")}>
        {/* List */}
        <Card className={cn("overflow-hidden p-1.5", two && "h-[calc(100dvh-16rem)] min-h-[30rem] overflow-y-auto", (openUid || siteOpen) && !two && "hidden")}>
          {onlySite && <div className="flex justify-end p-2">{exportSite}</div>}
          {list && list.length > 0 && !onlySite && (
            <div className="sticky top-0 z-10 -mx-1.5 -mt-1.5 mb-1 flex min-h-12 items-center gap-1 border-b border-black/5 bg-white/95 px-2 backdrop-blur dark:border-white/10 dark:bg-neutral-900/95">
              {selected.length || selecting ? (
                <>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={selected.length === list.length}
                    aria-label="Tout sélectionner"
                    title="Tout sélectionner (Ctrl/⌘ + A)"
                    onClick={() => setSelected(selected.length === list.length ? [] : list.map((m) => m.uid))}
                    className={cn(
                      "grid size-9 shrink-0 place-items-center rounded-full border-2 transition",
                      selected.length === list.length ? "border-[var(--brand)] bg-[var(--brand)] text-white" : "border-neutral-300 dark:border-neutral-600",
                    )}
                  >
                    {selected.length === list.length && (
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="size-4">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    )}
                  </button>
                  <span className="min-w-0 flex-1 truncate px-1 text-sm font-medium">
                    {selected.length} sélectionné
                    {selected.length > 1 ? "s" : ""}
                  </span>
                  {selected.length > 0 && (
                    <>
                      <button type="button" className={tool + " px-2"} title="Marquer comme lu" aria-label="Marquer comme lu" onClick={() => void onTargets("read")}>
                        <MailIcon name="read" />
                      </button>
                      <button type="button" className={tool + " px-2"} title="Marquer comme non lu" aria-label="Marquer comme non lu" onClick={() => void onTargets("unread")}>
                        <MailIcon name="unread" />
                      </button>
                      {role !== "archive" && (
                        <button type="button" className={tool + " px-2"} title="Archiver (e)" aria-label="Archiver" onClick={() => void onTargets("archive")}>
                          <MailIcon name="archive" />
                        </button>
                      )}
                      <button type="button" className={tool + " px-2"} title="Déplacer" aria-label="Déplacer" onClick={() => setMoving(selected)}>
                        <MailIcon name="move" />
                      </button>
                      <button type="button" className={tool + " px-2 hover:text-red-600"} title="Supprimer (#)" aria-label="Supprimer" onClick={() => void onTargets("trash")}>
                        <MailIcon name={role === "trash" ? "remove" : "trash"} />
                      </button>
                    </>
                  )}
                  <button type="button" className={tool + " px-2"} title="Annuler la sélection (Échap)" aria-label="Annuler la sélection" onClick={clearSelection}>
                    <MailIcon name="close" />
                  </button>
                </>
              ) : (
                <>
                  <button type="button" className={tool} onClick={() => setSelecting(true)}>
                    <span className="size-4 rounded-full border-2 border-current" />
                    Sélectionner
                  </button>
                  <span className="flex-1" />
                  <button
                    type="button"
                    role="switch"
                    aria-checked={threads}
                    title="Regrouper les emails d'un même échange"
                    className={cn(tool, threads ? "text-[var(--brand)]" : "text-neutral-500")}
                    onClick={() => {
                      const next = !threads;
                      setThreads(next);
                      try {
                        localStorage.setItem("usin:mail-threads", next ? "on" : "off");
                      } catch {
                        /* private mode */
                      }
                    }}
                  >
                    <MailIcon name="replyAll" className="size-4" />
                    Conversations
                  </button>
                  <button type="button" className={cn(tool, "hidden px-2 text-neutral-500 [@media(pointer:fine)]:inline-flex")} onClick={() => setHelpOpen(true)} title="Raccourcis clavier (?)" aria-label="Raccourcis clavier">
                    <MailIcon name="keyboard" />
                  </button>
                </>
              )}
            </div>
          )}
          {!list && !onlySite ? (
            <div className="space-y-2 p-2">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-14" />
              ))}
            </div>
          ) : mixed.length ? (
            <div className="space-y-0.5">
              {mixed.map((x) => {
                if ("msg" in x) return <SiteMessageRow key={"s" + x.msg.id} m={x.msg} date={fmt(x.msg.created_at)} active={openSite === x.msg.id} onOpen={() => { close(); setOpenSite(x.msg.id); }} />;
                const m = x.mail;
                return (
                <MailRow
                  key={m.uid}
                  m={m}
                  count={m.count}
                  box={account === ALL ? boxOf(m.uid) : undefined}
                  active={openUid === m.uid}
                  outgoing={outgoing}
                  date={fmt(m.date)}
                  canArchive={role !== "archive"}
                  onOpen={() => void openMail(m)}
                  onStar={() => void act(m.flagged ? "unstar" : "star", [m.uid])}
                  onSwipe={(to) => (to === "trash" ? void remove(m) : void act("archive", [m.uid]))}
                  onMenu={(x, y) => setMenu({ x, y, uid: m.uid })}
                  checked={selected.includes(m.uid)}
                  selecting={selecting || selected.length > 0}
                  onSelect={(range) => toggleSelect(m.uid, range)}
                />
                );
              })}
              {hasMore && !onlySite && (
                <button type="button" className="w-full rounded-xl p-3 text-sm font-medium text-[var(--brand)] hover:bg-black/5 dark:hover:bg-white/5" onClick={() => void load({ page: page + 1 })}>
                  Afficher plus
                </button>
              )}
            </div>
          ) : (
            <div className="grid place-items-center gap-2 px-4 py-16 text-center text-sm text-neutral-500">
              <MailIcon name={query ? "search" : role} className="size-8 text-neutral-300 dark:text-neutral-600" />
              {onlySite ? "Aucun message." : query ? "Aucun email trouvé." : "Aucun email ici."}
            </div>
          )}
          <p className="hidden px-3 pb-2 pt-3 text-center text-xs text-neutral-400 [@media(pointer:fine)]:block">Clic droit sur un email pour plus d'actions</p>
          <p className="px-3 pb-2 pt-3 text-center text-xs text-neutral-400 [@media(pointer:fine)]:hidden">Glissez → archiver · ← corbeille · appui long : plus d'actions</p>
        </Card>

        {/* Reading */}
        <Card className={cn("@container flex min-w-0 flex-col p-0", two && "h-[calc(100dvh-16rem)] min-h-[30rem]", !openUid && !siteOpen && !two && "hidden")}>
          {siteOpen ? <div className="min-h-0 flex-1 overflow-y-auto"><SiteMessageView key={siteOpen.id} m={siteOpen} box={site} onBack={two ? undefined : () => setOpenSite(null)} /></div> : !openUid || !current ? (
            <div className="grid flex-1 place-items-center gap-2 p-10 text-center text-sm text-neutral-500">
              <div className="grid justify-items-center gap-3">
                <MailIcon name="read" className="size-10 text-neutral-300 dark:text-neutral-600" />
                {inbox && inbox.unseen > 0 ? `${inbox.unseen} email${inbox.unseen > 1 ? "s" : ""} non lu${inbox.unseen > 1 ? "s" : ""}` : "Choisissez un email"}
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-1 overflow-hidden border-b border-black/5 px-2 py-2 dark:border-white/10">
                {!two && (
                  <button type="button" className={tool} aria-label="Retour à la liste" onClick={close}>
                    <MailIcon name="back" />
                    <span className="max-sm:hidden">Retour</span>
                  </button>
                )}
                {role !== "drafts" && (
                  <>
                    <button type="button" className={tool} onClick={() => reply(full, false)} disabled={!full}>
                      <MailIcon name="reply" />
                      <span className="@max-sm:hidden">Répondre</span>
                    </button>
                    <button type="button" className={cn(tool, "@max-lg:hidden")} onClick={() => reply(full, true)} disabled={!full}>
                      <MailIcon name="replyAll" />
                      Répondre à tous
                    </button>
                    <button type="button" className={tool} onClick={() => forward(full)} disabled={!full}>
                      <MailIcon name="forward" />
                      <span className="@max-sm:hidden">Transférer</span>
                    </button>
                  </>
                )}
                <span className="flex-1" />
                {role !== "archive" && (
                  <button type="button" className={tool} title="Archiver" onClick={() => void act("archive", [current.uid])}>
                    <MailIcon name="archive" />
                    <span className="@max-3xl:hidden">Archiver</span>
                  </button>
                )}
                <button type="button" className={cn(tool, "hover:text-red-600")} title={role === "trash" ? "Supprimer définitivement" : "Supprimer"} onClick={() => void remove(current)}>
                  <MailIcon name={role === "trash" ? "remove" : "trash"} />
                  <span className="@max-3xl:hidden">Supprimer</span>
                </button>
                <button
                  type="button"
                  className={tool}
                  aria-label="Plus d'actions"
                  title="Plus d'actions"
                  onClick={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    setMenu({
                      x: r.right - 224,
                      y: r.bottom + 6,
                      uid: current.uid,
                      reader: true,
                    });
                  }}
                >
                  <MailIcon name="more" />
                </button>
              </div>
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
                <div className="flex items-start gap-3">
                  <h3 translate="no" className="min-w-0 flex-1 text-xl font-semibold leading-snug text-neutral-900 dark:text-neutral-100">
                    {full?.subject ?? current.subject}
                  </h3>
                  <button
                    type="button"
                    aria-label={current.flagged ? "Ne plus suivre" : "Suivre"}
                    onClick={() => void act(current.flagged ? "unstar" : "star", [current.uid])}
                    className={cn("grid size-9 shrink-0 place-items-center rounded-full hover:bg-black/5 dark:hover:bg-white/10", current.flagged ? "text-amber-500" : "text-neutral-400")}
                  >
                    <MailIcon name="star" filled={current.flagged} />
                  </button>
                </div>
                {thread && (
                  <div className="space-y-1.5">
                    <button type="button" onClick={() => setEarlier((v) => !v)} className="flex min-h-11 w-full items-center gap-2 rounded-xl bg-black/[0.03] px-3 text-left text-sm font-medium text-neutral-600 dark:bg-white/[0.05] dark:text-neutral-300">
                      <MailIcon name="threads" />
                      <span className="flex-1">{thread.length} messages dans cette conversation</span>
                      <span className="text-xs text-[var(--brand)]">{earlier ? "Masquer" : "Voir les précédents"}</span>
                    </button>
                    {earlier && thread
                      .filter((t) => !(t.folder === folder && t.uid === split(openUid!).uid))
                      .map((t) => {
                        const k = t.folder + ":" + t.uid;
                        const o = opened[k];
                        return (
                          <div key={k} className="rounded-xl border border-black/5 bg-black/[0.02] dark:border-white/10 dark:bg-white/[0.03]">
                            <button
                              type="button"
                              className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm"
                              onClick={() => {
                                if (o) return setOpened((x) => {
                                  const { [k]: _gone, ...rest } = x;
                                  void _gone;
                                  return rest;
                                });
                                setOpened((x) => ({ ...x, [k]: "loading" }));
                                const acc = split(openUid!).account;
                                void mailCall<MailFull>(supabase!, "read", { ...(acc && acc > 0 ? { account: acc } : {}), uid: t.uid, folder: t.folder, peek: true })
                                  .then((f) => setOpened((x) => ({ ...x, [k]: f })))
                                  .catch(() =>
                                    setOpened((x) => {
                                      const { [k]: _gone, ...rest } = x;
                                      void _gone;
                                      return rest;
                                    }),
                                  );
                              }}
                            >
                              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--brand)]/10 text-xs font-semibold text-[var(--brand)]">
                                {t.folder === "INBOX" ? (t.from.replace(/^[^\p{L}\p{N}]+/u, "")[0] ?? "?").toUpperCase() : "↩"}
                              </span>
                              <span translate="no" className="min-w-0 flex-1 truncate font-medium">{t.folder === "INBOX" ? t.from : "Vous"}</span>
                              <span className="shrink-0 text-xs text-neutral-500">{fmt(t.date)}</span>
                            </button>
                            {o === "loading" && <Skeleton className="mx-3 mb-3 h-16" />}
                            {o && o !== "loading" && (
                              <pre translate="no" className="whitespace-pre-wrap break-words px-3 pb-3 font-sans text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
                                {o.text.split(/\n(?:Le .+ a écrit :|On .+ wrote:)/)[0].trim() || o.text.slice(0, 2000)}
                              </pre>
                            )}
                          </div>
                        );
                      })}
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[var(--brand)]/15 font-semibold text-[var(--brand)]">
                    {((full?.from || current.from || "?").replace(/^[^\p{L}\p{N}]+/u, "")[0] ?? "?").toUpperCase()}
                  </span>
                  <div translate="no" className="min-w-0 flex-1 text-sm">
                    <p className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-semibold text-neutral-900 dark:text-neutral-100">{full?.from || current.from}</span>
                      {full && <span className="truncate text-neutral-500">{full.fromEmail}</span>}
                    </p>
                    {full && (
                      <p className="text-xs text-neutral-500">
                        {new Date(full.date).toLocaleString(undefined, {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                        {full.to ? " · À : " + full.to : ""}
                        {full.cc ? " · Cc : " + full.cc : ""}
                      </p>
                    )}
                  </div>
                </div>
                {!full ? (
                  <Skeleton className="h-64" />
                ) : (
                  <>
                    {full.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {full.attachments.map((a) => (
                          <button
                            key={a.index}
                            type="button"
                            onClick={() => void download(a)}
                            className="inline-flex items-center gap-2 rounded-xl border border-black/10 px-3 py-2 text-left text-xs transition hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
                          >
                            <MailIcon name="clip" className="size-4 text-neutral-500" />
                            <span className="max-w-[14rem] truncate font-medium">{a.name}</span>
                            <span className="text-neutral-500">{Math.max(1, Math.round(a.size / 1024))} Ko</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {full.html ? (
                      <iframe
                        title="email"
                        sandbox="allow-popups allow-popups-to-escape-sandbox"
                        srcDoc={'<base target="_blank"><style>body{font-family:system-ui,sans-serif;margin:16px;word-wrap:break-word}img{max-width:100%;height:auto}</style>' + full.html}
                        className={cn("w-full rounded-xl border border-black/5 bg-white dark:border-white/10", two ? "h-full min-h-[24rem]" : "h-[65vh]")}
                      />
                    ) : (
                      <pre translate="no" className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
                        {full.text}
                      </pre>
                    )}
                    {role !== "drafts" && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        <Button variant="secondary" onClick={() => reply(full, false)}>
                          <MailIcon name="reply" /> Répondre
                        </Button>
                        <Button variant="outline" onClick={() => forward(full)}>
                          <MailIcon name="forward" /> Transférer
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </>
          )}
        </Card>
      </div>

      {menu &&
        (() => {
          const m = list?.find((x) => x.uid === menu.uid);
          return m ? <MailMenu at={menu} items={actions(m, Boolean(menu.reader))} onClose={() => setMenu(null)} /> : null;
        })()}

      {/* Move to a folder */}
      <Dialog open={moving !== null} onClose={() => setMoving(null)} title="Déplacer vers">
        <div className="grid gap-1">
          {folders
            .filter((f) => f.path !== folder)
            .map((f) => (
              <button
                key={f.path}
                type="button"
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10"
                onClick={() => {
                  if (moving) void act("move", moving, f.path);
                  setMoving(null);
                  setSelected([]);
                }}
              >
                <MailIcon name={f.role} className="text-neutral-500" />
                {f.name}
              </button>
            ))}
        </div>
      </Dialog>

      <Dialog open={helpOpen} onClose={() => setHelpOpen(false)} title="Raccourcis clavier">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          {[
            ["j / ↓", "Email suivant"],
            ["k / ↑", "Email précédent"],
            ["x", "Sélectionner l'email ouvert"],
            ["Ctrl/⌘ + A", "Tout sélectionner"],
            ["Maj + clic", "Sélectionner jusqu'ici"],
            ["e", "Archiver"],
            ["# / Suppr", "Supprimer"],
            ["r", "Répondre"],
            ["a", "Répondre à tous"],
            ["f", "Transférer"],
            ["u / i", "Non lu / Lu"],
            ["s", "Suivre (étoile)"],
            ["c", "Écrire"],
            ["/", "Rechercher"],
            ["Échap", "Fermer / annuler la sélection"],
          ].map(([key, what]) => (
            <Fragment key={key}>
              <dt>
                <kbd className="rounded-md border border-black/10 bg-black/[0.03] px-1.5 py-0.5 font-mono text-xs dark:border-white/15 dark:bg-white/5">{key}</kbd>
              </dt>
              <dd className="text-neutral-600 dark:text-neutral-300">{what}</dd>
            </Fragment>
          ))}
        </dl>
      </Dialog>

      {/* Settings: every mailbox of the app, each with its alerts and its signature */}
      <Dialog open={settingsOpen} onClose={() => setSettingsOpen(false)} title={status.accounts.length > 1 ? "Mes boîtes mail" : "Réglages de la boîte mail"}>
        <div className="space-y-4">
          {status.accounts.map((acc) => (
            <MailAccountSettings
              key={acc.id}
              acc={acc}
              single={status.accounts.length === 1}
              back={back}
              onChange={(s, patch) => {
                if (s) setStatus(s);
                else if (patch)
                  setStatus((old) =>
                    old
                      ? {
                          ...old,
                          accounts: old.accounts.map((a) => (a.id === acc.id ? { ...a, ...patch } : a)),
                        }
                      : old,
                  );
                if (patch?.signature && acc.id === account) setSignature((x) => (x ? { ...x, on: patch.signature!.on } : x));
              }}
              onRemoved={() => {
                setSettingsOpen(false);
                const left = status.accounts.filter((a) => a.id !== acc.id);
                if (!left.length) setBadge("mail", 0);
                switchTo(acc.id === account ? (left[0]?.id ?? null) : account, {
                  ...status,
                  accounts: left,
                  connected: left.length > 0,
                });
              }}
            />
          ))}
          <Button
            variant="secondary"
            onClick={() => {
              setSettingsOpen(false);
              setAdding(true);
            }}
          >
            + Ajouter une boîte mail
          </Button>
        </div>
      </Dialog>

      <Dialog
        open={Boolean(draft)}
        onClose={() => setDraft(null)}
        title={draft?.inReplyTo ? "Répondre" : draft?.draftUid ? "Brouillon" : "Nouveau message"}
        footer={
          <>
            <Button
              variant="ghost"
              disabled={busy}
              onClick={async () => {
                if (!draft) return;
                setBusy(true);
                try {
                  const { attachments, showCc: _showCc, ...rest } = draft;
                  void _showCc;
                  const r = await call<{ draftUid?: number }>("draft", {
                    ...rest,
                    attachments: attachments.map(({ size: _s, ...a }) => (void _s, a)),
                  });
                  setDraft({ ...draft, draftUid: r.draftUid });
                  toast("Brouillon enregistré ✓");
                  void loadFolders();
                } catch (e) {
                  toast((e as Error).message, "error");
                } finally {
                  setBusy(false);
                }
              }}
            >
              Enregistrer le brouillon
            </Button>
            <Button
              disabled={busy || !draft?.to || !draft?.subject || !draft?.body.trim()}
              onClick={async () => {
                if (!draft) return;
                setBusy(true);
                try {
                  const { attachments, showCc: _showCc, ...rest } = draft;
                  void _showCc;
                  await call("send", {
                    ...rest,
                    attachments: attachments.map(({ size: _s, ...a }) => (void _s, a)),
                  });
                  toast("Email envoyé ✓");
                  setDraft(null);
                  void loadFolders();
                  if (role === "drafts" || role === "sent") void load({ page: 1 });
                } catch (e) {
                  toast((e as Error).message, "error");
                } finally {
                  setBusy(false);
                }
              }}
            >
              {busy ? "…" : "Envoyer"}
            </Button>
          </>
        }
      >
        {draft && (
          <div className="space-y-3">
            <Field label="À">
              <Input value={draft.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} placeholder="adresse@exemple.be (plusieurs : séparées par des virgules)" />
            </Field>
            {draft.showCc ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Cc">
                  <Input value={draft.cc} onChange={(e) => setDraft({ ...draft, cc: e.target.value })} />
                </Field>
                <Field label="Cci">
                  <Input value={draft.bcc} onChange={(e) => setDraft({ ...draft, bcc: e.target.value })} />
                </Field>
              </div>
            ) : (
              <button type="button" className="text-xs underline opacity-70" onClick={() => setDraft({ ...draft, showCc: true })}>
                Ajouter Cc / Cci
              </button>
            )}
            <Field label="Objet">
              <Input value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} />
            </Field>
            {status.accounts.length > 1 && (
              <Field label="De">
                <Select value={String(draft.account ?? "")} onChange={(e) => compose({ ...draft, account: Number(e.target.value) })}>
                  {status.accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.email}
                    </option>
                  ))}
                </Select>
              </Field>
            )}
            <Field label="Message">
              <Textarea rows={10} value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} autoFocus />
            </Field>
            {draft.account !== undefined && sigs[draft.account] && (
              <div className="space-y-1">
                <p className="text-xs text-neutral-500">Signature ajoutée à l'envoi</p>
                <iframe
                  title="Signature"
                  sandbox=""
                  srcDoc={'<body style="margin:8px;background:#fff">' + sigs[draft.account] + "</body>"}
                  className="h-32 w-full rounded-xl border border-black/5 bg-white dark:border-white/10"
                />
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <label className="cursor-pointer rounded-full border border-black/10 px-3 py-1.5 text-sm dark:border-white/15">
                <MailIcon name="clip" className="mr-1.5 inline size-4 align-[-3px]" />
                Joindre un fichier
                <input
                  type="file"
                  multiple
                  className="hidden"
                  onChange={async (e) => {
                    const files = Array.from(e.target.files ?? []);
                    e.target.value = "";
                    const total = draft.attachments.reduce((n, a) => n + a.size, 0) + files.reduce((n, f) => n + f.size, 0);
                    if (total > 3_000_000) return toast("Pièces jointes trop lourdes (3 Mo au total depuis l'appli).", "error");
                    const added = await Promise.all(
                      files.map(
                        (f) =>
                          new Promise<MailDraft["attachments"][number]>((resolve) => {
                            const r = new FileReader();
                            r.onload = () =>
                              resolve({
                                name: f.name,
                                type: f.type || "application/octet-stream",
                                size: f.size,
                                data: String(r.result).split(",")[1] ?? "",
                              });
                            r.readAsDataURL(f);
                          }),
                      ),
                    );
                    setDraft((d) => (d ? { ...d, attachments: [...d.attachments, ...added] } : d));
                  }}
                />
              </label>
              {draft.attachments.map((a, i) => (
                <button
                  key={i}
                  type="button"
                  className="rounded-full bg-black/5 px-3 py-1.5 text-xs dark:bg-white/10"
                  title="Retirer"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      attachments: draft.attachments.filter((_, j) => j !== i),
                    })
                  }
                >
                  {a.name} ✕
                </button>
              ))}
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
