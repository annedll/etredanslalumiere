// Injected by Usin (site frame: floating header on computers and phones, "More" and admin menus, footer, cookies,
// errors, 404). Every app keeps its own look: brand colors, font, logo and the pages it puts inside. Do not edit.
import { Component, Suspense, lazy, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Check, ChevronDown, LayoutGrid, LogOut, Menu, Pencil, Settings, Shield, User, X } from "lucide-react";
import { brand } from "./brand";
import { LanguageSwitcher, languages, useI18n } from "./i18n";
import { StylePanel, manager, useContent, useContact, getConsent, setConsent, usePreloadPages, Sections, Editable } from "./content";
import { Button, ButtonLink, Container, Skeleton, UiRoot, useUnsaved, canLeave, cn, toast, useBadge } from "./ui";
import { ViewAsSwitch, WorkspaceTab, useMailUnread, useOrdersToPrepare, useSiteUnread, type WorkspacePlace } from "./admin";
import { TabBar, Sheet, type TabItem } from "./mobile";
import { NotificationBell } from "./notify";
import { NewsletterSignup } from "./engage";
import { LEGAL_PAGES, madeIn, type LegalKind } from "./legal";
import { completeGoogleSignIn } from "./google";
import { Avatar, ProfileSheet, logoCorner } from "./auth";
import { useSeo } from "./seo";

const T: Record<string, Record<string, string>> = {
  fr: {
    nAsk: "Que voulez-vous montrer ?", nSell: "Ce que je vends", nCome: "Un événement, un contact", nTell: "Moi et mon activité", nTrust: "Ce qui rassure", nFree: "Autre chose", nOther: "Changer", nTitle: "Nom de la page", wFront: "Accueil", wHome: "Tableau de bord", wAgenda: "Agenda", wMessages: "Messages", wClients: "Clients", wOffers: "Offres", wSite: "Mon site", wSettings: "Réglages", wPages: "Pages", wStyle: "Style", wBack: "Mon espace", wVisitor: "Voir comme un visiteur", wSeen: "Vu par", wV: "Visiteur", wC: "Client", wAdd: "Ajouter", wChange: "Changer de page", wPage: "Page", wThis: "Cette page", wMyPages: "Mes pages", wOrder: "Ordre, noms et menu", wNoAdd: "Cette page se remplit toute seule : rien à ajouter ici.", wTap: "Touchez ce que vous voulez changer", dHome: "La première page que l'on voit", dCat: "Présente vos offres de « {x} »", dAgenda: "Affiche vos dates, on peut réserver", dBook: "On y prend rendez-vous", dBlog: "Affiche vos articles", dContact: "Vos coordonnées et le formulaire", dReviews: "Affiche les avis de vos clients", dGift: "On y achète une carte cadeau", dShop: "Présente vos produits à acheter", dFree: "Page libre : vous y mettez ce que vous voulez", dLink: "Lien vers un autre site", dAbout: "Vous présente", dOther: "Une page de votre site", dOffers: "Présente vos offres", wProfile: "Mon compte", wProfileHint: "Nom, photo, email, mot de passe", wLang: "Langue", wOut: "Se déconnecter", wHidden: "hors du menu",
    signout: "Se déconnecter",
    more: "Plus", menu: "Menu", account: "Mon compte", signin: "Connexion", admin: "Administration", manage: "Gestion", settings: "Réglages du site",
    footerEdit: "Pied de page", footerLayout: "Disposition", fl_columns: "En colonnes", fl_centered: "Centré", fl_minimal: "Minimal", footerItems: "Éléments (dans l'ordre)", footerLegal: "Les mentions légales et « Gérer les cookies » restent toujours en bas : c'est obligatoire.", fe_brand: "Logo et slogan", fe_contact: "Coordonnées et horaires", fe_social: "Réseaux sociaux", fe_links: "Liens du site", fe_newsletter: "Inscription à la newsletter", fe_note: "Petite mention",
    pagesMenu: "Pages et menu", pOpen: "Ouvrir", pIn: "Dans le menu", pOut: "Hors du menu", pDesc: "Description Google", pDel: "Supprimer la page", pLink: "Modifier le lien", pCat: "Gérer dans le Catalogue", menuTitle: "Les pages, dans l'ordre du menu", siteStyle: "Style du site", styleShort: "Style", undo: "Annuler", redo: "Rétablir", done: "Terminer", up: "Monter", down: "Descendre", notInMenu: "pas dans le menu", openPage: "Ouvrir la page", pageSettings: "Réglages", addLink: "Lien vers un autre site", linkLabel: "Texte du lien ?", linkUrl: "Adresse du site ?", mainButton: "Bouton principal (en haut à droite)", mainButtonText: "Texte du bouton", mainButtonHint: "Vide = celui d'origine.", startFrom: "Partir de", reco: "Recommandé", whichCategory: "Quelles prestations ou produits montrer ?", newCategory: "Nouvelle catégorie", newCategoryName: "Nom de la nouvelle catégorie (vide = titre de la page)", noCatalog: "Ce site n'a pas encore de catalogue de prestations ou de produits.", moreOptions: "Adresse et description pour Google",
    pages: "Pages", newPage: "Nouvelle page", pageTitle: "Titre de la page", pageAddress: "Adresse de la page", pageDesc: "Description pour Google (facultatif)", emptyPage: "Page vide", inMenu: "Dans le menu", createPage: "Créer la page", pageNeedTitle: "Donnez un titre à la page.", pageTaken: "Cette adresse est déjà utilisée : choisissez-en une autre.", pageDelAsk: "Supprimer la page « {x} » et ses sections ?", delete: "Supprimer",
    menuEdit: "Menu", menuHint: "Les premières pages sont dans la barre du haut, les suivantes sous « Plus ». Changez un nom directement ; « Hors du menu » garde la page accessible par son adresse.", shown: "Affiché", hidden: "Masqué", save: "Enregistrer", cancel: "Annuler", ann: "Bandeau", annTitle: "Bandeau d'annonce", annOn: "Afficher le bandeau", annText: "Texte", annLink: "Lien au clic (facultatif)", annLinkHint: "Une page du site (ex. /agenda) ou une adresse complète (https://…), qui s'ouvre alors dans un nouvel onglet.", annTone: "Couleur", annDates: "Seulement entre deux dates", annFrom: "Du", annTo: "Au", annAdd: "+ Ajouter un bandeau d'annonce",
    edit: "Modifier la page", stopEdit: "Quitter l'édition", editing: "Mode édition : touchez un texte ou une image pour le modifier.", cookies: "Gérer les cookies",
    cookieText: "Nous utilisons des cookies de mesure d'audience anonymes pour améliorer le site.", accept: "Accepter", refuse: "Refuser", privacy: "En savoir plus",
    notFound: "Page introuvable", notFoundText: "Cette page n'existe pas ou a été déplacée.", home: "Retour à l'accueil", errTitle: "Cette page n'a pas pu s'afficher",
    errText: "Un problème passager est survenu. Rechargez la page pour réessayer.", reload: "Recharger", rights: "Tous droits réservés", follow: "Suivre",
  },
  en: {
    nAsk: "What do you want to show?", nSell: "What I sell", nCome: "An event, a contact", nTell: "Me and my activity", nTrust: "What reassures", nFree: "Something else", nOther: "Change", nTitle: "Name of the page", wFront: "Home", wHome: "Dashboard", wAgenda: "Calendar", wMessages: "Messages", wClients: "Clients", wOffers: "Offers", wSite: "My site", wSettings: "Settings", wPages: "Pages", wStyle: "Style", wBack: "My space", wVisitor: "See as a visitor", wSeen: "Seen by", wV: "Visitor", wC: "Customer", wAdd: "Add", wChange: "Change page", wPage: "Page", wThis: "This page", wMyPages: "My pages", wOrder: "Order, names and menu", wNoAdd: "This page fills itself: nothing to add here.", wTap: "Tap what you want to change", dHome: "The first page people see", dCat: "Shows your offers of « {x} »", dAgenda: "Shows your dates, people can book", dBook: "People book an appointment here", dBlog: "Shows your articles", dContact: "Your contact details and the form", dReviews: "Shows your clients' reviews", dGift: "People buy a gift card here", dShop: "Shows your products to buy", dFree: "Free page: you put what you like", dLink: "Link to another site", dAbout: "Introduces you", dOther: "A page of your site", dOffers: "Shows your offers", wProfile: "My account", wProfileHint: "Name, photo, email, password", wLang: "Language", wOut: "Sign out", wHidden: "not in the menu",
    signout: "Sign out",
    more: "More", menu: "Menu", account: "My account", signin: "Sign in", admin: "Administration", manage: "Management", settings: "Site settings",
    footerEdit: "Footer", footerLayout: "Layout", fl_columns: "Columns", fl_centered: "Centered", fl_minimal: "Minimal", footerItems: "Elements (in order)", footerLegal: "Legal notices and « Manage cookies » always stay at the bottom: required by law.", fe_brand: "Logo and tagline", fe_contact: "Contact details and hours", fe_social: "Social networks", fe_links: "Site links", fe_newsletter: "Newsletter sign-up", fe_note: "Short note",
    pagesMenu: "Pages and menu", pOpen: "Open", pIn: "In the menu", pOut: "Not in the menu", pDesc: "Google description", pDel: "Delete the page", pLink: "Edit the link", pCat: "Manage in the catalogue", menuTitle: "Pages, in the menu order", siteStyle: "Site style", styleShort: "Style", undo: "Undo", redo: "Redo", done: "Done", up: "Up", down: "Down", notInMenu: "not in the menu", openPage: "Open the page", pageSettings: "Settings", addLink: "Link to another site", linkLabel: "Link text?", linkUrl: "Site address?", mainButton: "Main button (top right)", mainButtonText: "Button text", mainButtonHint: "Empty = the original one.", startFrom: "Start from", reco: "Recommended", whichCategory: "Which services or products to show?", newCategory: "New category", newCategoryName: "Name of the new category (empty = page title)", noCatalog: "This site has no catalogue of services or products yet.", moreOptions: "Address and description for Google",
    pages: "Pages", newPage: "New page", pageTitle: "Page title", pageAddress: "Page address", pageDesc: "Description for Google (optional)", emptyPage: "Empty page", inMenu: "In the menu", createPage: "Create the page", pageNeedTitle: "Give the page a title.", pageTaken: "This address is already used: choose another one.", pageDelAsk: "Delete the page « {x} » and its sections?", delete: "Delete",
    menuEdit: "Menu", menuHint: "Menu order: the first ones are in the bar, the next ones under « More ». A hidden tab stays reachable by its address.", shown: "Shown", hidden: "Hidden", save: "Save", cancel: "Cancel", ann: "Banner", annTitle: "Announcement banner", annOn: "Show the banner", annText: "Text", annLink: "Link on click (optional)", annLinkHint: "A page of the site (e.g. /agenda) or a full address (https://…), which then opens in a new tab.", annTone: "Color", annDates: "Only between two dates", annFrom: "From", annTo: "To", annAdd: "+ Add an announcement banner",
    edit: "Edit the page", stopEdit: "Stop editing", editing: "Edit mode: tap a text or an image to change it.", cookies: "Manage cookies",
    cookieText: "We use anonymous audience measurement cookies to improve the site.", accept: "Accept", refuse: "Decline", privacy: "Learn more",
    notFound: "Page not found", notFoundText: "This page does not exist or has moved.", home: "Back to home", errTitle: "This page couldn't be displayed",
    errText: "A temporary problem occurred. Reload the page to try again.", reload: "Reload", rights: "All rights reserved", follow: "Follow",
  },
  nl: {
    nAsk: "Wat wilt u tonen?", nSell: "Wat ik verkoop", nCome: "Een evenement, een contact", nTell: "Ik en mijn activiteit", nTrust: "Wat vertrouwen geeft", nFree: "Iets anders", nOther: "Wijzigen", nTitle: "Naam van de pagina", wFront: "Home", wHome: "Overzicht", wAgenda: "Agenda", wMessages: "Berichten", wClients: "Klanten", wOffers: "Aanbod", wSite: "Mijn site", wSettings: "Instellingen", wPages: "Pagina's", wStyle: "Stijl", wBack: "Mijn ruimte", wVisitor: "Bekijken als bezoeker", wSeen: "Gezien door", wV: "Bezoeker", wC: "Klant", wAdd: "Toevoegen", wChange: "Andere pagina", wPage: "Pagina", wThis: "Deze pagina", wMyPages: "Mijn pagina's", wOrder: "Volgorde, namen en menu", wNoAdd: "Deze pagina vult zichzelf: niets toe te voegen.", wTap: "Tik op wat u wilt wijzigen", dHome: "De eerste pagina die men ziet", dCat: "Toont uw aanbod van « {x} »", dAgenda: "Toont uw data, men kan reserveren", dBook: "Hier maakt men een afspraak", dBlog: "Toont uw artikels", dContact: "Uw gegevens en het formulier", dReviews: "Toont de reviews van uw klanten", dGift: "Hier koopt men een cadeaubon", dShop: "Toont uw producten", dFree: "Vrije pagina: u zet erop wat u wilt", dLink: "Link naar een andere site", dAbout: "Stelt u voor", dOther: "Een pagina van uw site", dOffers: "Toont uw aanbod", wProfile: "Mijn account", wProfileHint: "Naam, foto, e-mail, wachtwoord", wLang: "Taal", wOut: "Afmelden", wHidden: "niet in het menu",
    signout: "Afmelden",
    more: "Meer", menu: "Menu", account: "Mijn account", signin: "Inloggen", admin: "Beheer", manage: "Beheer", settings: "Instellingen van de site",
    footerEdit: "Voettekst", footerLayout: "Schikking", fl_columns: "In kolommen", fl_centered: "Gecentreerd", fl_minimal: "Minimaal", footerItems: "Elementen (in volgorde)", footerLegal: "De wettelijke vermeldingen en « Cookies beheren » blijven altijd onderaan: verplicht.", fe_brand: "Logo en slogan", fe_contact: "Contactgegevens en uren", fe_social: "Sociale netwerken", fe_links: "Links van de site", fe_newsletter: "Inschrijving nieuwsbrief", fe_note: "Korte vermelding",
    pagesMenu: "Pagina's en menu", pOpen: "Openen", pIn: "In het menu", pOut: "Niet in het menu", pDesc: "Google-beschrijving", pDel: "Pagina verwijderen", pLink: "Link wijzigen", pCat: "Beheren in de catalogus", menuTitle: "De pagina's, in de volgorde van het menu", siteStyle: "Stijl van de site", styleShort: "Stijl", undo: "Ongedaan maken", redo: "Opnieuw", done: "Klaar", up: "Omhoog", down: "Omlaag", notInMenu: "niet in het menu", openPage: "Pagina openen", pageSettings: "Instellingen", addLink: "Link naar een andere site", linkLabel: "Tekst van de link?", linkUrl: "Adres van de site?", mainButton: "Hoofdknop (rechtsboven)", mainButtonText: "Tekst van de knop", mainButtonHint: "Leeg = de oorspronkelijke.", startFrom: "Vertrekken van", reco: "Aanbevolen", whichCategory: "Welke diensten of producten tonen?", newCategory: "Nieuwe categorie", newCategoryName: "Naam van de nieuwe categorie (leeg = titel van de pagina)", noCatalog: "Deze site heeft nog geen catalogus van diensten of producten.", moreOptions: "Adres en beschrijving voor Google",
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
  framed = false,
  workspace = false,
}: {
  /** The site shown inside the manager's space: the bars are part of the page, without the manager's buttons. */ framed?: boolean;
  /** The manager has their own space: no management menu among the visitors' buttons. */ workspace?: boolean;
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
  const { supabase, user, editMode, get } = useContent();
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
  // Header style chosen in « Style du site »: floating pills (default), a full bar, or clean (no background until scrolled).
  const look = String(get("theme.header") || "floating");
  const pill = look === "floating" ? cn(PILL, "transition-all duration-200", scrolled ? "bg-[var(--brand-bg,#fff)]/90 dark:bg-neutral-900/90" : "") : "h-12 rounded-full transition-all duration-200";
  const bar = look !== "floating" && (look === "bar" || scrolled) ? "bg-[var(--brand-bg,#fff)]/90 shadow-sm backdrop-blur-xl border-b border-black/5 dark:border-white/10 dark:bg-neutral-900/90" : "";
  return (
    <>
      {/* Computers: logo, navigation and actions float on the same line, same height, same style. */}
      <header className={cn("hidden px-4 transition-colors md:block", framed ? "relative z-30 py-3" : "fixed inset-x-0 z-40", !framed && (look === "floating" ? "top-4" : "top-0 py-2"), bar)} style={below ? { transform: `translateY(${below}px)` } : undefined}>
        <div ref={row} className="mx-auto flex max-w-7xl items-center justify-between gap-3 2xl:max-w-[94rem]">
          <div className={cn(pill, "flex shrink-0 items-center pl-1.5 pr-4")}>
            <Logo showName custom={logo} />
          </div>
          <nav aria-label={tr("menu")} className={cn(pill, "relative flex shrink-0 items-center gap-1 px-1.5", editMode && "outline-dashed outline-2 outline-offset-2 outline-[var(--brand)]/60")}>
            {editMode && <button type="button" onClick={() => window.dispatchEvent(new Event("usin:pages"))} className="absolute -bottom-3 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--brand)] px-2.5 py-0.5 text-[11px] font-medium text-white shadow">✎ {tr("menuEdit")}</button>}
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
              {!framed && supabase && user && <NotificationBell supabase={supabase} />}
              {!workspace && <AdminMenu adminLinks={adminLinks} />}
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
      <header className={cn("md:hidden", framed ? "relative z-30 mx-3 py-2" : "fixed inset-x-3 top-[calc(var(--safe-top,env(safe-area-inset-top))+0.5rem)] z-40")} style={below ? { transform: `translateY(${below}px)` } : undefined}>
        <div className={cn(pill, "flex items-center justify-between gap-1 pl-1.5 pr-1.5")}>
          <div className="min-w-0 flex-1">
            <Logo showName custom={logoCompact ?? logo} />
          </div>
          <LanguageSwitcher />
          {!framed && supabase && user && <NotificationBell supabase={supabase} />}
          {!workspace && <AdminMenu adminLinks={adminLinks} />}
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
              {/* Same column for every item: a link without an icon keeps the alignment of the others. */}
              {nav.some((n) => n.icon) && <span className="grid w-5 shrink-0 place-items-center text-[var(--brand)] [&_svg]:size-5">{i.icon}</span>}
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

type MenuPlan = { order?: string[]; hidden?: string[]; labels?: Record<string, string>; links?: { to: string; label: string }[]; primary?: { label?: string; to?: string } };
/** The menu as the manager ordered it (« Menu » in edit mode): saved order first, new links at their place, hidden removed. */
function applyMenu(nav: NavItem[], plan: MenuPlan | undefined, keepHidden = false) {
  if (!plan || typeof plan !== "object") return nav;
  // Outside links added by the manager, and names they gave.
  const all = [...nav, ...(plan.links ?? []).filter((l) => l.to && l.label && !nav.some((n) => n.to === l.to))];
  const known = (plan.order ?? []).map((to) => all.find((n) => n.to === to)).filter(Boolean) as NavItem[];
  for (const n of all) if (!known.includes(n)) known.splice(Math.min(all.indexOf(n), known.length), 0, n);
  const named = known.map((n) => (plan.labels?.[n.to] ? { ...n, label: plan.labels[n.to] } : n));
  return keepHidden ? named : named.filter((n) => !(plan.hidden ?? []).includes(n.to));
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
function EditBar({ nav, offset = 0 }: { nav: NavItem[]; offset?: number }) {
  const tr = useT();
  const { editMode, setEditMode, undo, redo, canUndo, canRedo } = useContent();
  const [style, setStyle] = useState(false);
  const [pages, setPages] = useState(false);
  // Under the header, which sits under the announcement banner until it scrolls away.
  const [scrollY, setScrollY] = useState(0);
  useEffect(() => {
    const on = () => setScrollY(window.scrollY);
    on();
    window.addEventListener("scroll", on, { passive: true });
    // A click on the menu itself opens « Pages et menu ».
    const openPages = () => setPages(true);
    window.addEventListener("usin:pages", openPages);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("usin:pages", openPages);
    };
  }, []);
  useEffect(() => {
    if (!editMode) return;
    const key = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || (e.target as HTMLElement)?.closest("input, textarea, [contenteditable]")) return;
      if (e.key.toLowerCase() === "z") {
        e.preventDefault();
        void (e.shiftKey ? redo() : undo());
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [editMode, undo, redo]);
  if (!editMode) return null;
  const btn = "flex shrink-0 items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 font-medium disabled:opacity-40";
  return (
    <div style={{ "--eb": Math.max(0, offset - scrollY) + "px" } as CSSProperties} className="fixed inset-x-3 top-[calc(var(--safe-top,env(safe-area-inset-top))+4.5rem+var(--eb))] z-30 mx-auto flex max-w-3xl items-center justify-between gap-2 rounded-full bg-[var(--brand)] px-2 py-1.5 text-sm text-white shadow-lg md:top-[calc(5.75rem+var(--eb))] md:px-3">
      <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto">
        <button type="button" onClick={() => setStyle(true)} className={btn}>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22a10 10 0 1 1 10-10c0 2.5-2 3-3.5 3H16a2 2 0 0 0-1.5 3.3A2 2 0 0 1 12 22Z" /><circle cx="7.5" cy="10.5" r="1" /><circle cx="12" cy="7.5" r="1" /><circle cx="16.5" cy="10.5" r="1" /></svg>
          <span className="hidden sm:inline">{tr("siteStyle")}</span><span className="sm:hidden">{tr("styleShort")}</span>
        </button>
        <button type="button" onClick={() => setPages(true)} className={btn}>
          <Menu className="size-4" /> <span className="hidden sm:inline">{tr("pagesMenu")}</span><span className="sm:hidden">{tr("pages")}</span>
        </button>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <button type="button" onClick={() => void undo()} disabled={!canUndo} className={btn + " px-2.5"} title={tr("undo")} aria-label={tr("undo")}>↶</button>
        <button type="button" onClick={() => void redo()} disabled={!canRedo} className={btn + " px-2.5"} title={tr("redo")} aria-label={tr("redo")}>↷</button>
        <button type="button" onClick={() => setEditMode(false)} className="flex shrink-0 items-center gap-1 rounded-full bg-white px-3 py-1.5 font-semibold text-[var(--brand)]">
          <Check className="size-4" /> {tr("done")}
        </button>
      </div>
      <StylePanel open={style} onClose={() => setStyle(false)} />
      <SitePanel open={pages} onClose={() => setPages(false)} nav={nav} />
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

// ------------------------------------------------------------------ footer composition (click on the footer in edit mode)

export type FooterElement = { id: string; label: string };
type FooterPlan = { order?: string[]; hidden?: string[]; layout?: "columns" | "centered" | "minimal" };
/**
 * The footer's elements in the manager's order, without the hidden ones, and its layout; in edit mode, a button on the
 * footer opens the choice. Legal links and « Gérer les cookies » are not elements: they always stay.
 * const { shown, layout, editor } = useFooterPlan([{ id: "brand", label: "Logo et slogan" }, …]);
 */
export function useFooterPlan(elements: FooterElement[], defaultLayout: FooterPlan["layout"] = "columns") {
  const { get, save, editMode } = useContent();
  const tr = useT();
  const plan = (get("footer.plan") ?? {}) as FooterPlan;
  const [open, setOpen] = useState(false);
  const order = (plan.order ?? []).filter((id) => elements.some((e) => e.id === id));
  for (const e of elements) if (!order.includes(e.id)) order.push(e.id);
  const hidden = new Set(plan.hidden ?? []);
  const layout = plan.layout ?? defaultLayout;
  const [draft, setDraft] = useState({ order, hidden, layout });
  useEffect(() => {
    if (open) setDraft({ order, hidden: new Set(hidden), layout });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const g = "grid size-9 shrink-0 place-items-center rounded-full border border-black/10 text-sm disabled:opacity-30 dark:border-white/15";
  const editor = editMode ? (
    <>
      <button type="button" onClick={() => setOpen(true)} className="absolute left-1/2 top-3 z-20 -translate-x-1/2 rounded-full bg-[var(--brand)] px-3 py-1.5 text-xs font-medium text-white shadow-lg">✎ {tr("footerEdit")}</button>
      <Sheet open={open} onClose={() => setOpen(false)} title={tr("footerEdit")}>
        <div className="space-y-5 pb-2">
          <div className="space-y-2">
            <p className="text-sm font-semibold">{tr("footerLayout")}</p>
            <div className="grid grid-cols-3 gap-2">
              {(["columns", "centered", "minimal"] as const).map((v) => <button key={v} type="button" onClick={() => setDraft({ ...draft, layout: v })} className={cn("rounded-xl border px-3 py-2 text-sm", draft.layout === v ? "border-[var(--brand)] bg-[var(--brand)]/10" : "border-black/10 dark:border-white/15")}>{tr("fl_" + v)}</button>)}
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-semibold">{tr("footerItems")}</p>
            {draft.order.map((id, i) => {
              const e = elements.find((x) => x.id === id)!;
              const off = draft.hidden.has(id);
              return (
                <div key={id} className={cn("flex items-center gap-1.5 rounded-2xl border border-black/10 p-2 dark:border-white/15", off && "opacity-50")}>
                  <button type="button" className={g} disabled={!i} onClick={() => { const o = [...draft.order]; [o[i - 1], o[i]] = [o[i], o[i - 1]]; setDraft({ ...draft, order: o }); }}>↑</button>
                  <button type="button" className={g} disabled={i === draft.order.length - 1} onClick={() => { const o = [...draft.order]; [o[i + 1], o[i]] = [o[i], o[i + 1]]; setDraft({ ...draft, order: o }); }}>↓</button>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{e.label}</span>
                  <button type="button" className="rounded-full border border-black/10 px-3 py-1.5 text-sm dark:border-white/15" onClick={() => { const h = new Set(draft.hidden); if (h.has(id)) h.delete(id); else h.add(id); setDraft({ ...draft, hidden: h }); }}>{off ? tr("hidden") : tr("shown")}</button>
                </div>
              );
            })}
            <p className="text-xs opacity-60">{tr("footerLegal")}</p>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" className="rounded-xl border px-4 py-2 text-sm" onClick={() => setOpen(false)}>{tr("cancel")}</button>
            <button type="button" className="rounded-xl bg-[var(--brand)] px-4 py-2 text-sm font-medium text-white" onClick={async () => { await save("footer.plan", { order: draft.order, hidden: [...draft.hidden], layout: draft.layout }, { translated: false }); setOpen(false); }}>{tr("save")}</button>
          </div>
        </div>
      </Sheet>
    </>
  ) : null;
  return { shown: order.filter((id) => !hidden.has(id)), layout, editor };
}

function Footer({ columns, social, legalPages, newsletter, credit, extra }: { columns: FooterColumn[]; social: SocialLink[]; legalPages: LegalKind[]; newsletter: boolean; credit?: string; extra?: ReactNode }) {
  const tr = useT();
  const { supabase } = useContent();
  const contact = useContact();
  const { shown, layout, editor } = useFooterPlan([
    { id: "brand", label: tr("fe_brand") },
    { id: "contact", label: tr("fe_contact") },
    { id: "social", label: tr("fe_social") },
    { id: "links", label: tr("fe_links") },
    { id: "newsletter", label: tr("fe_newsletter") },
    { id: "note", label: tr("fe_note") },
  ]);
  const parts: Record<string, ReactNode> = {
    brand: (
      <>
        <Logo />
        <Editable k="footer.tagline" as="p" fallback={brand.tagline} className="text-sm text-neutral-600 dark:text-neutral-400" />
      </>
    ),
    contact: (
      <div className="space-y-1 text-sm text-neutral-700 dark:text-neutral-300">
        {contact.address && <p>{contact.address}</p>}
        {contact.phone && <p><a href={contact.phoneHref} className="hover:text-[var(--brand)]">{contact.phone}</a></p>}
        {contact.email && <p><a href={contact.emailHref} className="break-all hover:text-[var(--brand)]">{contact.email}</a></p>}
        <Editable k="footer.hours" as="p" multiline className="whitespace-pre-line" />
      </div>
    ),
    social: <Social links={social} />,
    links: (
      <div className={cn("grid gap-8", layout === "columns" ? "sm:grid-cols-2" : "sm:grid-cols-3")}>
        {columns.map((c) => (
          <div key={c.title} className="space-y-3">
            <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">{c.title}</p>
            <ul className="space-y-2 text-sm">{c.links.map((l) => <li key={l.to}><Link to={l.to} className="text-neutral-600 hover:text-[var(--brand)] dark:text-neutral-400">{l.label}</Link></li>)}</ul>
          </div>
        ))}
      </div>
    ),
    newsletter: newsletter && supabase ? <NewsletterSignup supabase={supabase} /> : null,
    note: <Editable k="footer.note" as="p" multiline className="text-xs text-neutral-500 dark:text-neutral-400" />,
  };
  return (
    <footer className="mt-16 border-t border-black/5 bg-black/[0.02] pb-[calc(env(safe-area-inset-bottom)+6rem)] pt-12 md:pb-10 dark:border-white/10 dark:bg-white/[0.02]">
      <Container className={cn("relative", layout === "columns" ? "grid gap-10 sm:grid-cols-2 lg:grid-cols-4" : "flex flex-col items-center gap-8 text-center", layout === "minimal" && "gap-5")}>
        {shown.map((id) => <div key={id} className={cn("min-w-0 space-y-3", id === "links" && layout === "columns" && "lg:col-span-2")}>{parts[id]}</div>)}
        {editor}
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
// ------------------------------------------------------------------ pages created from the site (edit mode → « Pages et menu »)

const LazyItemPage = lazy(() => import("./booking").then((m) => ({ default: m.ItemPage })));
const LazyProductPage = lazy(() => import("./shop").then((m) => ({ default: m.ProductPage })));
function CreatedServicePage({ slug, base }: { slug: string; base: string }) {
  const { get } = useContent();
  const plan = (get("nav.menu") ?? {}) as MenuPlan;
  return <Container className="py-10 sm:py-14"><LazyItemPage slug={slug} base={base} bookPath={plan.primary?.to || "/rendez-vous"} /></Container>;
}

export type SitePage = { slug: string; title: string; description?: string; menu?: boolean; category?: string };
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
/** New page: « Que voulez-vous montrer ? », the models by what they are for, and a title to start from. */
const NEW_PAGE: [string, string[]][] = [
  ["nSell", ["catalog", "service", "shop", "pricing", "landing", "gifts", "launch"]],
  ["nCome", ["event", "contact", "guide"]],
  ["nTell", ["about", "team", "gallery", "videos", "news", "partners"]],
  ["nTrust", ["reviews", "faq"]],
  ["nFree", ["blank"]],
];
const TITLES: Record<string, string> = { shop: "Boutique", pricing: "Tarifs", gifts: "Cartes cadeaux", contact: "Contact", guide: "Quel soin est fait pour moi ?", about: "À propos", team: "Notre équipe", gallery: "Galerie", videos: "Vidéos", news: "Actualités", partners: "Partenaires", reviews: "Avis", faq: "Questions fréquentes" };
/**
 * « Pages et menu » (edit mode, or a click on the menu): every page in the menu's order, renamed, hidden or moved;
 * outside links; the main button; new pages from ready-made models (recommended for the site's style).
 */
function SitePanel({ open, onClose, nav, only }: { open: boolean; onClose: () => void; nav: NavItem[]; /** Only the menu, or only the new page. */ only?: "menu" | "new" }) {
  const tr = useT();
  const { save, get, supabase } = useContent();
  const navigate = useNavigate();
  const pages = useSitePages();
  const plan = (get("nav.menu") ?? {}) as MenuPlan;
  const [list, setList] = useState<NavItem[]>([]);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [labels, setLabels] = useState<Record<string, string>>({});
  const [links, setLinks] = useState<{ to: string; label: string }[]>([]);
  const [primary, setPrimary] = useState<{ label?: string; to?: string }>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [models, setModels] = useState<{ id: string; name: string; desc: string; reco: boolean; needsCategory?: boolean }[]>([]);
  const [cats, setCats] = useState<{ key: string; label: string }[] | null>(null);
  const [d, setD] = useState({ title: "", slug: "", description: "", menu: true, model: "", category: "", newCategory: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!open) return;
    setList(applyMenu(nav, plan, true));
    setHidden(new Set(plan.hidden ?? []));
    setLabels({ ...(plan.labels ?? {}) });
    setLinks([...(plan.links ?? [])]);
    setPrimary({ ...(plan.primary ?? {}) });
    setErr("");
    void import("./blocks").then((m) => setModels(m.pageModels())).catch(() => setModels([]));
    // The service categories, when the site has some (booking or shop).
    if (supabase) void supabase.from("usin_service_categories").select("key,label").order("sort_order").then(({ data, error }) => setCats(error ? null : ((data ?? []) as { key: string; label: string }[])));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const f = "w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-base text-neutral-900 dark:border-white/15 dark:bg-neutral-900 dark:text-neutral-100";
  const g = "grid size-9 shrink-0 place-items-center rounded-full border border-black/10 text-sm disabled:opacity-30 dark:border-white/15";
  // Closing with something not saved asks first.
  const state = JSON.stringify([list.map((n) => n.to), [...hidden].sort(), labels, links, primary]);
  const before = useRef("");
  useEffect(() => {
    before.current = "";
  }, [open]);
  if (open && list.length && !before.current) before.current = state;
  const changed = open && ((only !== "new" && Boolean(before.current) && state !== before.current) || (only !== "menu" && Boolean(d.model) && Boolean(d.title.trim()) && d.title !== (TITLES[d.model] ?? "")));
  useUnsaved(changed);
  const leave = async () => {
    if (!changed || (await canLeave())) onClose();
  };
  const pick = (id: string) => {
    // A title is proposed, unless one was already written.
    const old = d.title && d.title !== (TITLES[d.model] ?? "") ? d.title : TITLES[id] ?? "";
    setD({ ...d, model: id, title: old, slug: slugify(old) });
  };
  const move = (i: number, dir: number) => {
    const l = [...list];
    if (i + dir < 0 || i + dir >= l.length) return;
    [l[i], l[i + dir]] = [l[i + dir], l[i]];
    setList(l);
  };
  const saveMenu = async () => {
    const cleanLinks = links.filter((l) => l.label.trim() && /^(https?:\/\/|\/)/.test(l.to.trim()));
    await save("nav.menu", { order: list.map((n) => n.to), hidden: [...hidden], labels: Object.fromEntries(Object.entries(labels).filter(([, v]) => v.trim())), links: cleanLinks, primary: primary.label || primary.to ? primary : undefined }, { translated: false });
    onClose();
  };
  const create = async () => {
    const slug = slugify(d.slug || d.title);
    if (!d.title.trim() || !slug) return setErr(tr("pageNeedTitle"));
    if (RESERVED.test(slug) || nav.some((n) => n.to === "/" + slug) || pages.some((p) => p.slug === slug)) return setErr(tr("pageTaken"));
    const model = models.find((m) => m.id === d.model);
    setBusy(true);
    try {
      let category = d.category;
      if (model?.needsCategory && !category) {
        const name = d.newCategory.trim() || d.title.trim();
        const cslug = slugify(name);
        const { error } = await supabase!.from("usin_service_categories").insert({ slug: cslug, label: name, is_published: true, sort_order: 99, path: "/" + slug });
        if (error) throw new Error(error.message);
        category = cslug;
      } else if (model?.needsCategory && category) {
        // The category's own page becomes this one (one clear address per category).
        await supabase!.from("usin_service_categories").update({ path: "/" + slug }).eq("key", category).is("path", null);
      }
      const m = await import("./blocks");
      await save(`page.${slug}.sections`, m.pagePlan(d.model, { title: d.title.trim(), category }), { translated: false });
      await save("pages.custom", [...pages, { slug, title: d.title.trim(), description: d.description.trim() || undefined, menu: d.menu, category: category || undefined }], { translated: false });
      setD({ title: "", slug: "", description: "", menu: true, model: "", category: "", newCategory: "" });
      onClose();
      navigate("/" + slug);
    } catch (e) {
      setErr((e as Error).message);
    }
    setBusy(false);
  };
  const updatePage = (slug: string, patch: Partial<SitePage>) => save("pages.custom", pages.map((p) => (p.slug === slug ? { ...p, ...patch } : p)), { translated: false });
  const chosen = models.find((m) => m.id === d.model);
  const known = NEW_PAGE.flatMap(([, ids]) => ids);
  const groups = NEW_PAGE.map(([key, ids]) => [key, [...ids.map((id) => models.find((m) => m.id === id)), ...(key === "nTell" ? models.filter((m) => !known.includes(m.id)) : [])].filter(Boolean) as typeof models] as const).filter(([, l]) => l.length);
  return (
    <Sheet open={open} onClose={() => void leave()} title={only === "new" ? tr("newPage") : only === "menu" ? tr("wOrder") : tr("pagesMenu")} wide>
      <div className="space-y-6 pb-2">
        {only !== "new" && (
        <>
        <section className="space-y-2">
          <p className="text-sm font-semibold">{tr("menuTitle")}</p>
          <p className="text-xs opacity-70">{tr("menuHint")}</p>
          {list.map((n, i) => {
            const page = pages.find((p) => "/" + p.slug === n.to);
            const link = links.find((l) => l.to === n.to);
            return (
              <div key={n.to} className={cn("space-y-2 rounded-2xl border border-black/10 p-2 dark:border-white/15", hidden.has(n.to) && "opacity-60")}>
                <div className="flex items-center gap-1.5">
                  <button type="button" className={g} disabled={!i} aria-label={tr("up")} onClick={() => move(i, -1)}>↑</button>
                  <button type="button" className={g} disabled={i === list.length - 1} aria-label={tr("down")} onClick={() => move(i, 1)}>↓</button>
                  <input className={f + " min-w-0 flex-1 !py-1.5"} value={labels[n.to] ?? n.label} aria-label={tr("pageTitle")} onChange={(e) => setLabels({ ...labels, [n.to]: e.target.value })} />
                </div>
                <p className="truncate pl-1 text-xs opacity-50">{n.to}{hidden.has(n.to) ? ` · ${tr("notInMenu")}` : ""}</p>
                <div className="flex flex-wrap gap-1.5 pl-1">
                  <button type="button" aria-pressed={!hidden.has(n.to)} className={cn("rounded-full border border-black/10 px-3 py-1 text-xs font-medium dark:border-white/15", !hidden.has(n.to) && "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)]")} onClick={() => { const h = new Set(hidden); if (h.has(n.to)) h.delete(n.to); else h.add(n.to); setHidden(h); }}>{hidden.has(n.to) ? tr("pOut") : "✓ " + tr("pIn")}</button>
                  <button type="button" className="rounded-full border border-black/10 px-3 py-1 text-xs font-medium dark:border-white/15" onClick={() => { onClose(); navigate(n.to); }}>{tr("pOpen")}</button>
                  {page && <button type="button" className="rounded-full border border-black/10 px-3 py-1 text-xs font-medium dark:border-white/15" onClick={() => setEditing(editing === n.to ? null : n.to)}>{tr("pDesc")}</button>}
                  {link && <button type="button" className="rounded-full border border-black/10 px-3 py-1 text-xs font-medium dark:border-white/15" onClick={() => setEditing(editing === n.to ? null : n.to)}>{tr("pLink")}</button>}
                  {/^\/prestations\/[^/]+$/.test(n.to) && <button type="button" className="rounded-full border border-black/10 px-3 py-1 text-xs font-medium dark:border-white/15" onClick={() => { onClose(); navigate(manager.path ? manager.path + "?p=offers" : "/admin?s=offers"); }}>{tr("pCat")}</button>}
                  {page && (
                    <button type="button" className="rounded-full border border-black/10 px-3 py-1 text-xs font-medium dark:border-white/15 text-red-600" onClick={async () => {
                      if (!window.confirm(tr("pageDelAsk").replace("{x}", page.title))) return;
                      await save("pages.custom", pages.filter((x) => x.slug !== page.slug), { translated: false });
                      setList(list.filter((x) => x.to !== n.to));
                    }}>{tr("pDel")}</button>
                  )}
                </div>
                {editing === n.to && page && (
                  <div className="space-y-2 rounded-xl bg-black/5 p-2 dark:bg-white/5">
                    <textarea className={f + " min-h-16"} placeholder={tr("pageDesc")} defaultValue={page.description ?? ""} onBlur={(e) => updatePage(page.slug, { description: e.target.value.trim() || undefined, title: labels[n.to]?.trim() || page.title })} />
                  </div>
                )}
                {editing === n.to && link && (
                  <div className="flex flex-wrap gap-2 rounded-xl bg-black/5 p-2 dark:bg-white/5">
                    <input className={f + " min-w-0 flex-1"} value={link.to} onChange={(e) => setLinks(links.map((l) => (l === link ? { ...l, to: e.target.value } : l)))} />
                    <button type="button" className="rounded-full border px-3 py-1.5 text-sm text-red-600" onClick={() => { setLinks(links.filter((l) => l !== link)); setList(list.filter((x) => x.to !== n.to)); }}>{tr("delete")}</button>
                  </div>
                )}
              </div>
            );
          })}
          <button type="button" className="rounded-full border border-dashed border-[var(--brand)] px-3 py-1.5 text-sm font-medium text-[var(--brand)]" onClick={() => {
            const label = window.prompt(tr("linkLabel"));
            if (!label) return;
            const to = window.prompt(tr("linkUrl"), "https://");
            if (!to || !/^(https?:\/\/|\/)/.test(to)) return;
            setLinks([...links, { to, label }]);
            setList([...list, { to, label }]);
          }}>+ {tr("addLink")}</button>
        </section>
        <section className="space-y-2">
          <p className="text-sm font-semibold">{tr("mainButton")}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <input className={f} placeholder={tr("mainButtonText")} value={primary.label ?? ""} onChange={(e) => setPrimary({ ...primary, label: e.target.value })} />
            <input className={f} placeholder="/rendez-vous" value={primary.to ?? ""} onChange={(e) => setPrimary({ ...primary, to: e.target.value.trim() })} />
          </div>
          <p className="text-xs opacity-60">{tr("mainButtonHint")}</p>
        </section>
        <div className="flex justify-end gap-2">
          <button type="button" className="rounded-xl border px-4 py-2 text-sm" onClick={() => void leave()}>{tr("cancel")}</button>
          <button type="button" className="rounded-xl bg-[var(--brand)] px-4 py-2 text-sm font-medium text-white" onClick={() => void saveMenu()}>{tr("save")}</button>
        </div>
        </>
        )}
        {only !== "menu" && (
        <section className="space-y-3 rounded-2xl border-2 border-dashed border-[var(--brand)]/40 p-3">
          {only !== "new" && <p className="text-sm font-semibold">{tr("newPage")}</p>}
          {!chosen ? (
            <div className="space-y-5">
              <p className="text-xl font-semibold">{tr("nAsk")}</p>
              {groups.map(([key, l]) => (
                <div key={key} className="space-y-2">
                  <p className="font-semibold">{tr(key)}</p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {l.map((m) => (
                      <button key={m.id} type="button" onClick={() => pick(m.id)} className="rounded-2xl border border-black/10 p-3.5 text-left transition hover:border-[var(--brand)] dark:border-white/15">
                        <span className="block text-base font-semibold">{m.name}</span>
                        <span className="block text-sm opacity-70">{m.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
          <>
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--brand)]/8 p-3.5">
            <span className="min-w-0"><span className="block font-semibold">{chosen.name}</span><span className="block text-sm opacity-70">{chosen.desc}</span></span>
            <button type="button" className="min-h-10 shrink-0 rounded-full px-3 text-sm font-medium text-[var(--brand)] underline underline-offset-4" onClick={() => setD({ ...d, model: "" })}>{tr("nOther")}</button>
          </div>
          <label className="block space-y-1.5"><span className="text-sm font-medium">{tr("nTitle")}</span><input className={f} placeholder={tr("pageTitle")} value={d.title} onChange={(e) => setD({ ...d, title: e.target.value, slug: d.slug && d.slug !== slugify(d.title) ? d.slug : slugify(e.target.value) })} /></label>
          {chosen?.needsCategory && (
            cats === null ? <p className="text-sm text-amber-700">{tr("noCatalog")}</p> : (
              <div className="space-y-2 rounded-xl bg-black/5 p-2 dark:bg-white/5">
                <p className="text-xs font-medium opacity-70">{tr("whichCategory")}</p>
                <div className="flex flex-wrap gap-1.5">
                  {cats.map((c) => <button key={c.key} type="button" onClick={() => setD({ ...d, category: c.key })} className={cn("min-h-9 rounded-full border px-3 text-sm", d.category === c.key ? "border-[var(--brand)] bg-[var(--brand)] text-white" : "border-black/10 dark:border-white/15")}>{c.label}</button>)}
                  <button type="button" onClick={() => setD({ ...d, category: "" })} className={cn("min-h-9 rounded-full border px-3 text-sm", !d.category ? "border-[var(--brand)] bg-[var(--brand)] text-white" : "border-black/10 dark:border-white/15")}>+ {tr("newCategory")}</button>
                </div>
                {!d.category && <input className={f} placeholder={tr("newCategoryName")} value={d.newCategory} onChange={(e) => setD({ ...d, newCategory: e.target.value })} />}
              </div>
            )
          )}
          <details className="text-sm">
            <summary className="cursor-pointer text-xs font-medium opacity-70">{tr("moreOptions")}</summary>
            <div className="mt-2 space-y-2">
              <label className="block space-y-1"><span className="text-xs opacity-70">{tr("pageAddress")}</span><span className="flex items-center gap-1"><span className="opacity-60">/</span><input className={f} value={d.slug} onChange={(e) => setD({ ...d, slug: slugify(e.target.value) })} /></span></label>
              <textarea className={f + " min-h-16"} placeholder={tr("pageDesc")} maxLength={300} value={d.description} onChange={(e) => setD({ ...d, description: e.target.value })} />
            </div>
          </details>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={d.menu} onChange={(e) => setD({ ...d, menu: e.target.checked })} /> {tr("inMenu")}</label>
          {err && <p className="text-sm text-red-600">{err}</p>}
          <button type="button" disabled={busy} className="rounded-xl bg-[var(--brand)] px-4 py-2 text-sm font-medium text-white disabled:opacity-60" onClick={() => void create()}>{tr("createPage")}</button>
          </>
          )}
        </section>
        )}
      </div>
    </Sheet>
  );
}

export function NotFound() {
  const tr = useT();
  const { pathname } = useLocation();
  const path = pathname.replace(/\/$/, "");
  const pages = useSitePages();
  const page = pages.find((p) => "/" + p.slug === path);
  if (page) return <SitePageView page={page} />;
  // A service of a category whose page was created from the site: /<page>/<service>.
  const parent = pages.find((p) => p.category && path.startsWith("/" + p.slug + "/") && path.split("/").length === 3);
  if (parent) return <Suspense fallback={<PageSkeleton />}><CreatedServicePage slug={path.split("/")[2]} base={"/" + parent.slug} /></Suspense>;
  // A product linked from a brick (/boutique/<product>), even in an app without a shop route.
  if (/^\/boutique\/[a-z0-9-]+$/.test(path)) return <Suspense fallback={<PageSkeleton />}><Container className="py-10 sm:py-14"><LazyProductPage slug={path.split("/")[2]} base="/" /></Container></Suspense>;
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

// ------------------------------------------------------------------ the manager's space

/**
 * places: the buttons of the manager's menu that make sense for this app (3 to 5, in this order).
 * siteTabs: the other tabs of « Mon site » next to « Pages » (the same ids as in <Workspace>).
 */
export type WorkspaceConfig = { path?: string; places: Exclude<WorkspacePlace, "home" | "settings">[]; siteTabs?: { id: string; label: string }[] };
const PLACE_LABEL = { home: "wHome", agenda: "wAgenda", messages: "wMessages", clients: "wClients", offers: "wOffers", site: "wSite", settings: "wSettings" } as const;
const PLACE_ICON: Record<WorkspacePlace, ReactNode> = {
  home: <path d="M3 11 12 4l9 7M5 10v10h5v-6h4v6h5V10" />,
  agenda: <path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4" />,
  messages: <path d="M3 6h18v13H3zM3 7l9 7 9-7" />,
  clients: <path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 20c0-4 3-6 7-6s7 2 7 6M16 3.5a4 4 0 0 1 0 7.200M18.5 14.5c2 .8 3.5 2.6 3.5 5.5" />,
  offers: <path d="M3 12V4h8l10 10-8 8zM7.5 8.5h.01" />,
  site: <path d="M3 5h18v14H3zM3 9h18M6 7h.01M9 7h.01" />,
  settings: <path d="M4 7h9M19 7h1M4 17h1M11 17h9M13 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0M5 17a3 3 0 1 0 6 0 3 3 0 1 0-6 0" />,
};
const PlaceIcon = ({ id }: { id: WorkspacePlace }) => (
  <svg viewBox="0 0 24 24" className="size-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PLACE_ICON[id]}</svg>
);
const SITE_AT = "usin:site-at";
const remember = (k: string, v: string | null) => {
  try {
    if (v === null) sessionStorage.removeItem(k);
    else sessionStorage.setItem(k, v);
  } catch {
    /* private mode */
  }
};
const recall = (k: string) => {
  try {
    return sessionStorage.getItem(k);
  } catch {
    return null;
  }
};

/** The manager's menu: a column on a computer; on a phone the dashboard and the settings on top, five buttons at the bottom. */
function ManagerMenu({ config, current, onSite, onVisitor }: { config: WorkspaceConfig; current: WorkspacePlace; onSite: () => void; onVisitor: () => void }) {
  const tr = useT();
  const { supabase, text } = useContent();
  const path = config.path ?? "/gestion";
  const navigate = useNavigate();
  const waiting: Partial<Record<WorkspacePlace, number>> = { messages: useMailUnread() + useSiteUnread(), clients: useOrdersToPrepare(), agenda: useBadge("agenda") };
  const go = async (id: WorkspacePlace) => {
    if (!(await canLeave())) return;
    if (id === "site") return onSite();
    navigate(id === "home" ? path : path + "?p=" + id);
    window.scrollTo(0, 0);
  };
  const visitor = async () => {
    if (await canLeave()) onVisitor();
  };
  const n = (id: WorkspacePlace) => (waiting[id] ? <span className="min-w-5 rounded-full bg-red-600 px-1.5 text-center text-xs font-semibold leading-5 text-white">{waiting[id]! > 99 ? "99+" : waiting[id]}</span> : null);
  const side = (id: WorkspacePlace) => (
    <button key={id} type="button" aria-current={current === id ? "page" : undefined} onClick={() => void go(id)} className={cn("flex min-h-12 w-full items-center gap-3 rounded-2xl px-3 text-left text-[15px] font-medium transition", current === id ? "bg-[var(--brand)]/12 text-[var(--brand)] dark:bg-white/10 dark:text-white" : "text-neutral-700 hover:bg-black/5 dark:text-neutral-300 dark:hover:bg-white/5")}>
      <PlaceIcon id={id} />
      <span className="min-w-0 flex-1 truncate">{tr(PLACE_LABEL[id])}</span>
      {n(id)}
    </button>
  );
  const top = (id: WorkspacePlace) => (
    <button type="button" aria-current={current === id ? "page" : undefined} onClick={() => void go(id)} className={cn("flex min-h-11 shrink-0 items-center gap-2 rounded-full px-3 text-sm font-medium transition active:scale-95 [&_svg]:size-5", current === id ? "bg-[var(--brand)]/12 text-[var(--brand)] dark:bg-white/15 dark:text-white" : "text-neutral-700 dark:text-neutral-200")}>
      <PlaceIcon id={id} />
      {tr(PLACE_LABEL[id])}
    </button>
  );
  return (
    <>
      <aside aria-label={tr("wHome")} className="fixed inset-y-0 left-0 z-50 hidden w-[var(--usin-aside)] flex-col gap-1 overflow-y-auto border-r border-black/10 bg-[var(--brand-bg,#fff)] p-3 md:flex dark:border-white/10 dark:bg-neutral-950">
        <div className="mb-3 flex items-center gap-2 px-2 pt-2">
          <img src={brand.logo} alt="" className="size-9 shrink-0" style={{ borderRadius: logoCorner() }} />
          <span translate="no" className="min-w-0 flex-1 truncate text-sm font-semibold text-neutral-900 dark:text-neutral-100">{text("biz.name") || brand.name}</span>
          {supabase && <NotificationBell supabase={supabase} className="!size-10" />}
        </div>
        {side("home")}
        {config.places.map(side)}
        <div className="mt-auto space-y-1 pt-4">
          {side("settings")}
          <button type="button" onClick={() => void visitor()} className="flex min-h-12 w-full items-center gap-3 rounded-2xl px-3 text-left text-[15px] font-medium text-neutral-700 transition hover:bg-black/5 dark:text-neutral-300 dark:hover:bg-white/5">
            <svg viewBox="0 0 24 24" className="size-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" /></svg>
            <span className="min-w-0 flex-1">{tr("wVisitor")}</span>
          </button>
        </div>
      </aside>
      <header className="sticky top-0 z-50 flex items-center justify-between gap-1 border-b border-black/10 bg-[var(--brand-bg,#fff)]/95 px-2 pb-1 pt-[calc(var(--safe-top,env(safe-area-inset-top))+0.25rem)] backdrop-blur md:hidden dark:border-white/10 dark:bg-neutral-950/95">
        {top("home")}
        <span className="flex items-center">
          {supabase && <NotificationBell supabase={supabase} />}
          {top("settings")}
        </span>
      </header>
      <nav aria-label={tr("menu")} className="fixed inset-x-0 bottom-0 z-50 grid border-t border-black/10 bg-[var(--brand-bg,#fff)]/95 px-1 pb-[calc(env(safe-area-inset-bottom)+0.25rem)] pt-1 backdrop-blur md:hidden dark:border-white/10 dark:bg-neutral-950/95" style={{ gridTemplateColumns: `repeat(${config.places.length}, minmax(0, 1fr))` }}>
        {config.places.map((id) => (
          <button key={id} type="button" aria-current={current === id ? "page" : undefined} onClick={() => void go(id)} className={cn("relative flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl text-xs font-medium transition active:scale-95", current === id ? "text-[var(--brand)] dark:text-white" : "text-neutral-600 dark:text-neutral-400")}>
            <span className={cn("grid h-8 w-14 place-items-center rounded-full", current === id && "bg-[var(--brand)]/12 dark:bg-white/15")}><PlaceIcon id={id} /></span>
            <span className="max-w-full truncate">{tr(PLACE_LABEL[id])}</span>
            {waiting[id] ? <span className="absolute left-1/2 top-0 ml-2">{n(id)}</span> : null}
          </button>
        ))}
      </nav>
    </>
  );
}

/** What a page is for, in a few words (list of the pages). */
function usePurpose() {
  const tr = useT();
  const { supabase } = useContent();
  const pages = useSitePages();
  const [cats, setCats] = useState<{ key: string; label: string; path: string | null; slug: string }[]>([]);
  useEffect(() => {
    if (supabase) void supabase.from("usin_service_categories").select("key,label,path,slug").then(({ data }) => setCats((data ?? []) as typeof cats));
  }, [supabase]);
  return (n: NavItem) => {
    const to = n.to;
    if (/^https?:/.test(to)) return tr("dLink");
    if (to === "/") return tr("dHome");
    const page = pages.find((p) => "/" + p.slug === to);
    const cat = cats.find((c) => c.path === to || "/prestations/" + c.slug === to || (page?.category && (c.key === page.category || c.slug === page.category)));
    if (cat) return tr("dCat").replace("{x}", cat.label);
    if (page) return tr("dFree");
    const is = (r: RegExp) => r.test(to);
    return tr(is(/agenda|dates|calendrier/) ? "dAgenda" : is(/rendez-vous|reserver|reservation|booking/) ? "dBook" : is(/blog|actualites|articles/) ? "dBlog" : is(/contact/) ? "dContact" : is(/avis|temoignages|reviews/) ? "dReviews" : is(/offrir|cadeau|gift/) ? "dGift" : is(/boutique|shop|produits|e-?books/) ? "dShop" : is(/qui-suis-je|a-propos|about|equipe/) ? "dAbout" : is(/ateliers?$|formations?$|soins?$|prestations|services/) ? "dOffers" : "dOther");
  };
}

/** « Mon site » : the page being changed, « + Ajouter », style, back and forward; the other tabs of the place. */
function SiteBar({ config, nav, primary }: { config: WorkspaceConfig; nav: NavItem[]; primary?: NavItem }) {
  const tr = useT();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { get, undo, redo, canUndo, canRedo, setEditMode } = useContent();
  const plan = get("nav.menu") as MenuPlan | undefined;
  const list = [{ to: "/", label: tr("wFront") }, ...applyMenu(nav, plan, true), ...(primary && primary.to.startsWith("/") && !nav.some((n) => n.to === primary.to) ? [primary] : [])].filter((n, i, all) => all.findIndex((x) => x.to === n.to) === i);
  const purpose = usePurpose();
  const [open, setOpen] = useState<"pages" | "menu" | "new" | "style" | null>(null);
  const here = list.find((n) => n.to === pathname)?.label;
  const other = async (id: string) => {
    if (!(await canLeave())) return;
    setEditMode(false);
    navigate((config.path ?? "/gestion") + "?p=site&s=" + id);
  };
  useEffect(() => {
    const pages = () => setOpen("menu");
    window.addEventListener("usin:pages", pages);
    return () => window.removeEventListener("usin:pages", pages);
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "z" || (e.target as HTMLElement)?.closest("input, textarea, [contenteditable]")) return;
      e.preventDefault();
      void (e.shiftKey ? redo() : undo());
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [undo, redo]);
  const arrow = "grid size-10 shrink-0 place-items-center rounded-full transition hover:bg-black/5 disabled:opacity-30 dark:hover:bg-white/10";
  return (
    <>
      <div role="tablist" aria-label={tr("wSite")} className="flex gap-1 overflow-x-auto border-b border-black/10 px-3 [scrollbar-width:none] md:px-5 md:pt-2 dark:border-white/10">
        <WorkspaceTab label={tr("wPages")} on onClick={() => setOpen("pages")} />
        <WorkspaceTab label={tr("wStyle")} on={false} onClick={() => setOpen("style")} />
        {(config.siteTabs ?? []).map((x) => <WorkspaceTab key={x.id} label={x.label} on={false} onClick={() => void other(x.id)} />)}
      </div>
      <div className="sticky top-[calc(var(--safe-top,env(safe-area-inset-top))+3.25rem)] z-40 flex items-center gap-1.5 bg-[var(--brand-bg,#fff)]/95 px-3 py-2 backdrop-blur md:top-0 md:px-5 dark:bg-neutral-950/95">
        <button type="button" onClick={() => setOpen("pages")} aria-label={tr("wChange")} className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-[var(--brand)]/40 px-4 text-left text-[15px] text-neutral-900 transition hover:bg-black/5 md:max-w-sm dark:text-neutral-100 dark:hover:bg-white/5">
          <span className="min-w-0 flex-1 truncate">{here ? <><span className="opacity-60">{tr("wPage")} : </span><b className="font-semibold">{here}</b></> : <b className="font-semibold">{tr("wThis")}</b>}</span>
          <ChevronDown className="size-4 shrink-0 opacity-60" />
        </button>
        <button type="button" onClick={() => { if (window.dispatchEvent(new Event("usin:add-section", { cancelable: true }))) toast(tr("wNoAdd")); }} className="min-h-11 shrink-0 rounded-full bg-[var(--brand)] px-4 text-[15px] font-semibold text-white transition active:scale-95">+ {tr("wAdd")}</button>
        <span className="hidden min-w-0 flex-1 truncate px-3 text-sm text-neutral-500 lg:block">{tr("wTap")}</span>
        <span className="flex shrink-0 md:ml-auto">
          <button type="button" className={arrow} disabled={!canUndo} title={tr("undo")} aria-label={tr("undo")} onClick={() => void undo()}><svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" /></svg></button>
          <button type="button" className={arrow + " max-sm:hidden"} disabled={!canRedo} title={tr("redo")} aria-label={tr("redo")} onClick={() => void redo()}><svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3" /></svg></button>
        </span>
      </div>
      <Sheet open={open === "pages"} onClose={() => setOpen(null)} title={tr("wMyPages")}>
        <div className="space-y-2 pb-2">
          {list.map((n) => {
            const out = /^https?:/.test(n.to);
            const row = <><span className="block text-base font-semibold">{n.label}{(plan?.hidden ?? []).includes(n.to) && <span className="ml-2 text-xs font-normal opacity-60">({tr("wHidden")})</span>}</span><span className="block text-sm opacity-70">{purpose(n)}</span></>;
            return (
              <button key={n.to} type="button" disabled={out} aria-current={n.to === pathname ? "page" : undefined} onClick={async () => { if (!(await canLeave())) return; setOpen(null); navigate(n.to); }} className={cn("block w-full rounded-2xl border p-3.5 text-left transition", n.to === pathname ? "border-[var(--brand)] bg-[var(--brand)]/5" : "border-black/10 enabled:hover:border-[var(--brand)] dark:border-white/15")}>{row}</button>
            );
          })}
          <div className="sticky bottom-0 grid gap-2 bg-[var(--brand-bg,#fff)] py-3 dark:bg-neutral-900">
            <Button onClick={() => setOpen("new")}>+ {tr("newPage")}</Button>
            <Button variant="outline" onClick={() => setOpen("menu")}>{tr("wOrder")}</Button>
          </div>
        </div>
      </Sheet>
      <StylePanel open={open === "style"} onClose={() => setOpen(null)} />
      <SitePanel open={open === "menu" || open === "new"} onClose={() => setOpen(null)} nav={nav} only={open === "new" ? "new" : "menu"} />
    </>
  );
}

/** « Mon compte » in the settings of the manager's space: profile, language, sign out, see as a visitor. */
export function ManagerAccount() {
  const tr = useT();
  const { supabase, user, setEditMode, setViewAs } = useContent();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  return (
    <div className="max-w-xl space-y-3">
      <button type="button" onClick={() => setOpen(true)} className="flex w-full items-center gap-4 rounded-3xl border border-black/10 p-4 text-left transition hover:border-[var(--brand)] dark:border-white/15">
        <Avatar size={52} />
        <span className="min-w-0 flex-1"><span translate="no" className="block truncate font-semibold text-neutral-900 dark:text-neutral-100">{user?.email}</span><span className="block text-sm text-neutral-600 dark:text-neutral-400">{tr("wProfileHint")}</span></span>
      </button>
      {languages.length > 1 && <div className="flex min-h-14 items-center justify-between rounded-3xl border border-black/10 px-4 dark:border-white/15"><span className="font-medium text-neutral-900 dark:text-neutral-100">{tr("wLang")}</span><LanguageSwitcher /></div>}
      <div className="flex flex-wrap gap-2 pt-2">
        <Button variant="secondary" onClick={() => { setEditMode(false); setViewAs("visitor"); navigate("/"); }}>{tr("wVisitor")}</Button>
        <Button variant="ghost" onClick={async () => { setEditMode(false); await supabase?.auth.signOut(); navigate("/"); }}><LogOut className="size-4" />{tr("wOut")}</Button>
      </div>
      <ProfileSheet open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

/** On the site as visitors see it: the way back to the manager's space, and who to look as. */
function BackToSpace({ onBack }: { onBack: () => void }) {
  const tr = useT();
  const { viewAs, setViewAs } = useContent();
  return (
    <div className="fixed bottom-[calc(env(safe-area-inset-bottom)+5rem)] left-3 z-40 flex items-center gap-1 rounded-full bg-neutral-900 p-1 text-sm text-white shadow-xl md:bottom-5 md:left-5">
      <button type="button" onClick={onBack} className="flex min-h-10 items-center gap-2 rounded-full bg-white px-4 font-semibold text-neutral-900 transition active:scale-95">
        <PlaceIcon id="home" /> {tr("wBack")}
      </button>
      <span className="sr-only">{tr("wSeen")}</span>
      {(["visitor", "client"] as const).map((v) => {
        const on = viewAs === v || (v === "client" && viewAs === "admin");
        return <button key={v} type="button" aria-pressed={on} onClick={() => setViewAs(v)} className={cn("min-h-10 rounded-full px-3 transition", on ? "bg-white/20 font-medium" : "opacity-70 hover:opacity-100")}>{tr(v === "visitor" ? "wV" : "wC")}</button>;
      })}
    </div>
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
  workspace,
  children,
}: {
  /** The manager's own space (menu with five buttons, site changed in a frame): with <Workspace> on its page. */ workspace?: WorkspaceConfig;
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
  const { supabase, get, editMode, setEditMode, realAdmin, viewAs, setViewAs } = useContent();
  const navigate = useNavigate();
  const { search } = useLocation();
  const space = workspace?.path ?? "/gestion";
  manager.path = workspace ? space : "";
  const inSpace = Boolean(workspace) && (pathname === space || pathname === "/admin");
  const onSite = Boolean(workspace) && realAdmin && editMode && !inSpace;
  const managing = realAdmin && (inSpace || onSite);
  // Pages created from the site go into the menu when asked (then ordered like the others).
  const sitePages = useSitePages();
  const allNav = [...nav, ...sitePages.filter((p) => p.menu && !nav.some((n) => n.to === "/" + p.slug)).map((p) => ({ to: "/" + p.slug, label: p.title }))];
  const menuPlan = get("nav.menu") as MenuPlan | undefined;
  nav = applyMenu(allNav, menuPlan);
  if (primary && (menuPlan?.primary?.label || menuPlan?.primary?.to)) primary = { ...primary, label: menuPlan.primary.label || primary.label, to: menuPlan.primary.to || primary.to };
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
  // The windows of the manager's space open on the side (computers).
  useEffect(() => {
    if (!managing) return;
    document.documentElement.dataset.usinManage = "";
    return () => {
      delete document.documentElement.dataset.usinManage;
    };
  }, [managing]);
  // « Mon site » is found again after a reload, on the same page.
  useEffect(() => {
    if (onSite) remember(SITE_AT, pathname);
  }, [onSite, pathname]);
  useEffect(() => {
    if (!workspace || !realAdmin) return;
    if (recall("usin:on-site") && !inSpace && viewAs === "admin") setEditMode(true);
    // The app installed on a phone opens on the manager's own space.
    else if (pathname === "/" && !recall("usin:opened") && window.matchMedia("(display-mode: standalone)").matches) navigate(space, { replace: true });
    remember("usin:opened", "1");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [realAdmin]);
  const wasOnSite = useRef(false);
  useEffect(() => {
    if (onSite) remember("usin:on-site", "1");
    else if (wasOnSite.current) remember("usin:on-site", null);
    wasOnSite.current = onSite;
  }, [onSite]);
  // Back in the manager's space: seen as the manager again, and the site no longer in edit mode.
  useEffect(() => {
    if (!inSpace || !realAdmin) return;
    if (viewAs !== "admin") setViewAs("admin");
    if (editMode) setEditMode(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inSpace, realAdmin, viewAs, editMode]);
  const openSite = () => {
    if (viewAs !== "admin") setViewAs("admin");
    if (onSite) return window.scrollTo({ top: 0, behavior: "smooth" });
    navigate(recall(SITE_AT) || "/");
    // After the navigation: the space itself switches the edit mode off.
    setTimeout(() => setEditMode(true), 0);
  };
  const openSiteRef = useRef(openSite);
  openSiteRef.current = openSite;
  useEffect(() => {
    const on = () => openSiteRef.current();
    window.addEventListener("usin:site", on);
    return () => window.removeEventListener("usin:site", on);
  }, []);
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
  if (workspace && managing) {
    const p = new URLSearchParams(search).get("p") as WorkspacePlace | null;
    const seeAsVisitor = () => {
      setEditMode(false);
      setViewAs("visitor");
      navigate(onSite ? pathname : recall(SITE_AT) || "/");
    };
    return (
      <div data-usin-places={workspace.places.join(",")} className="min-h-[100dvh] bg-[var(--brand-bg,#fff)] md:pl-[var(--usin-aside)] dark:bg-neutral-950" style={{ "--usin-aside": "15rem" } as CSSProperties}>
        <ManagerMenu config={workspace} current={onSite ? "site" : p ?? "home"} onSite={openSite} onVisitor={seeAsVisitor} />
        {onSite ? (
          <>
            <SiteBar config={workspace} nav={allNav} primary={primary} />
            <div className="px-2 pb-28 pt-1 md:px-5 md:pb-10">
              <div className="relative flex flex-col overflow-clip rounded-3xl border-2 border-dashed border-[var(--brand)]/60 bg-[var(--brand-bg,#fff)] dark:bg-neutral-950">
                <AnnounceBar a={ann} onEdit={() => setAnnEdit(true)} />
                <AnnounceEditor open={annEdit} onClose={() => setAnnEdit(false)} a={ann} />
                {banner}
                <Header framed workspace nav={nav} primary={primary} maxInBar={maxInBar} adminLinks={admin} accountPath={accountPath} signInPath={signInPath} logo={logo} logoCompact={logoCompact} />
                <main className="flex-1 pb-6">
                  <Boundary key={pathname}>
                    <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
                  </Boundary>
                </main>
                {footer ?? <Footer columns={footerColumns} social={social} legalPages={legalPages} newsletter={newsletter} credit={credit} extra={footerExtra} />}
              </div>
            </div>
          </>
        ) : (
          <main className="pb-28 md:pb-10">
            <Boundary key={pathname + (p ?? "")}>
              <Suspense fallback={<PageSkeleton />}>{viewAs === "admin" ? children : <PageSkeleton />}</Suspense>
            </Boundary>
          </main>
        )}
        <UiRoot />
      </div>
    );
  }
  // The manager's space while it is checked who is there: never the visitors' menu for an instant.
  if (inSpace)
    return (
      <div className="min-h-[100dvh]">
        <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
        <UiRoot />
      </div>
    );
  return (
    <div className="flex min-h-[100dvh] flex-col">
      {strip && (
        <div ref={bannerRef} className="relative z-30 pt-[var(--safe-top,env(safe-area-inset-top))] md:pt-0">
          <AnnounceBar a={ann} onEdit={editMode ? () => setAnnEdit(true) : undefined} />
          {banner}
        </div>
      )}
      {editMode && <AnnounceEditor open={annEdit} onClose={() => setAnnEdit(false)} a={ann} />}
      <Header offset={bannerH} workspace={Boolean(workspace)} nav={nav} primary={primary} maxInBar={maxInBar} adminLinks={admin} accountPath={accountPath} signInPath={signInPath} logo={logo} logoCompact={logoCompact} />
      <EditBar nav={allNav} offset={bannerH} />
      <main
        className={cn(
          "flex-1",
          underHeader
            ? // The first section keeps its background under the bars, its content always starts below them.
              "[&>:first-child]:pt-[calc(var(--safe-top,env(safe-area-inset-top))+4.5rem)] md:[&>:first-child]:pt-24"
            : "pt-[calc(var(--safe-top,env(safe-area-inset-top))+4.5rem)] md:pt-24",
          // Room for the edit bar, which never covers the name of the first section.
          editMode && "mt-12",
        )}
      >
        <Boundary key={pathname}>
          <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
        </Boundary>
      </main>
      {footer ?? <Footer columns={footerColumns} social={social} legalPages={legalPages} newsletter={newsletter} credit={credit} extra={footerExtra} />}
      <CookieBanner privacyPath={LEGAL_PAGES.confidentialite.path} />
      {tabs.length >= 3 && <TabBar items={tabs.slice(0, 5)} />}
      {workspace && realAdmin && !editMode && <BackToSpace onBack={() => { setViewAs("admin"); navigate(space); }} />}
      <UiRoot />
    </div>
  );
}
