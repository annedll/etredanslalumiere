// Injected by Usin (bricks: sections added from the site in edit mode, each with its layouts, data, background and
// dates). Do not edit. Used by <Sections> of ./content: « Sections de la page » → « + Ajouter une section ».
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useContent, useData, imgProps, getConsent, ImagePicker } from "./content";
import { Sheet } from "./mobile";
import { languages } from "./i18n";
import { env } from "./env";
import { useServices, useCategories, serviceUrl, categoryUrl, money, type BookingService, type OpenSlot } from "./booking";

// ------------------------------------------------------------------ model

export type BlockType = "text" | "services" | "categories" | "reviews" | "dates" | "promo" | "cta" | "faq" | "video" | "partner" | "embed";
type Texts = { kicker?: string; title?: string; text?: string; label?: string };
export type BlockItem = { q?: string; a?: string; name?: string; logo?: string; url?: string; text?: string };
export type Block = Texts & {
  id: string;
  type: BlockType;
  layout: string;
  image?: string;
  to?: string;
  /** services / dates: a category key, or chosen services (ids). */
  category?: string;
  ids?: string[];
  limit?: number;
  items?: BlockItem[];
  url?: string;
  until?: string;
  season?: "" | "snow" | "petals" | "stars" | "hearts";
  flip?: boolean;
  bg?: "" | "soft" | "gradient" | "brand" | "accent" | "dark" | "dots" | "grain" | "image";
  bgImage?: string;
  bgStrength?: number;
  sep?: "" | "wave" | "curve" | "tilt";
  space?: "s" | "m" | "l";
  align?: "left" | "center";
  /** Texts in the other languages of the site: { en: { title… } }. */
  i18n?: Record<string, Texts & { items?: BlockItem[] }>;
};
export type When = { from?: string; to?: string };

/** Shown today? (dates YYYY-MM-DD, both optional, inclusive) */
export function isActive(w?: When | null, day = new Date().toLocaleDateString("en-CA")) {
  return !w || ((!w.from || day >= w.from) && (!w.to || day <= w.to));
}

// ------------------------------------------------------------------ words

const W: Record<string, Record<string, string>> = {
  fr: {
    add: "Ajouter une section", choose: "Quel genre de section ?", layout: "Mise en page", reco: "Recommandé pour votre site", all: "Toutes les mises en page", content: "Contenu",
    look: "Apparence", show: "Affichage", always: "Toujours", between: "Seulement entre deux dates", from: "Du", to: "Au", kicker: "Petit titre au-dessus (facultatif)",
    title: "Titre", text: "Texte", image: "Image", pickImage: "Choisir une image", removeImage: "Retirer l'image", button: "Texte du bouton", link: "Lien du bouton",
    linkHint: "Une page du site (ex. /offrir) ou une adresse complète (https://…)", source: "Quoi montrer", sourceCat: "Une catégorie", sourcePick: "Des prestations choisies",
    sourceAll: "Toutes", limit: "Combien au plus", bg: "Fond", sep: "Bord du haut", space: "Espace", align: "Alignement", left: "À gauche", center: "Centré",
    save: "Enregistrer", cancel: "Annuler", preview: "Aperçu", edit: "Modifier cette section", flip: "Image de l'autre côté", until: "Compte à rebours jusqu'au (facultatif)",
    season: "Décor de saison", none: "Aucun", q: "Question", a: "Réponse", addItem: "Ajouter", remove: "Retirer", url: "Adresse", videoUrl: "Lien d'une vidéo YouTube ou Vimeo, ou d'une chaîne YouTube",
    embedUrl: "Lien à intégrer (Spotify, Vimeo, YouTube, Google Maps, Calaméo, Canva, Google Forms, Typeform, HelloAsso, Eventbrite, page Facebook, post Instagram)",
    embedBad: "Ce lien n'est pas reconnu : seuls les services connus et sûrs peuvent être intégrés.", name: "Nom", logo: "Logo", partners: "Partenaires",
    showContent: "Afficher le contenu", consent: "Ce contenu vient de {x}, qui dépose des cookies.", days: "j", hours: "h", min: "min", from_: "à partir de",
    places: "places", full: "Complet", seeAll: "Tout voir", noData: "Rien à montrer pour l'instant (cette section reste cachée aux visiteurs).", play: "Lire la vidéo",
    discover: "Découvrir", s: "Compact", m: "Normal", l: "Aéré", sepNone: "Droit", wave: "Vague", curve: "Courbe", tilt: "Biais", strength: "Intensité de l'image",
    t_text: "Texte et image", d_text: "Présenter, raconter, mettre une photo en valeur", t_services: "Prestations", d_services: "Quelques soins, cours ou produits choisis, toujours à jour",
    t_categories: "Catégories", d_categories: "Les rubriques du site en tuiles cliquables", t_reviews: "Avis", d_reviews: "Ce que disent les clients",
    t_dates: "Prochaines dates", d_dates: "Ateliers et formations à venir, places restantes", t_promo: "Mise en avant", d_promo: "Cartes cadeaux, fêtes, nouveauté : idéal pour une période",
    t_cta: "Appel à l'action", d_cta: "Une phrase forte et un bouton", t_faq: "Questions fréquentes", d_faq: "Les réponses aux questions qu'on vous pose",
    t_video: "Vidéos", d_video: "Une vidéo, ou les dernières de votre chaîne YouTube", t_partner: "Partenaires", d_partner: "Un partenaire, un site ami, un lien extérieur",
    t_embed: "Intégration", d_embed: "Playlist, brochure, formulaire, billetterie, carte…",
  },
  en: {
    add: "Add a section", choose: "What kind of section?", layout: "Layout", reco: "Recommended for your site", all: "All layouts", content: "Content", look: "Look", show: "Display",
    always: "Always", between: "Only between two dates", from: "From", to: "To", kicker: "Small heading above (optional)", title: "Title", text: "Text", image: "Image",
    pickImage: "Choose an image", removeImage: "Remove the image", button: "Button text", link: "Button link", linkHint: "A page of the site (e.g. /gift) or a full address (https://…)",
    source: "What to show", sourceCat: "A category", sourcePick: "Chosen services", sourceAll: "All", limit: "At most", bg: "Background", sep: "Top edge", space: "Spacing", align: "Alignment",
    left: "Left", center: "Centered", save: "Save", cancel: "Cancel", preview: "Preview", edit: "Edit this section", flip: "Image on the other side", until: "Countdown to (optional)",
    season: "Seasonal decor", none: "None", q: "Question", a: "Answer", addItem: "Add", remove: "Remove", url: "Address", videoUrl: "Link of a YouTube or Vimeo video, or of a YouTube channel",
    embedUrl: "Link to embed (Spotify, Vimeo, YouTube, Google Maps, Calaméo, Canva, Google Forms, Typeform, HelloAsso, Eventbrite, Facebook page, Instagram post)",
    embedBad: "This link is not recognised: only known, safe services can be embedded.", name: "Name", logo: "Logo", partners: "Partners", showContent: "Show the content",
    consent: "This content comes from {x}, which sets cookies.", days: "d", hours: "h", min: "min", from_: "from", places: "places", full: "Full", seeAll: "See all",
    noData: "Nothing to show yet (this section stays hidden from visitors).", play: "Play the video", discover: "Discover", s: "Compact", m: "Normal", l: "Airy", sepNone: "Straight",
    wave: "Wave", curve: "Curve", tilt: "Slant", strength: "Image strength", t_text: "Text and image", d_text: "Present, tell, show a photo", t_services: "Services",
    d_services: "A few chosen services or products, always up to date", t_categories: "Categories", d_categories: "The sections of the site as tiles", t_reviews: "Reviews",
    d_reviews: "What clients say", t_dates: "Upcoming dates", d_dates: "Workshops and courses to come, places left", t_promo: "Highlight", d_promo: "Gift cards, holidays, something new: ideal for a period",
    t_cta: "Call to action", d_cta: "A strong sentence and a button", t_faq: "FAQ", d_faq: "Answers to the questions you are asked", t_video: "Videos",
    d_video: "A video, or the latest of your YouTube channel", t_partner: "Partners", d_partner: "A partner, a friendly site, an outside link", t_embed: "Embed",
    d_embed: "Playlist, brochure, form, ticketing, map…",
  },
  nl: {
    add: "Sectie toevoegen", choose: "Welk soort sectie?", layout: "Opmaak", reco: "Aanbevolen voor uw site", all: "Alle opmaken", content: "Inhoud", look: "Uitzicht", show: "Weergave",
    always: "Altijd", between: "Alleen tussen twee data", from: "Van", to: "Tot", kicker: "Kleine titel erboven (optioneel)", title: "Titel", text: "Tekst", image: "Afbeelding",
    pickImage: "Afbeelding kiezen", removeImage: "Afbeelding verwijderen", button: "Tekst van de knop", link: "Link van de knop", linkHint: "Een pagina van de site (bv. /offrir) of een volledig adres (https://…)",
    source: "Wat tonen", sourceCat: "Een categorie", sourcePick: "Gekozen diensten", sourceAll: "Alle", limit: "Hoogstens", bg: "Achtergrond", sep: "Bovenrand", space: "Ruimte", align: "Uitlijning",
    left: "Links", center: "Gecentreerd", save: "Opslaan", cancel: "Annuleren", preview: "Voorbeeld", edit: "Deze sectie wijzigen", flip: "Afbeelding aan de andere kant", until: "Aftellen tot (optioneel)",
    season: "Seizoensdecor", none: "Geen", q: "Vraag", a: "Antwoord", addItem: "Toevoegen", remove: "Verwijderen", url: "Adres", videoUrl: "Link van een YouTube- of Vimeo-video, of van een YouTube-kanaal",
    embedUrl: "Link om in te sluiten (Spotify, Vimeo, YouTube, Google Maps, Calaméo, Canva, Google Forms, Typeform, HelloAsso, Eventbrite, Facebookpagina, Instagrampost)",
    embedBad: "Deze link wordt niet herkend: alleen gekende, veilige diensten kunnen ingesloten worden.", name: "Naam", logo: "Logo", partners: "Partners", showContent: "Inhoud tonen",
    consent: "Deze inhoud komt van {x}, dat cookies plaatst.", days: "d", hours: "u", min: "min", from_: "vanaf", places: "plaatsen", full: "Volzet", seeAll: "Alles bekijken",
    noData: "Nog niets te tonen (deze sectie blijft verborgen voor bezoekers).", play: "Video afspelen", discover: "Ontdekken", s: "Compact", m: "Normaal", l: "Ruim", sepNone: "Recht",
    wave: "Golf", curve: "Boog", tilt: "Schuin", strength: "Sterkte van de afbeelding", t_text: "Tekst en afbeelding", d_text: "Voorstellen, vertellen, een foto tonen", t_services: "Diensten",
    d_services: "Enkele gekozen diensten of producten, altijd bijgewerkt", t_categories: "Categorieën", d_categories: "De rubrieken van de site als tegels", t_reviews: "Beoordelingen",
    d_reviews: "Wat klanten zeggen", t_dates: "Volgende data", d_dates: "Komende workshops en opleidingen, vrije plaatsen", t_promo: "In de kijker", d_promo: "Cadeaubonnen, feestdagen, nieuw: ideaal voor een periode",
    t_cta: "Oproep tot actie", d_cta: "Een sterke zin en een knop", t_faq: "Veelgestelde vragen", d_faq: "Antwoorden op de vragen die u krijgt", t_video: "Video's",
    d_video: "Een video, of de laatste van uw YouTube-kanaal", t_partner: "Partners", d_partner: "Een partner, een bevriende site, een externe link", t_embed: "Insluiten",
    d_embed: "Playlist, brochure, formulier, ticketverkoop, kaart…",
  },
};
function useW() {
  const { lang } = useContent();
  return (k: string, x = "") => ((W[lang] ?? W.en)[k] ?? W.fr[k] ?? k).replace("{x}", x);
}
const cx = (...c: (string | false | null | undefined | 0)[]) => c.filter(Boolean).join(" ");

// ------------------------------------------------------------------ catalog (layouts with their style, for the recommendations)

type Style = "epure" | "moderne" | "chaleureux";
type Layout = { id: string; label: string; styles: Style[]; sketch: string };
export const CATALOG: { type: BlockType; layouts: Layout[]; make: () => Partial<Block> }[] = [
  { type: "text", make: () => ({ title: "Un titre qui donne envie", text: "Quelques phrases pour présenter, raconter ou annoncer." }), layouts: [
    { id: "split", label: "Image et texte côte à côte", styles: ["epure", "moderne", "chaleureux"], sketch: "split" },
    { id: "center", label: "Centré, aéré", styles: ["epure"], sketch: "center" },
    { id: "overlay", label: "Grande image, texte sur verre dépoli", styles: ["moderne"], sketch: "overlay" },
    { id: "editorial", label: "Éditorial (magazine)", styles: ["epure", "moderne"], sketch: "editorial" },
    { id: "organic", label: "Image en arche, citation manuscrite", styles: ["chaleureux"], sketch: "organic" },
    { id: "quote", label: "Grande citation", styles: ["epure", "chaleureux"], sketch: "quote" },
  ] },
  { type: "services", make: () => ({ title: "À découvrir", limit: 3 }), layouts: [
    { id: "cards", label: "Cartes avec photo", styles: ["epure", "moderne", "chaleureux"], sketch: "cards" },
    { id: "menu", label: "Carte de restaurant (nom ··· prix)", styles: ["epure"], sketch: "menu" },
    { id: "bento", label: "Mosaïque bento", styles: ["moderne"], sketch: "bento" },
    { id: "carousel", label: "Carrousel à faire glisser", styles: ["moderne"], sketch: "carousel" },
    { id: "alternate", label: "Grandes images alternées, numéros", styles: ["chaleureux", "moderne"], sketch: "alternate" },
    { id: "flip", label: "Cartes qui se retournent", styles: ["chaleureux"], sketch: "flip" },
    { id: "plain", label: "Sans photo, prix en avant", styles: ["epure"], sketch: "plain" },
  ] },
  { type: "categories", make: () => ({ title: "Que cherchez-vous ?" }), layouts: [
    { id: "tiles", label: "Grandes tuiles photo", styles: ["moderne", "chaleureux"], sketch: "tiles" },
    { id: "cards", label: "Cartes avec texte", styles: ["epure", "chaleureux"], sketch: "cards" },
    { id: "pills", label: "Pastilles", styles: ["epure", "moderne"], sketch: "pills" },
    { id: "tabs", label: "Onglets avec leurs prestations", styles: ["moderne", "epure"], sketch: "tabs" },
  ] },
  { type: "reviews", make: () => ({ title: "Ils en parlent", limit: 9 }), layouts: [
    { id: "quote", label: "Une grande citation qui change", styles: ["epure", "chaleureux"], sketch: "quote" },
    { id: "wall", label: "Mur de post-it", styles: ["chaleureux", "moderne"], sketch: "wall" },
    { id: "marquee", label: "Bandeau qui défile", styles: ["moderne"], sketch: "marquee" },
    { id: "cards", label: "Trois cartes", styles: ["epure", "moderne"], sketch: "cards" },
  ] },
  { type: "dates", make: () => ({ title: "Prochaines dates", limit: 4 }), layouts: [
    { id: "list", label: "Liste avec grand jour", styles: ["epure"], sketch: "list" },
    { id: "timeline", label: "Frise à faire défiler", styles: ["moderne"], sketch: "timeline" },
    { id: "tickets", label: "Tickets avec places restantes", styles: ["chaleureux", "moderne"], sketch: "tickets" },
  ] },
  { type: "promo", make: () => ({ kicker: "Pour les fêtes", title: "Offrez un moment de bien-être", text: "Une carte cadeau, valable un an, à imprimer ou à envoyer.", label: "Offrir une carte", to: "/offrir" }), layouts: [
    { id: "card3d", label: "Carte cadeau en relief", styles: ["moderne", "chaleureux"], sketch: "card3d" },
    { id: "season", label: "Décor de saison", styles: ["chaleureux"], sketch: "season" },
    { id: "split", label: "Image et texte", styles: ["epure", "moderne"], sketch: "split" },
    { id: "strip", label: "Bandeau fin", styles: ["epure"], sketch: "strip" },
  ] },
  { type: "cta", make: () => ({ title: "Envie de commencer ?", label: "Prendre rendez-vous", to: "/" }), layouts: [
    { id: "big", label: "Grand titre et bouton", styles: ["epure", "chaleureux"], sketch: "center" },
    { id: "giant", label: "Phrase géante", styles: ["moderne"], sketch: "giant" },
    { id: "split", label: "Bandeau texte et bouton", styles: ["epure", "moderne"], sketch: "strip" },
  ] },
  { type: "faq", make: () => ({ title: "Questions fréquentes", items: [{ q: "Combien de temps dure une séance ?", a: "Environ une heure." }] }), layouts: [
    { id: "accordion", label: "Accordéon", styles: ["epure", "moderne", "chaleureux"], sketch: "accordion" },
    { id: "twocol", label: "Questions à gauche, réponse à droite", styles: ["moderne"], sketch: "twocol" },
  ] },
  { type: "video", make: () => ({ title: "En vidéo", limit: 3 }), layouts: [
    { id: "single", label: "Une vidéo", styles: ["epure", "moderne", "chaleureux"], sketch: "single" },
    { id: "grid", label: "Dernières vidéos en grille", styles: ["epure", "moderne"], sketch: "cards" },
    { id: "feature", label: "Une grande et la liste à côté", styles: ["moderne"], sketch: "feature" },
    { id: "carousel", label: "Carrousel", styles: ["moderne", "chaleureux"], sketch: "carousel" },
  ] },
  { type: "partner", make: () => ({ title: "Nos partenaires", items: [{ name: "Partenaire", text: "Ce que nous faisons ensemble.", url: "https://" }] }), layouts: [
    { id: "card", label: "Carte avec photo", styles: ["chaleureux", "epure"], sketch: "split" },
    { id: "band", label: "Bandeau", styles: ["epure", "moderne"], sketch: "strip" },
    { id: "grid", label: "Grille de partenaires", styles: ["epure", "moderne", "chaleureux"], sketch: "cards" },
    { id: "logos", label: "Logos qui défilent", styles: ["moderne"], sketch: "marquee" },
  ] },
  { type: "embed", make: () => ({ title: "" }), layouts: [
    { id: "framed", label: "Dans un cadre avec titre", styles: ["epure", "moderne", "chaleureux"], sketch: "single" },
    { id: "full", label: "Pleine largeur", styles: ["moderne"], sketch: "overlay" },
  ] },
];

/** The style of the site, read from its title font (script → warm, serif → clean, else modern). */
function siteStyle(): Style {
  if (typeof document === "undefined") return "moderne";
  // The font of the page's main title (what the visitor sees), else the theme's title font.
  const h = document.querySelector("main h1, h1");
  const f = ((h ? getComputedStyle(h).fontFamily : "") + " " + getComputedStyle(document.documentElement).getPropertyValue("--font-title")).toLowerCase();
  if (/vibes|script|dancing|pacifico|satisfy|allura|parisienne|caveat/.test(f)) return "chaleureux";
  if (/playfair|cormorant|lora|garamond|serif|libre|dm serif|fraunces/.test(f)) return "epure";
  return "moderne";
}

/** Small drawing of a layout (vignette), in the brand color. */
function Sketch({ s }: { s: string }) {
  const b = "rounded-[3px] bg-[var(--brand)]";
  const g = "rounded-[3px] bg-current opacity-20";
  const l = (w: string) => <div className={cx(g, "h-1.5", w)} />;
  const box = (c: string) => <div className={c} />;
  const map: Record<string, ReactNode> = {
    split: <div className="grid h-full grid-cols-2 gap-1.5">{box(b + " opacity-60")}<div className="space-y-1 self-center">{l("w-4/5")}{l("w-full")}{l("w-3/5")}</div></div>,
    center: <div className="flex h-full flex-col items-center justify-center gap-1">{l("w-3/5")}{l("w-4/5")}{box(b + " mt-1 h-2 w-8")}</div>,
    overlay: <div className={cx(b, "relative h-full opacity-70")}><div className="absolute bottom-1 left-1 h-5 w-14 rounded bg-white/80" /></div>,
    editorial: <div className="grid h-full grid-cols-3 gap-1.5"><div className={cx(g, "h-4 opacity-40")} /><div className="col-span-2 grid grid-cols-2 gap-1">{l("w-full")}{l("w-full")}{l("w-full")}{l("w-4/5")}</div></div>,
    organic: <div className="grid h-full grid-cols-2 gap-1.5"><div className={cx(b, "rounded-t-full opacity-60")} /><div className="self-center text-[10px] italic opacity-60">« … »</div></div>,
    quote: <div className="flex h-full items-center justify-center font-serif text-xl opacity-60">“ ”</div>,
    cards: <div className="grid h-full grid-cols-3 gap-1">{[0, 1, 2].map((i) => <div key={i} className="space-y-1"><div className={cx(b, "h-7 opacity-50")} />{l("w-full")}</div>)}</div>,
    menu: <div className="space-y-1.5 pt-1">{[0, 1, 2].map((i) => <div key={i} className="flex items-center gap-1">{l("w-8")}<div className="flex-1 border-b border-dotted border-current opacity-30" />{box(b + " h-1.5 w-4")}</div>)}</div>,
    bento: <div className="grid h-full grid-cols-3 grid-rows-2 gap-1"><div className={cx(b, "col-span-2 row-span-2 opacity-60")} /><div className={cx(b, "opacity-30")} /><div className={cx(b, "opacity-40")} /></div>,
    carousel: <div className="flex h-full gap-1 overflow-hidden">{[0, 1, 2, 3].map((i) => <div key={i} className={cx(b, "h-full w-8 shrink-0 opacity-50")} />)}</div>,
    alternate: <div className="space-y-1">{[0, 1].map((i) => <div key={i} className={cx("flex gap-1", i ? "flex-row-reverse" : "")}><div className={cx(b, "h-5 w-10 opacity-50")} /><div className="text-[9px] font-bold opacity-40">0{i + 1}</div></div>)}</div>,
    flip: <div className="grid h-full grid-cols-3 gap-1">{[0, 1, 2].map((i) => <div key={i} className={cx(b, "opacity-50", i === 1 && "-skew-y-6 opacity-80")} />)}</div>,
    plain: <div className="grid h-full grid-cols-3 gap-1">{[0, 1, 2].map((i) => <div key={i} className="space-y-1 rounded border border-current/20 p-1">{l("w-full")}{box(b + " h-2 w-6")}</div>)}</div>,
    tiles: <div className="grid h-full grid-cols-2 gap-1">{[0, 1, 2, 3].map((i) => <div key={i} className={cx(b, "opacity-50")} />)}</div>,
    pills: <div className="flex h-full flex-wrap content-center justify-center gap-1">{[10, 14, 8, 12].map((w, i) => <div key={i} className={cx(b, "h-3 rounded-full opacity-60")} style={{ width: w * 3 }} />)}</div>,
    tabs: <div className="space-y-1"><div className="flex gap-1">{box(b + " h-2 w-8")}{l("w-8")}{l("w-8")}</div><div className="grid grid-cols-3 gap-1">{[0, 1, 2].map((i) => <div key={i} className={cx(b, "h-6 opacity-40")} />)}</div></div>,
    wall: <div className="grid h-full grid-cols-3 gap-1">{[0, 1, 2].map((i) => <div key={i} className={cx(g, "opacity-30", i === 1 ? "mt-2 rotate-3" : "-rotate-2")} />)}</div>,
    marquee: <div className="flex h-full items-center gap-1 overflow-hidden">{[0, 1, 2, 3].map((i) => <div key={i} className={cx(g, "h-5 w-10 shrink-0 opacity-30")} />)}<span className="opacity-50">→</span></div>,
    list: <div className="space-y-1">{[0, 1, 2].map((i) => <div key={i} className="flex items-center gap-1"><div className={cx(b, "size-4 opacity-70")} />{l("w-3/4")}</div>)}</div>,
    timeline: <div className="relative flex h-full items-center justify-between"><div className="absolute inset-x-0 h-px bg-current opacity-30" />{[0, 1, 2, 3].map((i) => <div key={i} className={cx(b, "relative size-2.5 rounded-full")} />)}</div>,
    tickets: <div className="grid h-full grid-cols-2 gap-1.5">{[0, 1].map((i) => <div key={i} className="rounded border border-dashed border-[var(--brand)] p-1">{l("w-full")}{box(b + " mt-1 h-1.5 w-5")}</div>)}</div>,
    card3d: <div className="flex h-full items-center justify-center"><div className={cx(b, "h-8 w-12 rotate-[-8deg] rounded-md shadow-lg")} /></div>,
    season: <div className={cx(b, "relative h-full opacity-60")}>{[8, 30, 55, 75].map((x) => <span key={x} className="absolute text-[8px] text-white" style={{ left: x + "%", top: (x % 40) + "%" }}>✦</span>)}</div>,
    strip: <div className="flex h-full items-center justify-between rounded bg-[var(--brand)]/20 px-1.5">{l("w-1/2")}{box(b + " h-2.5 w-7")}</div>,
    giant: <div className="flex h-full items-center"><div className="text-lg font-black leading-none opacity-50">Aa →</div></div>,
    accordion: <div className="space-y-1">{[0, 1, 2].map((i) => <div key={i} className="flex justify-between rounded border border-current/20 px-1 py-0.5">{l("w-3/5")}<span className="text-[8px] opacity-50">+</span></div>)}</div>,
    twocol: <div className="grid h-full grid-cols-2 gap-1"><div className="space-y-1">{l("w-full")}{l("w-4/5")}{l("w-full")}</div><div className={cx(g, "opacity-20")} /></div>,
    single: <div className={cx(b, "flex h-full items-center justify-center opacity-60")}><span className="text-white">▶</span></div>,
    feature: <div className="grid h-full grid-cols-3 gap-1"><div className={cx(b, "col-span-2 opacity-60")} /><div className="space-y-1">{l("w-full")}{l("w-full")}{l("w-full")}</div></div>,
  };
  return <div className="h-12 w-full text-neutral-700 dark:text-neutral-300">{map[s] ?? map.center}</div>;
}

// ------------------------------------------------------------------ shared pieces

/** Internal page (router) or outside site (new tab; a partner link is marked for Google). */
export function SmartLink({ to, className, children, partner, style }: { to?: string; className?: string; children: ReactNode; partner?: boolean; style?: CSSProperties }) {
  if (!to) return <span className={className}>{children}</span>;
  if (/^(https?:|mailto:|tel:)/.test(to)) return <a href={to} target={/^https?:/.test(to) ? "_blank" : undefined} rel={cx("noopener", partner && "sponsored")} className={className} style={style}>{children}</a>;
  return <Link to={to} className={className} style={style}>{children}</Link>;
}
const btnCls = (dark: boolean) => cx("inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 font-medium shadow-sm transition hover:-translate-y-0.5 hover:shadow-md", dark ? "bg-white text-neutral-900" : "bg-[var(--brand)] text-white");
function Btn({ b, dark, className }: { b: Block; dark: boolean; className?: string }) {
  if (!b.label || !b.to) return null;
  return <SmartLink to={b.to} className={cx(btnCls(dark), className)} partner={b.type === "partner"}>{b.label} <span aria-hidden>→</span></SmartLink>;
}
function Head({ b, center }: { b: Block; center?: boolean }) {
  if (!b.kicker && !b.title && !b.text) return null;
  return (
    <div className={cx("mb-8 max-w-3xl space-y-3", center && "mx-auto text-center")}>
      {b.kicker && <p className="text-sm font-semibold uppercase tracking-[0.18em] opacity-70">{b.kicker}</p>}
      {b.title && <h2 className="text-3xl font-semibold leading-tight sm:text-4xl" style={{ fontFamily: "var(--font-title, inherit)" }}>{b.title}</h2>}
      {b.text && <p className="whitespace-pre-line text-lg leading-relaxed opacity-80">{b.text}</p>}
    </div>
  );
}
function Img({ src, className, alt = "", sizes }: { src?: string | null; className?: string; alt?: string; sizes?: string }) {
  if (!src) return <div className={cx("bg-[color-mix(in_srgb,var(--brand)_18%,transparent)]", className)} />;
  return <img {...imgProps(src, sizes)} alt={alt} loading="lazy" decoding="async" className={cx("object-cover", className)} />;
}
const card = (dark: boolean) => (dark ? "bg-white/10 ring-1 ring-white/15" : "bg-white shadow-sm ring-1 ring-black/5 dark:bg-neutral-900 dark:ring-white/10");
const fromPrice = (s: BookingService) => (s.prices.length ? Math.min(...s.prices.map((p) => p.amount_cents)) : null);

/** Texts of a block in the visitor's language (the main language is the block itself). */
function localized(b: Block, lang: string): Block {
  const t = lang !== languages[0] ? b.i18n?.[lang] : undefined;
  if (!t) return b;
  const pick = (k: keyof Texts) => (t[k] ? t[k] : b[k]);
  return { ...b, kicker: pick("kicker"), title: pick("title"), text: pick("text"), label: pick("label"), items: t.items?.length ? t.items : b.items };
}

// ------------------------------------------------------------------ section frame (background, edge, spacing)

const SEP: Record<string, string> = {
  wave: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 40' preserveAspectRatio='none'%3E%3Cpath d='M0 40V20C150 0 300 0 450 20s300 20 450 0 300-20 300 0v20z'/%3E%3C/svg%3E\") top/100% 40px no-repeat, linear-gradient(#000,#000) 0 39px/100% calc(100% - 39px) no-repeat",
  curve: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 40' preserveAspectRatio='none'%3E%3Cpath d='M0 40Q600-40 1200 40z'/%3E%3C/svg%3E\") top/100% 40px no-repeat, linear-gradient(#000,#000) 0 39px/100% calc(100% - 39px) no-repeat",
  tilt: "linear-gradient(to bottom right, transparent 49.5%, #000 50%) top/100% 40px no-repeat, linear-gradient(#000,#000) 0 39px/100% calc(100% - 39px) no-repeat",
};
function Frame({ b, children, full }: { b: Block; children: ReactNode; full?: boolean }) {
  const dark = b.bg === "brand" || b.bg === "dark" || b.bg === "image";
  const bgStyle: CSSProperties =
    b.bg === "soft" ? { background: "color-mix(in srgb, var(--brand) 7%, transparent)" }
    : b.bg === "gradient" ? { background: "linear-gradient(135deg, color-mix(in srgb, var(--brand) 14%, transparent), color-mix(in srgb, var(--brand-accent, var(--brand)) 18%, transparent))" }
    : b.bg === "brand" ? { background: "var(--brand)" }
    : b.bg === "accent" ? { background: "var(--brand-accent, var(--brand))" }
    : b.bg === "dark" ? { background: "#141414" }
    : b.bg === "dots" ? { backgroundImage: "radial-gradient(color-mix(in srgb, var(--brand) 22%, transparent) 1.2px, transparent 1.2px)", backgroundSize: "18px 18px" }
    : b.bg === "grain" ? { background: "color-mix(in srgb, var(--brand) 6%, transparent)", backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='.08'/%3E%3C/svg%3E\")" }
    : b.bg === "image" ? { background: "#111" } : {};
  const mask = b.sep && b.bg ? SEP[b.sep] : undefined;
  const pad = b.space === "s" ? "py-8 sm:py-10" : b.space === "l" ? "py-20 sm:py-32" : "py-14 sm:py-20";
  return (
    <section
      data-dark={dark || undefined}
      className={cx("relative isolate overflow-hidden", pad, mask && "pt-20 sm:pt-24", dark ? "text-white" : b.bg === "accent" ? "text-neutral-900" : "text-neutral-900 dark:text-neutral-100")}
      style={{ ...bgStyle, ...(mask ? { WebkitMask: mask, mask } : {}) }}
    >
      {b.bg === "image" && b.bgImage && (
        <>
          <img {...imgProps(b.bgImage, "100vw")} alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover" style={{ opacity: (b.bgStrength ?? 55) / 100 }} />
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/30 to-black/50" />
        </>
      )}
      <div className={full ? "w-full" : "mx-auto w-full max-w-6xl px-4 sm:px-6"}>{children}</div>
    </section>
  );
}

// ------------------------------------------------------------------ the bricks

function TextBlock({ b, dark }: { b: Block; dark: boolean }) {
  const words = (
    <div className={cx("space-y-4", b.align === "center" && "text-center")}>
      {b.kicker && <p className="text-sm font-semibold uppercase tracking-[0.18em] opacity-70">{b.kicker}</p>}
      {b.title && <h2 className="text-3xl font-semibold leading-tight sm:text-4xl" style={{ fontFamily: "var(--font-title, inherit)" }}>{b.title}</h2>}
      {b.text && <p className="whitespace-pre-line text-lg leading-relaxed opacity-85">{b.text}</p>}
      <Btn b={b} dark={dark} className="mt-2" />
    </div>
  );
  switch (b.layout) {
    case "center":
      return (
        <div className="mx-auto max-w-3xl space-y-10 text-center">
          <div className="space-y-5">
            {b.kicker && <p className="text-sm font-semibold uppercase tracking-[0.18em] opacity-70">{b.kicker}</p>}
            {b.title && <h2 className="text-4xl font-light leading-tight tracking-tight sm:text-6xl" style={{ fontFamily: "var(--font-title, inherit)" }}>{b.title}</h2>}
            {b.text && <p className="whitespace-pre-line text-lg leading-relaxed opacity-80">{b.text}</p>}
            <Btn b={b} dark={dark} />
          </div>
          {b.image && <Img src={b.image} className="aspect-[16/9] w-full rounded-3xl" sizes="(min-width: 1024px) 768px, 100vw" />}
        </div>
      );
    case "overlay":
      return (
        <div className="relative min-h-[28rem] overflow-hidden rounded-[2rem] sm:min-h-[34rem]">
          <Img src={b.image} className="absolute inset-0 h-full w-full" sizes="100vw" />
          <div className="absolute inset-x-3 bottom-3 max-w-xl rounded-3xl bg-white/75 p-6 text-neutral-900 shadow-xl backdrop-blur-md sm:inset-x-auto sm:bottom-8 sm:left-8 sm:p-8 dark:bg-neutral-900/75 dark:text-neutral-100">{words}</div>
        </div>
      );
    case "editorial":
      return (
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            {b.kicker && <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] opacity-70">{b.kicker}</p>}
            {b.title && <h2 className="text-4xl font-semibold leading-[1.05] sm:text-5xl" style={{ fontFamily: "var(--font-title, inherit)" }}>{b.title}</h2>}
            {b.image && <Img src={b.image} className="mt-6 aspect-[4/5] w-full rounded-2xl" sizes="(min-width: 768px) 40vw, 100vw" />}
          </div>
          <div className="space-y-6 md:col-span-7 md:pt-12">
            {b.text && <p className="whitespace-pre-line text-lg leading-relaxed opacity-85 first-letter:float-left first-letter:mr-2 first-letter:text-6xl first-letter:font-semibold first-letter:leading-none first-letter:text-[var(--brand)] md:columns-2 md:gap-8">{b.text}</p>}
            <Btn b={b} dark={dark} />
          </div>
        </div>
      );
    case "organic":
      return (
        <div className={cx("grid items-center gap-10 md:grid-cols-2", b.flip && "md:[&>*:first-child]:order-2")}>
          <Img src={b.image} className="mx-auto aspect-[4/5] w-full max-w-md rounded-t-full rounded-b-[2rem] shadow-xl" sizes="(min-width: 768px) 45vw, 100vw" />
          <div className="space-y-5">
            {b.title && <p className="text-4xl leading-snug text-[var(--brand)] sm:text-5xl" style={{ fontFamily: "var(--font-title, inherit)" }}>« {b.title} »</p>}
            {b.text && <p className="whitespace-pre-line text-lg leading-relaxed opacity-85">{b.text}</p>}
            <Btn b={b} dark={dark} />
          </div>
        </div>
      );
    case "quote":
      return (
        <figure className="mx-auto max-w-4xl text-center">
          <span aria-hidden className="block text-7xl leading-none text-[var(--brand)] opacity-60">“</span>
          <blockquote className="text-3xl leading-snug sm:text-5xl" style={{ fontFamily: "var(--font-title, inherit)" }}>{b.title}</blockquote>
          {b.text && <figcaption className="mt-6 text-lg opacity-70">— {b.text}</figcaption>}
          <Btn b={b} dark={dark} className="mt-8" />
        </figure>
      );
    default:
      return (
        <div className={cx("grid items-center gap-8 md:grid-cols-2 md:gap-14", b.flip && "md:[&>*:first-child]:order-2")}>
          <Img src={b.image} className="aspect-[4/3] w-full rounded-3xl shadow-lg" sizes="(min-width: 768px) 45vw, 100vw" />
          {words}
        </div>
      );
  }
}

/** Services shown by a brick: a category, chosen ones, or all (published only, in the manager's order). */
function useChosen(b: Block) {
  const all = useServices();
  const cats = useCategories();
  const list = (all.data ?? []).filter((s) => s.is_published !== false);
  const keys = b.category ? b.category.split(",") : [];
  const chosen = b.ids?.length ? (b.ids.map((id) => list.find((s) => s.id === id)).filter(Boolean) as BookingService[]) : list.filter((s) => !keys.length || keys.includes(s.category ?? ""));
  return { items: chosen.slice(0, b.limit || 6), cats: cats.data ?? [], loading: all.loading };
}

function ServicesBlock({ b, dark }: { b: Block; dark: boolean }) {
  const { lang } = useContent();
  const t = useW();
  const { items, cats } = useChosen(b);
  const url = (s: BookingService) => serviceUrl(s, cats);
  const price = (s: BookingService) => {
    const p = fromPrice(s);
    return p === null ? "" : (s.prices.length > 1 ? t("from_") + " " : "") + money(p, lang);
  };
  if (!items.length) return null;
  const head = <Head b={b} center={b.align === "center"} />;
  const more = b.to && b.label ? <div className="mt-10 text-center"><Btn b={b} dark={dark} /></div> : null;
  switch (b.layout) {
    case "menu":
      return (
        <div className="mx-auto max-w-3xl">
          {head}
          <ul className="space-y-6">
            {items.map((s) => (
              <li key={s.id}>
                <SmartLink to={url(s)} className="group block">
                  <div className="flex items-baseline gap-3">
                    <span className="text-lg font-semibold group-hover:text-[var(--brand)]">{s.title}</span>
                    <span aria-hidden className="flex-1 translate-y-[-4px] border-b border-dotted border-current opacity-30" />
                    <span className="font-semibold tabular-nums">{price(s)}</span>
                  </div>
                  {(s.summary || s.duration_label) && <p className="mt-1 text-sm opacity-70">{[s.duration_label, s.summary].filter(Boolean).join(" · ")}</p>}
                </SmartLink>
              </li>
            ))}
          </ul>
          {more}
        </div>
      );
    case "bento":
      return (
        <div>
          {head}
          <div className="grid auto-rows-[12rem] grid-cols-2 gap-3 md:auto-rows-[14rem] md:grid-cols-4">
            {items.map((s, i) => (
              <SmartLink key={s.id} to={url(s)} className={cx("group relative overflow-hidden rounded-3xl", i === 0 && "col-span-2 row-span-2", i === 3 && "md:col-span-2")}>
                <Img src={s.image_url} className="absolute inset-0 h-full w-full transition duration-500 group-hover:scale-105" sizes="(min-width: 768px) 50vw, 100vw" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
                  <p className={cx("font-semibold leading-tight", i === 0 ? "text-2xl" : "text-lg")}>{s.title}</p>
                  <p className="text-sm opacity-90">{price(s)}</p>
                </div>
              </SmartLink>
            ))}
          </div>
          {more}
        </div>
      );
    case "carousel":
      return (
        <div>
          {head}
          <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6">
            {items.map((s) => (
              <SmartLink key={s.id} to={url(s)} className={cx("group w-72 shrink-0 snap-start overflow-hidden rounded-3xl", card(dark))}>
                <Img src={s.image_url} className="aspect-[4/3] w-full" sizes="288px" />
                <div className="space-y-1 p-5"><p className="text-lg font-semibold">{s.title}</p><p className="text-sm opacity-70">{price(s)}</p></div>
              </SmartLink>
            ))}
          </div>
          {more}
        </div>
      );
    case "alternate":
      return (
        <div>
          {head}
          <div className="space-y-14 sm:space-y-20">
            {items.map((s, i) => (
              <div key={s.id} className={cx("grid items-center gap-6 md:grid-cols-2 md:gap-12", i % 2 === 1 && "md:[&>*:first-child]:order-2")}>
                <Img src={s.image_url} className="aspect-[4/3] w-full rounded-3xl shadow-lg" sizes="(min-width: 768px) 45vw, 100vw" />
                <div className="space-y-3">
                  <p className="text-6xl font-black leading-none text-[var(--brand)] opacity-25 sm:text-7xl">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="text-2xl font-semibold sm:text-3xl" style={{ fontFamily: "var(--font-title, inherit)" }}>{s.title}</h3>
                  {s.summary && <p className="text-lg leading-relaxed opacity-80">{s.summary}</p>}
                  <p className="font-semibold">{[s.duration_label, price(s)].filter(Boolean).join(" · ")}</p>
                  <SmartLink to={url(s)} className="inline-flex min-h-11 items-center gap-2 font-medium text-[var(--brand)] underline-offset-4 hover:underline">{t("discover")} →</SmartLink>
                </div>
              </div>
            ))}
          </div>
          {more}
        </div>
      );
    case "flip":
      return (
        <div>
          {head}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((s) => <FlipCard key={s.id} s={s} to={url(s)} price={price(s)} dark={dark} />)}
          </div>
          {more}
        </div>
      );
    case "plain":
      return (
        <div>
          {head}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((s) => (
              <SmartLink key={s.id} to={url(s)} className={cx("flex flex-col gap-3 rounded-3xl p-6 transition hover:-translate-y-0.5", card(dark))}>
                <p className="text-lg font-semibold">{s.title}</p>
                {s.summary && <p className="line-clamp-3 text-sm opacity-75">{s.summary}</p>}
                <p className="mt-auto text-2xl font-bold text-[var(--brand)] [[data-dark]_&]:text-white">{price(s)}</p>
              </SmartLink>
            ))}
          </div>
          {more}
        </div>
      );
    default:
      return (
        <div>
          {head}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((s) => (
              <SmartLink key={s.id} to={url(s)} className={cx("group overflow-hidden rounded-3xl transition hover:-translate-y-1", card(dark))}>
                <div className="overflow-hidden"><Img src={s.image_url} className="aspect-[4/3] w-full transition duration-500 group-hover:scale-105" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" /></div>
                <div className="space-y-2 p-5">
                  <p className="text-lg font-semibold">{s.title}</p>
                  {s.summary && <p className="line-clamp-2 text-sm opacity-75">{s.summary}</p>}
                  <p className="text-sm font-semibold">{[s.duration_label, price(s)].filter(Boolean).join(" · ")}</p>
                </div>
              </SmartLink>
            ))}
          </div>
          {more}
        </div>
      );
  }
}

function FlipCard({ s, to, price, dark }: { s: BookingService; to: string; price: string; dark: boolean }) {
  const [on, setOn] = useState(false);
  const t = useW();
  return (
    <div className="group h-80 [perspective:1200px]" onMouseEnter={() => setOn(true)} onMouseLeave={() => setOn(false)}>
      <div className={cx("relative h-full w-full transition-transform duration-700 [transform-style:preserve-3d] motion-reduce:transition-none", on && "[transform:rotateY(180deg)]")}>
        <button type="button" onClick={() => setOn(true)} className="absolute inset-0 overflow-hidden rounded-3xl text-left [backface-visibility:hidden]">
          <Img src={s.image_url} className="h-full w-full" sizes="(min-width: 1024px) 33vw, 100vw" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          <p className="absolute inset-x-0 bottom-0 p-5 text-xl font-semibold text-white">{s.title}</p>
        </button>
        <div className={cx("absolute inset-0 flex flex-col gap-3 rounded-3xl p-6 [backface-visibility:hidden] [transform:rotateY(180deg)]", dark ? "bg-white text-neutral-900" : "bg-[var(--brand)] text-white")}>
          <p className="text-xl font-semibold">{s.title}</p>
          {s.summary && <p className="line-clamp-5 text-sm opacity-90">{s.summary}</p>}
          <p className="mt-auto text-lg font-bold">{price}</p>
          <SmartLink to={to} className={cx("inline-flex min-h-11 items-center justify-center rounded-full px-5 font-medium", dark ? "bg-[var(--brand)] text-white" : "bg-white text-neutral-900")}>{t("discover")} →</SmartLink>
        </div>
      </div>
    </div>
  );
}

function CategoriesBlock({ b, dark }: { b: Block; dark: boolean }) {
  const cats = (useCategories().data ?? []).filter((c) => c.is_published);
  const services = useServices().data ?? [];
  const [tab, setTab] = useState(0);
  const { lang } = useContent();
  if (!cats.length) return null;
  const head = <Head b={b} center={b.align !== "left"} />;
  if (b.layout === "pills")
    return (
      <div>
        {head}
        <div className="flex flex-wrap justify-center gap-3">
          {cats.map((c) => <SmartLink key={c.id} to={categoryUrl(c)} className={cx("min-h-12 rounded-full px-6 py-3 text-lg font-medium transition hover:-translate-y-0.5", dark ? "bg-white/15" : "bg-[var(--brand)]/10 text-[var(--brand)] hover:bg-[var(--brand)] hover:text-white")}>{c.label}</SmartLink>)}
        </div>
      </div>
    );
  if (b.layout === "cards")
    return (
      <div>
        {head}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cats.map((c) => (
            <SmartLink key={c.id} to={categoryUrl(c)} className={cx("flex gap-4 rounded-3xl p-5 transition hover:-translate-y-0.5", card(dark))}>
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[var(--brand)] text-xl font-semibold text-white">{c.label.slice(0, 1)}</span>
              <span><span className="block text-lg font-semibold">{c.label}</span>{c.intro && <span className="line-clamp-2 text-sm opacity-75">{c.intro}</span>}</span>
            </SmartLink>
          ))}
        </div>
      </div>
    );
  if (b.layout === "tabs") {
    const c = cats[Math.min(tab, cats.length - 1)];
    const list = services.filter((s) => s.category === c.key && s.is_published !== false).slice(0, b.limit || 6);
    return (
      <div>
        {head}
        <div role="tablist" className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 sm:justify-center">
          {cats.map((x, i) => <button key={x.id} role="tab" aria-selected={i === tab} type="button" onClick={() => setTab(i)} className={cx("min-h-11 shrink-0 rounded-full px-5 font-medium transition", i === tab ? (dark ? "bg-white text-neutral-900" : "bg-[var(--brand)] text-white") : "opacity-70 hover:opacity-100")}>{x.label}</button>)}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s) => (
            <SmartLink key={s.id} to={serviceUrl(s, cats)} className={cx("overflow-hidden rounded-3xl", card(dark))}>
              <Img src={s.image_url} className="aspect-[16/10] w-full" sizes="(min-width: 1024px) 33vw, 100vw" />
              <div className="p-4"><p className="font-semibold">{s.title}</p>{fromPrice(s) !== null && <p className="text-sm opacity-70">{money(fromPrice(s)!, lang)}</p>}</div>
            </SmartLink>
          ))}
        </div>
        <div className="mt-6 text-center"><SmartLink to={categoryUrl(c)} className="font-medium text-[var(--brand)] underline-offset-4 hover:underline [[data-dark]_&]:text-white">{c.label} →</SmartLink></div>
      </div>
    );
  }
  return (
    <div>
      {head}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cats.map((c, i) => (
          <SmartLink key={c.id} to={categoryUrl(c)} className={cx("group relative aspect-[3/4] overflow-hidden rounded-3xl", cats.length === 3 && i === 0 && "col-span-2 md:col-span-2 aspect-auto")}>
            <Img src={c.image_url || services.find((s) => s.category === c.key && s.image_url)?.image_url} className="absolute inset-0 h-full w-full transition duration-500 group-hover:scale-105" sizes="(min-width: 768px) 25vw, 50vw" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
            <p className="absolute inset-x-0 bottom-0 p-4 text-xl font-semibold text-white">{c.label} <span aria-hidden>→</span></p>
          </SmartLink>
        ))}
      </div>
    </div>
  );
}

type Rev = { id: string; rating: number | null; comment: string | null; name: string | null };
function ReviewsBlock({ b, dark }: { b: Block; dark: boolean }) {
  const { supabase } = useContent();
  const { data } = useData<Rev[]>("blocks:reviews", async () => {
    if (!supabase) return { data: [], error: null };
    const res = await supabase.from("usin_reviews").select("id, rating, comment, name").order("created_at", { ascending: false }).limit(30);
    return { data: res.data ?? [], error: null };
  });
  const list = (data ?? []).filter((r) => r.comment && r.comment.length > 10).slice(0, b.limit || 9);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (b.layout !== "quote" || list.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((x) => (x + 1) % list.length), 7000);
    return () => clearInterval(id);
  }, [b.layout, list.length]);
  if (!list.length) return null;
  const stars = (r: Rev) => (r.rating ? <span aria-label={`${r.rating}/5`} className="text-amber-500">{"★".repeat(r.rating)}</span> : null);
  const head = <Head b={b} center />;
  if (b.layout === "quote") {
    const r = list[i % list.length];
    return (
      <div className="mx-auto max-w-3xl text-center">
        {head}
        <figure key={r.id} className="animate-[fadeIn_.6s_ease] space-y-5">
          {stars(r)}
          <blockquote className="text-2xl leading-relaxed sm:text-3xl" style={{ fontFamily: "var(--font-title, inherit)" }}>« {r.comment} »</blockquote>
          <figcaption className="font-medium opacity-75">{r.name}</figcaption>
        </figure>
        {list.length > 1 && <div className="mt-6 flex justify-center gap-2">{list.map((x, k) => <button key={x.id} type="button" aria-label={String(k + 1)} onClick={() => setI(k)} className={cx("h-2 rounded-full transition-all", k === i % list.length ? "w-6 bg-[var(--brand)] [[data-dark]_&]:bg-white" : "w-2 bg-current opacity-30")} />)}</div>}
        <style>{"@keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}"}</style>
      </div>
    );
  }
  if (b.layout === "marquee") {
    const row = [...list, ...list];
    return (
      <div>
        {head}
        <div className="group relative -mx-4 overflow-hidden sm:-mx-6 [mask:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          <div className="flex w-max gap-4 px-4 motion-safe:animate-[marq_45s_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:overflow-x-auto">
            {row.map((r, k) => <figure key={k} className={cx("w-80 shrink-0 space-y-2 rounded-3xl p-5", card(dark))}>{stars(r)}<blockquote className="line-clamp-5 text-sm leading-relaxed">« {r.comment} »</blockquote><figcaption className="text-sm font-medium opacity-70">{r.name}</figcaption></figure>)}
          </div>
        </div>
        <style>{"@keyframes marq{to{transform:translateX(-50%)}}"}</style>
      </div>
    );
  }
  if (b.layout === "wall")
    return (
      <div>
        {head}
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
          {list.map((r, k) => (
            <figure key={r.id} className={cx("mb-4 break-inside-avoid space-y-2 rounded-2xl p-5 shadow-sm", k % 3 === 0 ? "-rotate-1" : k % 3 === 1 ? "rotate-1" : "", dark ? "bg-white/10" : k % 2 ? "bg-[color-mix(in_srgb,var(--brand-accent,var(--brand))_16%,white)] text-neutral-900" : "bg-[color-mix(in_srgb,var(--brand)_10%,white)] text-neutral-900")}>
              {stars(r)}<blockquote className="leading-relaxed">« {r.comment} »</blockquote><figcaption className="text-sm font-medium opacity-70">{r.name}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    );
  return (
    <div>
      {head}
      <div className="grid gap-5 md:grid-cols-3">
        {list.slice(0, 3).map((r) => <figure key={r.id} className={cx("space-y-3 rounded-3xl p-6", card(dark))}>{stars(r)}<blockquote className="line-clamp-6 leading-relaxed">« {r.comment} »</blockquote><figcaption className="text-sm font-medium opacity-70">{r.name}</figcaption></figure>)}
      </div>
      <Btn b={b} dark={dark} className="mt-8" />
    </div>
  );
}

function DatesBlock({ b, dark }: { b: Block; dark: boolean }) {
  const { supabase, lang } = useContent();
  const t = useW();
  const services = useServices().data ?? [];
  const cats = useCategories().data ?? [];
  const { data } = useData<OpenSlot[]>("blocks:dates", () => {
    if (!supabase) return Promise.resolve({ data: [], error: null });
    return supabase.rpc("usin_open_slots", { p_from: new Date().toISOString(), p_to: new Date(Date.now() + 365 * 86400e3).toISOString(), p_service: null });
  });
  const rows = (data ?? [])
    .map((s) => ({ s, sv: services.find((x) => x.id === s.service_id) }))
    .filter((r) => r.sv && r.sv.kind === "session" && (!b.category || r.sv.category === b.category) && (!b.ids?.length || b.ids.includes(r.sv.id)))
    .slice(0, b.limit || 4) as { s: OpenSlot; sv: BookingService }[];
  if (!rows.length) return null;
  const day = (d: string) => new Date(d).toLocaleDateString(lang, { day: "numeric" });
  const month = (d: string) => new Date(d).toLocaleDateString(lang, { month: "short" });
  const when = (d: string) => new Date(d).toLocaleDateString(lang, { weekday: "long" }) + " · " + new Date(d).toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" });
  const places = (s: OpenSlot) => (s.places_left <= 0 ? t("full") : s.capacity > 1 ? `${s.places_left} ${t("places")}` : "");
  const head = <Head b={b} center={b.layout !== "list"} />;
  if (b.layout === "timeline")
    return (
      <div>
        {head}
        <div className="-mx-4 overflow-x-auto px-4 pb-4">
          <ol className="relative flex w-max gap-6 pt-6 before:absolute before:inset-x-0 before:top-[1.85rem] before:h-px before:bg-current before:opacity-25">
            {rows.map(({ s, sv }) => (
              <li key={s.id} className="relative w-64 shrink-0">
                <span className="relative z-10 mb-4 block size-3.5 rounded-full bg-[var(--brand)] ring-4 ring-[var(--brand)]/20 [[data-dark]_&]:bg-white" />
                <SmartLink to={serviceUrl(sv, cats)} className={cx("block space-y-1 rounded-3xl p-5", card(dark))}>
                  <p className="text-sm font-semibold uppercase tracking-wide opacity-70">{day(s.starts_at)} {month(s.starts_at)}</p>
                  <p className="text-lg font-semibold">{sv.title}</p>
                  <p className="text-sm opacity-70">{when(s.starts_at)}{s.location ? ` · ${s.location}` : ""}</p>
                  {places(s) && <p className="text-sm font-medium text-[var(--brand)] [[data-dark]_&]:text-white">{places(s)}</p>}
                </SmartLink>
              </li>
            ))}
          </ol>
        </div>
      </div>
    );
  if (b.layout === "tickets")
    return (
      <div>
        {head}
        <div className="grid gap-5 sm:grid-cols-2">
          {rows.map(({ s, sv }) => (
            <SmartLink key={s.id} to={serviceUrl(sv, cats)} className={cx("relative flex overflow-hidden rounded-3xl transition hover:-translate-y-0.5", card(dark))} style={{ WebkitMask: "radial-gradient(circle 12px at 6.5rem 0,#0000 98%,#000) top/100% 51% no-repeat, radial-gradient(circle 12px at 6.5rem 100%,#0000 98%,#000) bottom/100% 51% no-repeat" }}>
              <div className="flex w-26 shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-current/20 bg-[var(--brand)] px-4 py-5 text-white" style={{ width: "6.5rem" }}>
                <span className="text-4xl font-bold leading-none">{day(s.starts_at)}</span><span className="text-sm uppercase">{month(s.starts_at)}</span>
              </div>
              <div className="min-w-0 space-y-1 p-5">
                <p className="text-lg font-semibold">{sv.title}</p>
                <p className="text-sm opacity-70">{when(s.starts_at)}{s.location ? ` · ${s.location}` : ""}</p>
                {places(s) && <p className="inline-block rounded-full bg-[var(--brand)]/10 px-3 py-0.5 text-sm font-medium text-[var(--brand)] [[data-dark]_&]:bg-white/20 [[data-dark]_&]:text-white">{places(s)}</p>}
              </div>
            </SmartLink>
          ))}
        </div>
      </div>
    );
  return (
    <div className="mx-auto max-w-3xl">
      {head}
      <ul className="divide-y divide-current/10">
        {rows.map(({ s, sv }) => (
          <li key={s.id}>
            <SmartLink to={serviceUrl(sv, cats)} className="group flex items-center gap-5 py-4">
              <span className="w-14 shrink-0 text-center"><span className="block text-3xl font-bold leading-none text-[var(--brand)] [[data-dark]_&]:text-white">{day(s.starts_at)}</span><span className="text-xs uppercase opacity-70">{month(s.starts_at)}</span></span>
              <span className="min-w-0 flex-1"><span className="block font-semibold group-hover:underline">{sv.title}</span><span className="block text-sm opacity-70">{when(s.starts_at)}{s.location ? ` · ${s.location}` : ""}</span></span>
              {places(s) && <span className="shrink-0 text-sm font-medium opacity-80">{places(s)}</span>}
            </SmartLink>
          </li>
        ))}
      </ul>
      <Btn b={b} dark={dark} className="mt-6" />
    </div>
  );
}

function Countdown({ until }: { until: string }) {
  const t = useW();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);
  const ms = new Date(until + "T23:59:59").getTime() - now;
  if (!(ms > 0)) return null;
  const d = Math.floor(ms / 864e5), h = Math.floor((ms % 864e5) / 36e5), m = Math.floor((ms % 36e5) / 6e4);
  return (
    <div className="flex gap-2" aria-live="off">
      {[[d, t("days")], [h, t("hours")], [m, t("min")]].map(([v, u]) => <span key={String(u)} className="min-w-16 rounded-2xl bg-black/10 px-3 py-2 text-center backdrop-blur [[data-dark]_&]:bg-white/15"><span className="block text-2xl font-bold tabular-nums leading-none">{v}</span><span className="text-xs opacity-75">{u}</span></span>)}
    </div>
  );
}
function Season({ kind }: { kind: string }) {
  const ch = kind === "snow" ? "❄" : kind === "petals" ? "❀" : kind === "hearts" ? "♥" : "✦";
  const flakes = useMemo(() => Array.from({ length: 18 }, (_, i) => ({ x: (i * 53) % 100, d: 8 + ((i * 7) % 9), s: 0.7 + ((i * 13) % 10) / 10, delay: -((i * 3) % 12) })), []);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-[1] overflow-hidden motion-reduce:hidden">
      {flakes.map((f, i) => <span key={i} className="absolute -top-6 text-white/70" style={{ left: f.x + "%", fontSize: f.s + "rem", animation: `usinFall ${f.d}s linear ${f.delay}s infinite` }}>{ch}</span>)}
      <style>{"@keyframes usinFall{to{transform:translateY(110vh) rotate(200deg)}}"}</style>
    </div>
  );
}
function PromoBlock({ b, dark }: { b: Block; dark: boolean }) {
  const words = (
    <div className="space-y-4">
      {b.kicker && <p className="text-sm font-semibold uppercase tracking-[0.18em] opacity-75">{b.kicker}</p>}
      {b.title && <h2 className="text-3xl font-semibold leading-tight sm:text-5xl" style={{ fontFamily: "var(--font-title, inherit)" }}>{b.title}</h2>}
      {b.text && <p className="whitespace-pre-line text-lg opacity-85">{b.text}</p>}
      {b.until && <Countdown until={b.until} />}
      <Btn b={b} dark={dark} className="mt-2" />
    </div>
  );
  if (b.layout === "strip")
    return (
      <div className={cx("flex flex-col items-start justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8", dark ? "bg-white/10" : "bg-[var(--brand)]/10")}>
        <div><p className="text-xl font-semibold">{b.title}</p>{b.text && <p className="opacity-75">{b.text}</p>}</div>
        <div className="flex flex-wrap items-center gap-4">{b.until && <Countdown until={b.until} />}<Btn b={b} dark={dark} /></div>
      </div>
    );
  if (b.layout === "split")
    return (
      <div className={cx("grid items-center gap-8 md:grid-cols-2", b.flip && "md:[&>*:first-child]:order-2")}>
        <Img src={b.image} className="aspect-[4/3] w-full rounded-3xl shadow-lg" sizes="(min-width: 768px) 45vw, 100vw" />{words}
      </div>
    );
  if (b.layout === "season")
    return (
      <div className="relative overflow-hidden rounded-[2rem] bg-[var(--brand)] px-6 py-14 text-center text-white sm:px-12 sm:py-20">
        <div className="absolute inset-0 -z-[2] bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,.25),transparent_55%)]" />
        <Season kind={b.season || "stars"} />
        <div className="mx-auto max-w-2xl [&_.flex]:justify-center" data-dark>{words}</div>
      </div>
    );
  return (
    <div className="grid items-center gap-10 md:grid-cols-2">
      {words}
      <div className="group mx-auto w-full max-w-md [perspective:1000px]">
        <div className="relative aspect-[1.586] w-full rounded-3xl p-6 text-white shadow-2xl transition-transform duration-700 [transform:rotateY(-14deg)_rotateX(8deg)] group-hover:[transform:rotateY(0)_rotateX(0)] motion-reduce:transform-none" style={{ background: "radial-gradient(120% 120% at 0% 0%, color-mix(in srgb, var(--brand) 65%, white), var(--brand) 55%, color-mix(in srgb, var(--brand) 70%, black))" }}>
          <div className="absolute -right-8 -top-8 size-40 rounded-full bg-white/20 blur-2xl" />
          <p className="text-sm font-semibold uppercase tracking-widest opacity-90">{b.kicker || "Carte cadeau"}</p>
          {b.image && <Img src={b.image} className="absolute bottom-6 right-6 size-16 rounded-full ring-2 ring-white/60" />}
          <p className="absolute bottom-6 left-6 text-4xl font-bold" style={{ fontFamily: "var(--font-title, inherit)" }}>♡</p>
        </div>
      </div>
    </div>
  );
}

function CtaBlock({ b, dark }: { b: Block; dark: boolean }) {
  if (b.layout === "giant")
    return (
      <SmartLink to={b.to} className="group block">
        {b.kicker && <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] opacity-70">{b.kicker}</p>}
        <p className="text-[clamp(2.6rem,9vw,7.5rem)] font-semibold leading-[0.95] tracking-tight" style={{ fontFamily: "var(--font-title, inherit)" }}>
          {b.title} <span aria-hidden className="inline-block text-[var(--brand)] transition-transform group-hover:translate-x-3 [[data-dark]_&]:text-white">→</span>
        </p>
        {b.text && <p className="mt-4 max-w-2xl text-lg opacity-75">{b.text}</p>}
      </SmartLink>
    );
  if (b.layout === "split")
    return (
      <div className={cx("flex flex-col items-start justify-between gap-6 rounded-[2rem] p-8 sm:flex-row sm:items-center sm:p-10", b.bg ? "" : "bg-[var(--brand)] text-white")}>
        <div className="space-y-2"><p className="text-2xl font-semibold sm:text-3xl" style={{ fontFamily: "var(--font-title, inherit)" }}>{b.title}</p>{b.text && <p className="opacity-85">{b.text}</p>}</div>
        <Btn b={b} dark={dark || !b.bg} />
      </div>
    );
  return (
    <div className="mx-auto max-w-3xl space-y-6 text-center">
      {b.kicker && <p className="text-sm font-semibold uppercase tracking-[0.18em] opacity-70">{b.kicker}</p>}
      <p className="text-4xl font-semibold leading-tight sm:text-5xl" style={{ fontFamily: "var(--font-title, inherit)" }}>{b.title}</p>
      {b.text && <p className="text-lg opacity-80">{b.text}</p>}
      <Btn b={b} dark={dark} />
    </div>
  );
}

function FaqBlock({ b, dark }: { b: Block; dark: boolean }) {
  const items = (b.items ?? []).filter((x) => x.q);
  const [open, setOpen] = useState(0);
  if (!items.length) return null;
  if (b.layout === "twocol")
    return (
      <div>
        <Head b={b} />
        <div className="grid gap-6 md:grid-cols-5">
          <div className="space-y-2 md:col-span-2">
            {items.map((x, i) => <button key={i} type="button" onClick={() => setOpen(i)} className={cx("block w-full rounded-2xl px-4 py-3 text-left font-medium transition", i === open ? (dark ? "bg-white text-neutral-900" : "bg-[var(--brand)] text-white") : "hover:bg-black/5 dark:hover:bg-white/10")}>{x.q}</button>)}
          </div>
          <div className={cx("rounded-3xl p-6 md:col-span-3 md:p-8", card(dark))}>
            <p className="mb-3 text-xl font-semibold">{items[open]?.q}</p>
            <p className="whitespace-pre-line leading-relaxed opacity-85">{items[open]?.a}</p>
          </div>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }) }} />
      </div>
    );
  return (
    <div className="mx-auto max-w-3xl">
      <Head b={b} center />
      <div className="space-y-3">
        {items.map((x, i) => (
          <details key={i} className={cx("group rounded-2xl p-5", card(dark))} open={i === 0}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">{x.q}<span aria-hidden className="text-xl transition group-open:rotate-45">+</span></summary>
            <p className="mt-3 whitespace-pre-line leading-relaxed opacity-85">{x.a}</p>
          </details>
        ))}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }) }} />
    </div>
  );
}

// ------------------------------------------------------------------ outside content (videos, embeds), privacy first

const EMBED_KEY = "usin:embeds";
function embedsAllowed() {
  try {
    return localStorage.getItem(EMBED_KEY) === "1" || getConsent()?.measure === true;
  } catch {
    return false;
  }
}
function allowEmbeds() {
  try {
    localStorage.setItem(EMBED_KEY, "1");
  } catch {
    /* private mode */
  }
}
const ytId = (u: string) => u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1] ?? null;
const vimeoId = (u: string) => u.match(/vimeo\.com\/(?:video\/)?(\d+)/)?.[1] ?? null;

/** A video shown as its picture (no cookie); YouTube or Vimeo loads only when played. */
function VideoFacade({ id, title, vimeo, className }: { id: string; title?: string; vimeo?: boolean; className?: string }) {
  const t = useW();
  const [play, setPlay] = useState(false);
  const src = vimeo ? `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1` : `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
  return (
    <div className={cx("relative aspect-video overflow-hidden rounded-3xl bg-black shadow-lg", className)}>
      {play ? (
        <iframe src={src} title={title || "Vidéo"} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen className="absolute inset-0 h-full w-full" />
      ) : (
        <button type="button" onClick={() => setPlay(true)} aria-label={`${t("play")}${title ? " : " + title : ""}`} className="group absolute inset-0">
          {!vimeo && <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover opacity-90 transition group-hover:scale-105 group-hover:opacity-100" />}
          <span className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-2xl text-neutral-900 shadow-xl transition group-hover:scale-110">▶</span>
          {title && <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-left text-sm font-medium text-white">{title}</span>}
        </button>
      )}
    </div>
  );
}

function VideoBlock({ b }: { b: Block; dark: boolean }) {
  const url = b.url ?? "";
  const single = ytId(url) ?? vimeoId(url);
  const channel = !single && /youtube\.com\/(@|channel\/|c\/|user\/)|^@/.test(url);
  const base = env.paymentsUrl ? env.paymentsUrl.replace("/api/pay/", "/api/app-notify/") : "";
  const { data } = useData<{ id: string; title: string }[]>(channel && base ? "blocks:yt:" + url : null, async () => {
    const res = await fetch(base + "/youtube", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url, max: Math.max(b.limit || 3, 6) }) }).catch(() => null);
    const j = res?.ok ? ((await res.json()) as { videos: { id: string; title: string }[] }) : { videos: [] };
    return { data: j.videos, error: null };
  });
  const head = <Head b={b} center={b.align === "center"} />;
  if (single || b.layout === "single") {
    const id = single ?? data?.[0]?.id;
    if (!id) return null;
    return <div className="mx-auto max-w-4xl">{head}<VideoFacade id={id} vimeo={!ytId(url) && Boolean(vimeoId(url))} /><Btn b={b} dark={false} className="mt-6" /></div>;
  }
  const vids = (data ?? []).slice(0, b.limit || 3);
  if (!vids.length) return null;
  if (b.layout === "feature")
    return (
      <div>
        {head}
        <div className="grid gap-6 lg:grid-cols-3">
          <VideoFacade id={vids[0].id} title={vids[0].title} className="lg:col-span-2" />
          <ul className="space-y-3">{vids.slice(1).map((v) => <li key={v.id}><VideoFacade id={v.id} title={v.title} className="rounded-2xl" /></li>)}</ul>
        </div>
      </div>
    );
  if (b.layout === "carousel")
    return (
      <div>
        {head}
        <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4">{vids.map((v) => <VideoFacade key={v.id} id={v.id} title={v.title} className="w-80 shrink-0 snap-start" />)}</div>
      </div>
    );
  return (
    <div>
      {head}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{vids.map((v) => <VideoFacade key={v.id} id={v.id} title={v.title} />)}</div>
      <Btn b={b} dark={false} className="mt-6" />
    </div>
  );
}

/** Known, safe services only: their address to embed and their name (for the privacy notice). */
export function embedOf(raw: string): { src: string; name: string; ratio: string } | null {
  const u = raw.trim();
  if (!/^https:\/\//.test(u)) return null;
  const yt = ytId(u);
  if (yt) return { src: `https://www.youtube-nocookie.com/embed/${yt}`, name: "YouTube", ratio: "aspect-video" };
  const vm = vimeoId(u);
  if (vm) return { src: `https://player.vimeo.com/video/${vm}?dnt=1`, name: "Vimeo", ratio: "aspect-video" };
  let m = u.match(/open\.spotify\.com\/(track|album|playlist|episode|show|artist)\/(\w+)/);
  if (m) return { src: `https://open.spotify.com/embed/${m[1]}/${m[2]}`, name: "Spotify", ratio: m[1] === "track" || m[1] === "episode" ? "h-40" : "h-[26rem]" };
  if (/google\.[a-z.]+\/maps\/embed|maps\.google\.[a-z.]+\/maps\?.*output=embed/.test(u)) return { src: u, name: "Google Maps", ratio: "aspect-[16/10]" };
  if (/google\.[a-z.]+\/maps|maps\.app\.goo\.gl/.test(u)) return { src: `https://maps.google.com/maps?q=${encodeURIComponent(decodeURIComponent(u.match(/place\/([^/@]+)/)?.[1]?.replace(/\+/g, " ") ?? u))}&output=embed`, name: "Google Maps", ratio: "aspect-[16/10]" };
  m = u.match(/calameo\.com\/(?:read|books)\/(\w+)/);
  if (m) return { src: `https://v.calameo.com/?bkcode=${m[1]}&mode=viewer`, name: "Calaméo", ratio: "aspect-[4/3]" };
  if (/canva\.com\/design\/[\w-]+\/[\w-]+\/view/.test(u)) return { src: u.replace(/\?.*$/, "") + "?embed", name: "Canva", ratio: "aspect-video" };
  if (/docs\.google\.com\/forms\/d\/e\/[\w-]+\/viewform/.test(u)) return { src: u.replace(/\?.*$/, "") + "?embedded=true", name: "Google Forms", ratio: "h-[40rem]" };
  if (/^https:\/\/[\w-]+\.typeform\.com\/to\/\w+/.test(u)) return { src: u, name: "Typeform", ratio: "h-[36rem]" };
  m = u.match(/helloasso\.com\/associations\/([\w-]+)\/(evenements|formulaires|adhesions|collectes|paiements|boutiques)\/([\w-]+)/);
  if (m) return { src: `https://www.helloasso.com/associations/${m[1]}/${m[2]}/${m[3]}/widget`, name: "HelloAsso", ratio: "h-[44rem]" };
  m = u.match(/eventbrite\.[a-z.]+\/e\/[\w-]*?(\d{6,})/);
  if (m) return { src: `https://www.eventbrite.com/checkout-external?eid=${m[1]}`, name: "Eventbrite", ratio: "h-[40rem]" };
  if (/facebook\.com\/[\w.-]+\/?$/.test(u)) return { src: `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(u)}&tabs=timeline&width=500&height=600&small_header=true`, name: "Facebook", ratio: "h-[600px] max-w-[500px] mx-auto" };
  m = u.match(/instagram\.com\/(p|reel)\/([\w-]+)/);
  if (m) return { src: `https://www.instagram.com/${m[1]}/${m[2]}/embed`, name: "Instagram", ratio: "h-[38rem] max-w-[460px] mx-auto" };
  return null;
}
function EmbedBlock({ b, dark }: { b: Block; dark: boolean }) {
  const t = useW();
  const { editMode } = useContent();
  const e = embedOf(b.url ?? "");
  const [ok, setOk] = useState(embedsAllowed);
  if (!e) return editMode ? <p className="rounded-2xl bg-amber-500/15 p-4 text-sm">{t("embedBad")}</p> : null;
  const frame = ok ? (
    <iframe src={e.src} title={b.title || e.name} loading="lazy" allow="autoplay; encrypted-media; fullscreen; clipboard-write" allowFullScreen className={cx("w-full rounded-3xl border-0 bg-white", e.ratio)} sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-presentation" />
  ) : (
    <div className={cx("relative grid w-full place-items-center overflow-hidden rounded-3xl p-6 text-center", e.ratio, card(dark))} style={{ minHeight: "14rem", background: "linear-gradient(135deg, color-mix(in srgb, var(--brand) 18%, transparent), color-mix(in srgb, var(--brand-accent, var(--brand)) 22%, transparent))" }}>
      <div className="max-w-sm space-y-3">
        <p className="text-lg font-semibold">{e.name}</p>
        <p className="text-sm opacity-75">{t("consent", e.name)}</p>
        <button type="button" onClick={() => { allowEmbeds(); setOk(true); }} className={btnCls(dark)}>{t("showContent")}</button>
      </div>
    </div>
  );
  return <div className={b.layout === "full" ? "" : "mx-auto max-w-4xl"}><Head b={b} center={b.align === "center"} />{frame}<Btn b={b} dark={dark} className="mt-6" /></div>;
}

function PartnerBlock({ b, dark }: { b: Block; dark: boolean }) {
  const t = useW();
  const items = (b.items ?? []).filter((x) => x.name || x.logo);
  if (!items.length) return null;
  const logo = (x: BlockItem, c = "h-12") => (x.logo ? <img src={x.logo} alt={x.name ?? ""} loading="lazy" className={cx("w-auto object-contain", c)} /> : <span className="text-lg font-semibold">{x.name}</span>);
  const go = (x: BlockItem) => (x.url && x.url !== "https://" ? <SmartLink to={x.url} partner className="inline-flex min-h-11 items-center gap-2 font-medium text-[var(--brand)] underline-offset-4 hover:underline [[data-dark]_&]:text-white">{t("discover")} ↗</SmartLink> : null);
  if (b.layout === "logos") {
    const row = items.length > 4 ? [...items, ...items] : items;
    return (
      <div>
        <Head b={b} center />
        <div className="overflow-hidden [mask:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
          <div className={cx("flex w-max items-center gap-12 px-6", items.length > 4 ? "motion-safe:animate-[marq_40s_linear_infinite]" : "mx-auto")}>
            {row.map((x, i) => <SmartLink key={i} to={x.url && x.url !== "https://" ? x.url : undefined} partner className="opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0">{logo(x, "h-10")}</SmartLink>)}
          </div>
        </div>
        <style>{"@keyframes marq{to{transform:translateX(-50%)}}"}</style>
      </div>
    );
  }
  if (b.layout === "grid")
    return (
      <div>
        <Head b={b} center />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((x, i) => <div key={i} className={cx("flex flex-col gap-3 rounded-3xl p-6", card(dark))}>{logo(x)}{x.logo && x.name && <p className="font-semibold">{x.name}</p>}{x.text && <p className="text-sm opacity-75">{x.text}</p>}<div className="mt-auto">{go(x)}</div></div>)}
        </div>
      </div>
    );
  const x = items[0];
  if (b.layout === "band")
    return (
      <div className={cx("flex flex-col items-start gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8", card(dark))}>
        {logo(x, "h-14")}
        <div className="min-w-0 flex-1">{b.title && <p className="text-sm font-semibold uppercase tracking-widest opacity-60">{b.title}</p>}{x.logo && <p className="text-lg font-semibold">{x.name}</p>}{x.text && <p className="opacity-80">{x.text}</p>}</div>
        {go(x)}
      </div>
    );
  return (
    <div className={cx("grid items-center gap-8 md:grid-cols-2", b.flip && "md:[&>*:first-child]:order-2")}>
      <Img src={b.image} className="aspect-[4/3] w-full rounded-3xl shadow-lg" sizes="(min-width: 768px) 45vw, 100vw" />
      <div className="space-y-4">
        {b.title && <p className="text-sm font-semibold uppercase tracking-widest opacity-60">{b.title}</p>}
        {logo(x, "h-14")}
        {x.logo && x.name && <p className="text-2xl font-semibold">{x.name}</p>}
        {x.text && <p className="whitespace-pre-line text-lg opacity-85">{x.text}</p>}
        {go(x)}
      </div>
    </div>
  );
}

const VIEWS: Record<BlockType, (p: { b: Block; dark: boolean }) => ReactNode> = {
  text: TextBlock, services: ServicesBlock, categories: CategoriesBlock, reviews: ReviewsBlock, dates: DatesBlock, promo: PromoBlock, cta: CtaBlock, faq: FaqBlock, video: VideoBlock, partner: PartnerBlock, embed: EmbedBlock,
};
const FULL: Partial<Record<BlockType, string[]>> = { embed: ["full"] };

/** One brick on the page (with « Modifier cette section » in edit mode). */
export function BlockView({ block, onEdit }: { block: Block; onEdit?: () => void }) {
  const { lang, editMode } = useContent();
  const t = useW();
  const b = localized(block, lang);
  const View = VIEWS[b.type];
  const dark = b.bg === "brand" || b.bg === "dark" || b.bg === "image";
  const ref = useRef<HTMLDivElement>(null);
  const [empty, setEmpty] = useState(false);
  // Titles in the site's title font: the theme's, else the one of the page's main title (coherent with the design).
  const [titleFont, setTitleFont] = useState<string | undefined>(undefined);
  useEffect(() => {
    if (getComputedStyle(document.documentElement).getPropertyValue("--font-title").trim()) return;
    const h = document.querySelector("main h1");
    if (h) setTitleFont(getComputedStyle(h).fontFamily);
  }, []);
  useEffect(() => {
    // A brick with nothing to show (no data yet) leaves no empty space; the manager is told why in edit mode.
    const el = ref.current?.querySelector("section > div");
    setEmpty(Boolean(el && !el.childElementCount));
  });
  if (!View) return null;
  return (
    <div ref={ref} className={cx("relative", editMode && "outline-dashed outline-2 -outline-offset-4 outline-[var(--brand)]/40")} style={titleFont ? ({ "--font-title": titleFont } as CSSProperties) : undefined}>
      <Frame b={b} full={FULL[b.type]?.includes(b.layout)}>
        <View b={b} dark={dark} />
      </Frame>
      {editMode && empty && <p className="mx-auto -mt-10 mb-6 max-w-xl rounded-xl bg-amber-500/15 p-3 text-center text-sm">{t("noData")}</p>}
      {editMode && onEdit && (
        <button type="button" onClick={onEdit} className="absolute right-3 top-3 z-20 rounded-full bg-[var(--brand,#111)] px-3 py-1.5 text-xs font-medium text-white shadow">
          ✎ {t("edit")}
        </button>
      )}
    </div>
  );
}

/**
 * The list of a category page with a layout the manager picks in edit mode (cards, menu, bento, alternating…), or the
 * page's own list (« D'origine », fallback). <ShowcaseList k="soins.list" categories={["soin"]} fallback={<MyGrid />} />
 */
export function ShowcaseList({ k, categories, fallback }: { k: string; categories?: string[]; fallback: ReactNode }) {
  const { get, save, editMode } = useContent();
  const t = useW();
  const layout = String(get(k + ".layout") ?? "");
  const def = CATALOG.find((c) => c.type === "services")!;
  const block: Block = { id: k, type: "services", layout, category: categories?.join(","), limit: 60, space: "s" };
  return (
    <div>
      {editMode && (
        <div className="mb-4 flex flex-wrap items-center gap-1.5 rounded-2xl border border-dashed border-[var(--brand)]/50 p-2">
          <span className="mr-1 text-xs font-medium opacity-70">{t("layout")}</span>
          <button type="button" className={chip(!layout)} onClick={() => save(k + ".layout", "", { translated: false })}>D'origine</button>
          {def.layouts.map((l) => <button key={l.id} type="button" className={chip(layout === l.id)} onClick={() => save(k + ".layout", l.id, { translated: false })}>{l.label}</button>)}
        </div>
      )}
      {layout ? <div className="-mx-4 sm:-mx-6 [&>section]:py-0"><Frame b={block}><ServicesBlock b={block} dark={false} /></Frame></div> : fallback}
    </div>
  );
}

// ------------------------------------------------------------------ the studio (choose, fill in, style, dates)

const field = "w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-base text-neutral-900 dark:border-white/15 dark:bg-neutral-900 dark:text-neutral-100";
const chip = (on: boolean) => cx("min-h-10 rounded-full border px-3 text-sm transition", on ? "border-[var(--brand,#111)] bg-[var(--brand,#111)] text-white" : "border-black/10 dark:border-white/15");

function Label({ text, children }: { text: string; children: ReactNode }) {
  return <label className="block space-y-1.5"><span className="text-xs font-medium opacity-70">{text}</span>{children}</label>;
}
function ImageField({ value, onChange, aspect = 4 / 3, label }: { value?: string; onChange: (v: string | undefined) => void; aspect?: number; label: string }) {
  const t = useW();
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-1.5">
      <span className="text-xs font-medium opacity-70">{label}</span>
      <div className="flex items-center gap-3">
        {value && <img src={value} alt="" className="size-16 rounded-xl object-cover" />}
        <button type="button" className={chip(false)} onClick={() => setOpen(true)}>{t("pickImage")}</button>
        {value && <button type="button" className="text-sm text-red-600" onClick={() => onChange(undefined)}>{t("removeImage")}</button>}
      </div>
      <ImagePicker open={open} onClose={() => setOpen(false)} aspect={aspect} title={label} onPicked={(url) => { onChange(url); setOpen(false); }} />
    </div>
  );
}

/**
 * Adds or edits a brick: kind (new one), layout (recommended first, as small drawings), content linked to the site's
 * data, look (background, edge, spacing) and dates. onSave gets the brick and its dates.
 */
export function BlockStudio({ open, block, when, onClose, onSave }: { open: boolean; block: Block | null; when?: When; onClose: () => void; onSave: (b: Block, w: When | undefined) => void }) {
  const t = useW();
  const { lang } = useContent();
  const [b, setB] = useState<Block | null>(block);
  const [w, setW] = useState<When | undefined>(when);
  const [allLayouts, setAllLayouts] = useState(false);
  useEffect(() => {
    if (open) {
      setB(block);
      setW(when);
      setAllLayouts(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const style = useMemo(siteStyle, [open]);
  const cats = useCategories().data ?? [];
  const services = useServices().data ?? [];
  const main = lang === languages[0];
  // Texts typed in another language than the main one go to i18n[lang] (the main text stays).
  const tx = (k: keyof Texts) => (b ? (main ? b[k] : b.i18n?.[lang]?.[k] ?? "") ?? "" : "");
  const setTx = (k: keyof Texts, v: string) => setB((x) => (x ? (main ? { ...x, [k]: v } : { ...x, i18n: { ...x.i18n, [lang]: { ...x.i18n?.[lang], [k]: v } } }) : x));
  const set = (p: Partial<Block>) => setB((x) => (x ? { ...x, ...p } : x));
  if (!b)
    return (
      <Sheet open={open} onClose={onClose} title={t("add")} wide>
        <p className="mb-3 text-sm opacity-70">{t("choose")}</p>
        <div className="grid gap-3 pb-2 sm:grid-cols-2">
          {CATALOG.map((c) => {
            const first = c.layouts.find((l) => l.styles.includes(style)) ?? c.layouts[0];
            return (
              <button key={c.type} type="button" onClick={() => setB({ id: "b" + Math.random().toString(36).slice(2, 9), type: c.type, layout: first.id, space: "m", ...c.make() } as Block)} className="flex items-center gap-3 rounded-2xl border border-black/10 p-3 text-left transition hover:border-[var(--brand)] dark:border-white/15">
                <span className="w-20 shrink-0"><Sketch s={first.sketch} /></span>
                <span><span className="block font-semibold">{t("t_" + c.type)}</span><span className="block text-sm opacity-70">{t("d_" + c.type)}</span></span>
              </button>
            );
          })}
        </div>
      </Sheet>
    );
  const def = CATALOG.find((c) => c.type === b.type)!;
  const reco = def.layouts.filter((l) => l.styles.includes(style));
  const shown = allLayouts || reco.length === def.layouts.length ? def.layouts : reco.length ? reco : def.layouts;
  const items = (main ? b.items : b.i18n?.[lang]?.items ?? b.items) ?? [];
  const setItems = (list: BlockItem[]) => (main ? set({ items: list }) : set({ i18n: { ...b.i18n, [lang]: { ...b.i18n?.[lang], items: list } } }));
  const h = "text-sm font-semibold";
  return (
    <Sheet open={open} onClose={onClose} title={t("t_" + b.type)} wide>
      <div className="space-y-6 pb-2">
        <section className="space-y-2">
          <p className={h}>{t("layout")} {!allLayouts && reco.length < def.layouts.length && <span className="ml-1 rounded-full bg-[var(--brand)]/10 px-2 py-0.5 text-xs font-medium text-[var(--brand)]">{t("reco")}</span>}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {shown.map((l) => (
              <button key={l.id} type="button" onClick={() => set({ layout: l.id })} aria-pressed={b.layout === l.id} className={cx("space-y-2 rounded-2xl border p-2.5 text-left text-xs transition", b.layout === l.id ? "border-[var(--brand)] ring-2 ring-[var(--brand)]" : "border-black/10 dark:border-white/15")}>
                <Sketch s={l.sketch} />
                <span className="block font-medium leading-snug">{l.label}</span>
              </button>
            ))}
          </div>
          {reco.length < def.layouts.length && <button type="button" className="text-sm font-medium text-[var(--brand)]" onClick={() => setAllLayouts((x) => !x)}>{allLayouts ? t("reco") : t("all")} ({def.layouts.length})</button>}
        </section>

        <section className="space-y-3">
          <p className={h}>{t("content")}</p>
          {<Label text={t("kicker")}><input className={field} value={tx("kicker")} onChange={(e) => setTx("kicker", e.target.value)} /></Label>}
          <Label text={t("title")}><input className={field} value={tx("title")} onChange={(e) => setTx("title", e.target.value)} /></Label>
          {b.type !== "faq" && <Label text={t("text")}><textarea className={field + " min-h-24"} value={tx("text")} onChange={(e) => setTx("text", e.target.value)} /></Label>}
          {["text", "promo", "partner"].includes(b.type) && main && <ImageField label={t("image")} value={b.image} onChange={(v) => set({ image: v })} />}
          {["text", "promo", "partner"].includes(b.type) && b.image && ["split", "organic", "card"].includes(b.layout) && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(b.flip)} onChange={(e) => set({ flip: e.target.checked })} /> {t("flip")}</label>}
          {(b.type === "services" || b.type === "dates") && main && (
            <div className="space-y-2">
              <span className="text-xs font-medium opacity-70">{t("source")}</span>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" className={chip(!b.category && !b.ids?.length)} onClick={() => set({ category: undefined, ids: undefined })}>{t("sourceAll")}</button>
                {cats.map((c) => <button key={c.key} type="button" className={chip(b.category === c.key && !b.ids?.length)} onClick={() => set({ category: c.key, ids: undefined })}>{c.label}</button>)}
                <button type="button" className={chip(Boolean(b.ids))} onClick={() => set({ category: undefined, ids: b.ids ?? [] })}>{t("sourcePick")}</button>
              </div>
              {b.ids && (
                <div className="max-h-56 space-y-1 overflow-y-auto rounded-xl border border-black/10 p-2 dark:border-white/15">
                  {services.filter((s) => b.type !== "dates" || s.kind === "session").map((s) => (
                    <label key={s.id} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={b.ids!.includes(s.id)} onChange={(e) => set({ ids: e.target.checked ? [...b.ids!, s.id] : b.ids!.filter((x) => x !== s.id) })} /> {s.title}
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}
          {["services", "dates", "reviews", "video", "categories"].includes(b.type) && main && <Label text={t("limit")}><input type="number" min={1} max={24} className={field + " w-28"} value={b.limit ?? ""} onChange={(e) => set({ limit: Number(e.target.value) || undefined })} /></Label>}
          {b.type === "video" && main && <Label text={t("videoUrl")}><input className={field} inputMode="url" placeholder="https://www.youtube.com/@…" value={b.url ?? ""} onChange={(e) => set({ url: e.target.value })} /></Label>}
          {b.type === "embed" && main && (
            <Label text={t("embedUrl")}>
              <input className={field} inputMode="url" placeholder="https://…" value={b.url ?? ""} onChange={(e) => set({ url: e.target.value })} />
              {b.url && !embedOf(b.url) && <span className="block text-sm text-amber-700">{t("embedBad")}</span>}
            </Label>
          )}
          {b.type === "promo" && main && (
            <>
              <Label text={t("until")}><input type="date" className={field + " w-48"} value={b.until ?? ""} onChange={(e) => set({ until: e.target.value || undefined })} /></Label>
              {b.layout === "season" && (
                <div className="flex flex-wrap gap-1.5">{(["stars", "snow", "petals", "hearts"] as const).map((s) => <button key={s} type="button" className={chip((b.season || "stars") === s)} onClick={() => set({ season: s })}>{s === "snow" ? "❄" : s === "petals" ? "❀" : s === "hearts" ? "♥" : "✦"}</button>)}</div>
              )}
            </>
          )}
          {(b.type === "faq" || b.type === "partner") && (
            <div className="space-y-2">
              {items.map((x, i) => (
                <div key={i} className="space-y-2 rounded-xl border border-black/10 p-3 dark:border-white/15">
                  {b.type === "faq" ? (
                    <>
                      <input className={field} placeholder={t("q")} value={x.q ?? ""} onChange={(e) => setItems(items.map((y, k) => (k === i ? { ...y, q: e.target.value } : y)))} />
                      <textarea className={field + " min-h-20"} placeholder={t("a")} value={x.a ?? ""} onChange={(e) => setItems(items.map((y, k) => (k === i ? { ...y, a: e.target.value } : y)))} />
                    </>
                  ) : (
                    <>
                      <input className={field} placeholder={t("name")} value={x.name ?? ""} onChange={(e) => setItems(items.map((y, k) => (k === i ? { ...y, name: e.target.value } : y)))} />
                      <textarea className={field + " min-h-16"} placeholder={t("text")} value={x.text ?? ""} onChange={(e) => setItems(items.map((y, k) => (k === i ? { ...y, text: e.target.value } : y)))} />
                      <input className={field} inputMode="url" placeholder="https://…" value={x.url ?? ""} onChange={(e) => setItems(items.map((y, k) => (k === i ? { ...y, url: e.target.value } : y)))} />
                      {main && <ImageField label={t("logo")} aspect={2} value={x.logo} onChange={(v) => setItems(items.map((y, k) => (k === i ? { ...y, logo: v } : y)))} />}
                    </>
                  )}
                  <div className="flex gap-2 text-sm">
                    <button type="button" disabled={!i} className="disabled:opacity-30" onClick={() => { const l = [...items]; [l[i - 1], l[i]] = [l[i], l[i - 1]]; setItems(l); }}>↑</button>
                    <button type="button" disabled={i === items.length - 1} className="disabled:opacity-30" onClick={() => { const l = [...items]; [l[i + 1], l[i]] = [l[i], l[i + 1]]; setItems(l); }}>↓</button>
                    <button type="button" className="ml-auto text-red-600" onClick={() => setItems(items.filter((_, k) => k !== i))}>{t("remove")}</button>
                  </div>
                </div>
              ))}
              <button type="button" className={chip(false)} onClick={() => setItems([...items, b.type === "faq" ? { q: "", a: "" } : { name: "", url: "https://" }])}>+ {t("addItem")}</button>
            </div>
          )}
          {b.type !== "faq" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Label text={t("button")}><input className={field} value={tx("label")} onChange={(e) => setTx("label", e.target.value)} /></Label>
              {main && <Label text={t("link")}><input className={field} placeholder="/offrir" list="usin-pages" value={b.to ?? ""} onChange={(e) => set({ to: e.target.value })} /></Label>}
              <datalist id="usin-pages">{cats.filter((c) => c.is_published).map((c) => <option key={c.key} value={categoryUrl(c)}>{c.label}</option>)}{services.map((s) => <option key={s.id} value={serviceUrl(s, cats)}>{s.title}</option>)}</datalist>
              <p className="text-xs opacity-60 sm:col-span-2">{t("linkHint")}</p>
            </div>
          )}
        </section>

        {main && (
          <section className="space-y-3">
            <p className={h}>{t("look")}</p>
            <div className="flex flex-wrap gap-2">
              {(["", "soft", "gradient", "dots", "grain", "accent", "brand", "dark", "image"] as const).map((k) => (
                <button key={k || "none"} type="button" title={k || t("none")} aria-label={k || t("none")} onClick={() => set({ bg: k || undefined })} className={cx("size-10 rounded-full border-2 shadow-sm", (b.bg ?? "") === k ? "border-neutral-900 ring-2 ring-[var(--brand)] dark:border-white" : "border-white dark:border-neutral-700")}
                  style={k === "" ? { background: "linear-gradient(135deg,#fff 45%,#e11 47%,#e11 53%,#fff 55%)" } : k === "soft" ? { background: "color-mix(in srgb, var(--brand) 12%, white)" } : k === "gradient" ? { background: "linear-gradient(135deg, color-mix(in srgb, var(--brand) 30%, white), color-mix(in srgb, var(--brand-accent, var(--brand)) 40%, white))" } : k === "dots" ? { backgroundImage: "radial-gradient(var(--brand) 1.5px, #fff 1.5px)", backgroundSize: "6px 6px" } : k === "grain" ? { background: "color-mix(in srgb, var(--brand) 8%, #eee)" } : k === "accent" ? { background: "var(--brand-accent, var(--brand))" } : k === "brand" ? { background: "var(--brand)" } : k === "dark" ? { background: "#141414" } : { background: "linear-gradient(#0006,#0006), url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22/>') #888" }}
                >{k === "image" ? <span className="text-xs text-white">▣</span> : null}</button>
              ))}
            </div>
            {b.bg === "image" && (
              <>
                <ImageField label={t("image")} aspect={16 / 9} value={b.bgImage} onChange={(v) => set({ bgImage: v })} />
                <Label text={`${t("strength")} : ${b.bgStrength ?? 55} %`}><input type="range" min={15} max={100} step={5} value={b.bgStrength ?? 55} onChange={(e) => set({ bgStrength: Number(e.target.value) })} className="w-full" /></Label>
              </>
            )}
            {b.bg && <div className="flex flex-wrap items-center gap-1.5"><span className="mr-1 text-xs font-medium opacity-70">{t("sep")}</span>{(["", "wave", "curve", "tilt"] as const).map((k) => <button key={k || "n"} type="button" className={chip((b.sep ?? "") === k)} onClick={() => set({ sep: k || undefined })}>{t(k || "sepNone")}</button>)}</div>}
            <div className="flex flex-wrap items-center gap-1.5"><span className="mr-1 text-xs font-medium opacity-70">{t("space")}</span>{(["s", "m", "l"] as const).map((k) => <button key={k} type="button" className={chip((b.space ?? "m") === k)} onClick={() => set({ space: k })}>{t(k)}</button>)}</div>
            <div className="flex flex-wrap items-center gap-1.5"><span className="mr-1 text-xs font-medium opacity-70">{t("align")}</span>{(["left", "center"] as const).map((k) => <button key={k} type="button" className={chip((b.align ?? "left") === k)} onClick={() => set({ align: k })}>{t(k)}</button>)}</div>
          </section>
        )}

        <section className="space-y-2">
          <p className={h}>{t("show")}</p>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" className={chip(!w)} onClick={() => setW(undefined)}>{t("always")}</button>
            <button type="button" className={chip(Boolean(w))} onClick={() => setW(w ?? { from: new Date().toLocaleDateString("en-CA") })}>{t("between")}</button>
          </div>
          {w && (
            <div className="flex flex-wrap gap-3">
              <Label text={t("from")}><input type="date" className={field} value={w.from ?? ""} onChange={(e) => setW({ ...w, from: e.target.value || undefined })} /></Label>
              <Label text={t("to")}><input type="date" className={field} value={w.to ?? ""} onChange={(e) => setW({ ...w, to: e.target.value || undefined })} /></Label>
            </div>
          )}
        </section>

        <section className="space-y-2">
          <p className={h}>{t("preview")}</p>
          <div className="pointer-events-none max-h-[26rem] overflow-hidden rounded-2xl border border-black/10 dark:border-white/15">
            <div className="origin-top-left scale-[0.6] [width:166.66%]"><BlockView block={b} /></div>
          </div>
        </section>

        <div className="sticky bottom-0 -mx-1 flex justify-end gap-2 border-t border-black/10 bg-white px-1 py-3 dark:border-white/15 dark:bg-neutral-900">
          <button type="button" className="rounded-xl border px-4 py-2 text-sm" onClick={onClose}>{t("cancel")}</button>
          <button type="button" className="rounded-xl bg-[var(--brand,#111)] px-4 py-2 text-sm font-medium text-white" onClick={() => onSave(b, w && (w.from || w.to) ? w : undefined)}>{t("save")}</button>
        </div>
      </div>
    </Sheet>
  );
}
