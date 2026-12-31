// Injected by Usin (bricks: sections added from the site in edit mode, each with its layouts, data, background and
// dates). Do not edit. Used by <Sections> of ./content: « Sections de la page » → « + Ajouter une section ».
import { createContext, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { canLeave, RichText, RichTextarea, useUnsaved } from "./ui";
import { useContent, useData, imgProps, getConsent, ImagePicker, useContact as useContactInfo, StyledText, ButtonWords, buttonStyle, cleanFor, cornersVars, imageFrameRadius, isDarkColor, safeLink, seenOf, StyleEditor, TextSheet, type SeenStyle, type TextStyle } from "./content";
import { Sheet } from "./mobile";
import { languages } from "./i18n";
import { env } from "./env";
import { useServices, useCategories, serviceUrl, categoryUrl, money, type BookingService, type OpenSlot } from "./booking";
import { NewsletterSignup } from "./engage";
import { notify } from "./notify";
import { useProducts, AddToCartButton } from "./shop";

// ------------------------------------------------------------------ model

export type BlockType = "text" | "services" | "categories" | "reviews" | "dates" | "promo" | "cta" | "faq" | "video" | "partner" | "embed" | "gallery" | "map" | "stats" | "newsletter" | "quiz" | "team" | "steps" | "pricing" | "posts" | "products" | "float" | "contact" | "hero";
type Texts = { kicker?: string; title?: string; text?: string; label?: string; label2?: string; /** contact: hours / access; text « portrait »: signature. */ note?: string };
export type BlockItem = { q?: string; a?: string; name?: string; logo?: string; url?: string; text?: string; role?: string; value?: string; caption?: string; price?: string; features?: string; featured?: boolean };
export type Block = Texts & {
  id: string;
  type: BlockType;
  layout: string;
  image?: string;
  to?: string;
  /** Second button (hero). */
  to2?: string;
  /** services / dates: a category key, or chosen services (ids). */
  category?: string;
  ids?: string[];
  limit?: number;
  items?: BlockItem[];
  url?: string;
  until?: string;
  season?: "" | "snow" | "petals" | "stars" | "hearts";
  flip?: boolean;
  bg?: "" | "soft" | "gradient" | "brand" | "accent" | "dark" | "dots" | "grain" | "image" | "color";
  bgImage?: string;
  bgStrength?: number;
  sep?: "" | "wave" | "curve" | "tilt";
  space?: "s" | "m" | "l";
  align?: "left" | "center";
  /** Background « color »: the one chosen by the manager. */
  bgColor?: string;
  /** Look of each text or button (title, text, label… ; « items.name »: the same for the whole list ; « all »: the section). */
  st?: Record<string, TextStyle>;
  /** Shape of the main photo; corners of the frames of the section. */
  shape?: "circle" | "rounded" | "square" | "organic" | "arch";
  corners?: "soft" | "square";
  /** What the other kinds of section it has been were showing (found again when coming back). */
  was?: Partial<Record<BlockType, Partial<Block> & { /** The words given to the next kind: unchanged when coming back = this one is found as it was. */ gave?: string }>>;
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
    tabText: "Textes et images", tabLook: "Présentation", tabType: "Autre type de section", typeHint: "Vos textes, votre photo et votre bouton suivent. Ce que le nouveau type n'affiche pas est gardé : vous le retrouvez en revenant en arrière.", current: "Actuel", shape: "Forme de la photo", sh_auto: "Comme prévu", sh_rounded: "Arrondie", sh_square: "Droite", sh_circle: "Ronde", sh_arch: "Arche", sh_organic: "Organique", corners: "Forme des cadres", co_auto: "Comme prévu", co_soft: "Peu arrondis", co_square: "Droits", allTexts: "Police et couleur de toute la section", styleOf: "Style", ownBg: "Votre couleur", pageOwn: "Les autres textes et les photos de cette section se changent en les touchant sur la page.", datesOpt: "Dates d'affichage", add: "Ajouter une section", choose: "Que voulez-vous faire ?", g_tell: "Raconter, présenter", g_sell: "Montrer ce que je vends", g_trust: "Donner confiance", g_come: "Faire venir ou contacter", moreOpt: "Plus d'options", layout: "Mise en page", reco: "Recommandé pour votre site", all: "Toutes les mises en page", content: "Contenu",
    look: "Apparence", show: "Affichage", always: "Toujours", between: "Seulement entre deux dates", from: "Du", to: "Au", kicker: "Petit titre au-dessus (facultatif)",
    title: "Titre", text: "Texte", image: "Image", pickImage: "Choisir une image", addPhoto: "Ajouter une photo", removeImage: "Retirer l'image", button: "Texte du bouton", link: "Lien du bouton",
    linkHint: "Une page du site (ex. /offrir) ou une adresse complète (https://…)", source: "Quoi montrer", sourceCat: "Une catégorie", sourcePick: "Des prestations choisies",
    sourceAll: "Toutes", limit: "Combien au plus", bg: "Fond", sep: "Bord du haut", space: "Espace", align: "Alignement", left: "À gauche", center: "Centré",
    save: "Enregistrer", cancel: "Annuler", preview: "Aperçu", edit: "Modifier cette section", flip: "Image de l'autre côté", until: "Compte à rebours jusqu'au (facultatif)",
    season: "Décor de saison", none: "Aucun", q: "Question", a: "Réponse", addItem: "Ajouter", remove: "Retirer", url: "Adresse", videoUrl: "Lien d'une vidéo YouTube ou Vimeo, ou d'une chaîne YouTube",
    embedUrl: "Lien à intégrer (Spotify, Vimeo, YouTube, Google Maps, Calaméo, Canva, Google Forms, Typeform, HelloAsso, Eventbrite, page Facebook, post Instagram)",
    embedBad: "Ce lien n'est pas reconnu : seuls les services connus et sûrs peuvent être intégrés.", name: "Nom", logo: "Logo", partners: "Partenaires",
    showContent: "Afficher le contenu", call: "Appeler", write: "Écrire", visit: "Venir", reviewsN: "{x} avis", more: "En savoir plus", signature: "Signature (manuscrite)", consent: "Ce contenu vient de {x}, qui dépose des cookies.", days: "j", hours: "h", min: "min", from_: "à partir de",
    places: "places", full: "Complet", seeAll: "Tout voir", noData: "Rien à montrer pour l'instant (cette section reste cachée aux visiteurs).", play: "Lire la vidéo",
    discover: "Découvrir", s: "Compact", m: "Normal", l: "Aéré", sepNone: "Droit", wave: "Vague", curve: "Courbe", tilt: "Biais", strength: "Intensité de l'image",
    t_text: "Texte et image", d_text: "Présenter, raconter, mettre une photo en valeur", t_services: "Prestations", d_services: "Quelques soins, cours ou produits choisis, toujours à jour",
    t_categories: "Catégories", d_categories: "Vos catégories de prestations (toutes ou celles choisies) en tuiles cliquables", t_reviews: "Avis", d_reviews: "Ce que disent les clients",
    t_dates: "Prochaines dates", d_dates: "Ateliers et formations à venir, places restantes", t_promo: "Mise en avant", d_promo: "Cartes cadeaux, fêtes, nouveauté : idéal pour une période",
    t_cta: "Phrase et bouton", d_cta: "Une phrase forte et un bouton", t_faq: "Questions fréquentes", d_faq: "Les réponses aux questions qu'on vous pose",
    t_video: "Vidéos", d_video: "Une vidéo, ou les dernières de votre chaîne YouTube", t_partner: "Partenaires", d_partner: "Un partenaire, un site ami, un lien extérieur",
    t_embed: "Contenu d'un autre site", d_embed: "Playlist, brochure, formulaire, billetterie, carte…",
    t_hero: "Grand titre avec photo", d_hero: "Le grand titre du début de page, avec photo et boutons", button2: "Second bouton (facultatif)", link2: "Lien du second bouton",
    t_contact: "Contact rapide", d_contact: "Un formulaire court, vos coordonnées à côté", sent: "Merci ! Votre message est bien parti, nous vous répondons vite.", yourName: "Votre nom", yourEmail: "Votre email", yourPhone: "Votre téléphone (facultatif)", yourMessage: "Votre message", sendMsg: "Envoyer", formError: "Vérifiez votre nom, votre email et votre message.",
    originalLayout: "D'origine (comme maintenant)", originalHint: "La section garde son design d'origine. Choisissez une autre mise en page pour la transformer ; vous pourrez toujours revenir à « D'origine ».",
    whichCats: "Quelles catégories montrer (dans l'ordre où vous les cochez)", pageHint: "Pour mettre en avant une autre page du site (cartes cadeaux, e-books, contact…), utilisez plutôt « Mise en avant » ou « Texte et image » avec un bouton vers cette page.",
    t_gallery: "Galerie photo", d_gallery: "Mosaïque, carrousel, avant / après", t_map: "Carte du lieu", d_map: "Adresse, horaires et itinéraire, sans cookie",
    t_stats: "Chiffres clés", d_stats: "Ans d'expérience, personnes accompagnées…", t_newsletter: "Newsletter", d_newsletter: "Inscription, avec un petit cadeau si vous voulez",
    t_quiz: "Orientation", d_quiz: "« Quel soin est fait pour moi ? » : un choix, un conseil", t_team: "Équipe", d_team: "Portraits et rôles",
    t_steps: "Étapes", d_steps: "Comment ça se passe, de 1 à 4", t_pricing: "Formules et tarifs", d_pricing: "Tableau de formules, une mise en avant",
    t_posts: "Derniers articles", d_posts: "Le blog, toujours à jour", t_products: "Produits", d_products: "Produits de la boutique, ajout au panier",
    t_float: "Bouton flottant", d_float: "Rendez-vous ou WhatsApp, toujours à portée de doigt", templates: "Modèles prêts", mine: "Mes modèles", saveModel: "Enregistrer comme modèle",
    modelName: "Nom du modèle ?", modelSaved: "Modèle enregistré", photo: "Photo", caption: "Légende", address: "Adresse", hoursText: "Horaires, accès (facultatif)", directions: "Itinéraire",
    value: "Chiffre", legend: "Légende", answer: "Réponse proposée", advice: "Ce qu'on conseille", role: "Rôle", step: "Étape", plan: "Formule", price: "Prix",
    features: "Ce qui est compris (une ligne par point)", featured: "Mise en avant", readMore: "Lire", floatHint: "Le bouton apparaît en bas de l'écran sur cette page.", before: "Avant", after: "Après", restart: "Recommencer",
  },
  en: {
    tabText: "Texts and images", tabLook: "Layout", tabType: "Another kind of section", typeHint: "Your texts, photo and button follow. What the new kind does not show is kept: you find it again by going back.", current: "Current", shape: "Shape of the photo", sh_auto: "As designed", sh_rounded: "Rounded", sh_square: "Straight", sh_circle: "Round", sh_arch: "Arch", sh_organic: "Organic", corners: "Shape of the frames", co_auto: "As designed", co_soft: "Slightly rounded", co_square: "Straight", allTexts: "Font and color of the whole section", styleOf: "Style", ownBg: "Your color", pageOwn: "The other texts and photos of this section are changed by touching them on the page.", datesOpt: "Display dates", add: "Add a section", choose: "What do you want to do?", g_tell: "Tell, introduce", g_sell: "Show what I sell", g_trust: "Build trust", g_come: "Bring people or get in touch", moreOpt: "More options", layout: "Layout", reco: "Recommended for your site", all: "All layouts", content: "Content", look: "Look", show: "Display",
    always: "Always", between: "Only between two dates", from: "From", to: "To", kicker: "Small heading above (optional)", title: "Title", text: "Text", image: "Image",
    pickImage: "Choose an image", addPhoto: "Add a photo", removeImage: "Remove the image", button: "Button text", link: "Button link", linkHint: "A page of the site (e.g. /gift) or a full address (https://…)",
    source: "What to show", sourceCat: "A category", sourcePick: "Chosen services", sourceAll: "All", limit: "At most", bg: "Background", sep: "Top edge", space: "Spacing", align: "Alignment",
    left: "Left", center: "Centered", save: "Save", cancel: "Cancel", preview: "Preview", edit: "Edit this section", flip: "Image on the other side", until: "Countdown to (optional)",
    season: "Seasonal decor", none: "None", q: "Question", a: "Answer", addItem: "Add", remove: "Remove", url: "Address", videoUrl: "Link of a YouTube or Vimeo video, or of a YouTube channel",
    embedUrl: "Link to embed (Spotify, Vimeo, YouTube, Google Maps, Calaméo, Canva, Google Forms, Typeform, HelloAsso, Eventbrite, Facebook page, Instagram post)",
    embedBad: "This link is not recognised: only known, safe services can be embedded.", name: "Name", logo: "Logo", partners: "Partners", showContent: "Show the content",
    call: "Call", write: "Write", visit: "Visit", reviewsN: "{x} reviews", more: "Learn more", signature: "Signature (handwritten)", consent: "This content comes from {x}, which sets cookies.", days: "d", hours: "h", min: "min", from_: "from", places: "places", full: "Full", seeAll: "See all",
    noData: "Nothing to show yet (this section stays hidden from visitors).", play: "Play the video", discover: "Discover", s: "Compact", m: "Normal", l: "Airy", sepNone: "Straight",
    wave: "Wave", curve: "Curve", tilt: "Slant", strength: "Image strength", t_text: "Text and image", d_text: "Present, tell, show a photo", t_services: "Services",
    d_services: "A few chosen services or products, always up to date", t_categories: "Categories", d_categories: "The sections of the site as tiles", t_reviews: "Reviews",
    d_reviews: "What clients say", t_dates: "Upcoming dates", d_dates: "Workshops and courses to come, places left", t_promo: "Highlight", d_promo: "Gift cards, holidays, something new: ideal for a period",
    t_cta: "Call to action", d_cta: "A strong sentence and a button", t_faq: "FAQ", d_faq: "Answers to the questions you are asked", t_video: "Videos",
    d_video: "A video, or the latest of your YouTube channel", t_partner: "Partners", d_partner: "A partner, a friendly site, an outside link", t_embed: "Embed",
    d_embed: "Playlist, brochure, form, ticketing, map…",
    t_hero: "Top of page", d_hero: "The big title at the start of the page, with photo and buttons", button2: "Second button (optional)", link2: "Second button link",
    t_contact: "Quick contact", d_contact: "A short form, your details beside it", sent: "Thank you! Your message is on its way, we will reply soon.", yourName: "Your name", yourEmail: "Your email", yourPhone: "Your phone (optional)", yourMessage: "Your message", sendMsg: "Send", formError: "Check your name, email and message.",
    originalLayout: "Original (as now)", originalHint: "The section keeps its original design. Choose another layout to change it; you can always go back to « Original ».",
    whichCats: "Which categories to show (in the order you tick them)", pageHint: "To highlight another page of the site (gift cards, e-books, contact…), use « Highlight » or « Text and image » with a button to that page.",
    t_gallery: "Photo gallery", d_gallery: "Mosaic, carousel, before / after", t_map: "Map", d_map: "Address, hours and directions, no cookie",
    t_stats: "Key figures", d_stats: "Years of experience, people helped…", t_newsletter: "Newsletter", d_newsletter: "Sign-up, with a small gift if you like",
    t_quiz: "Guide", d_quiz: "« Which service is for me? »: one choice, one advice", t_team: "Team", d_team: "Portraits and roles",
    t_steps: "Steps", d_steps: "How it goes, from 1 to 4", t_pricing: "Plans and prices", d_pricing: "Table of plans, one highlighted",
    t_posts: "Latest articles", d_posts: "The blog, always up to date", t_products: "Products", d_products: "Shop products, add to cart",
    t_float: "Floating button", d_float: "Booking or WhatsApp, always at hand", templates: "Ready-made", mine: "My templates", saveModel: "Save as template",
    modelName: "Template name?", modelSaved: "Template saved", photo: "Photo", caption: "Caption", address: "Address", hoursText: "Hours, access (optional)", directions: "Directions",
    value: "Figure", legend: "Caption", answer: "Answer offered", advice: "What we advise", role: "Role", step: "Step", plan: "Plan", price: "Price",
    features: "What is included (one line per point)", featured: "Highlighted", readMore: "Read", floatHint: "The button shows at the bottom of the screen on this page.", before: "Before", after: "After", restart: "Start again",
  },
  nl: {
    tabText: "Teksten en afbeeldingen", tabLook: "Weergave", tabType: "Ander soort sectie", typeHint: "Uw teksten, foto en knop gaan mee. Wat het nieuwe soort niet toont, wordt bewaard: u vindt het terug als u teruggaat.", current: "Huidig", shape: "Vorm van de foto", sh_auto: "Zoals voorzien", sh_rounded: "Afgerond", sh_square: "Recht", sh_circle: "Rond", sh_arch: "Boog", sh_organic: "Organisch", corners: "Vorm van de kaders", co_auto: "Zoals voorzien", co_soft: "Licht afgerond", co_square: "Recht", allTexts: "Lettertype en kleur van de hele sectie", styleOf: "Stijl", ownBg: "Uw kleur", pageOwn: "De andere teksten en foto's van deze sectie wijzigt u door ze op de pagina aan te raken.", datesOpt: "Weergavedata", add: "Sectie toevoegen", choose: "Wat wilt u doen?", g_tell: "Vertellen, voorstellen", g_sell: "Tonen wat ik verkoop", g_trust: "Vertrouwen geven", g_come: "Mensen laten komen of contact", moreOpt: "Meer opties", layout: "Opmaak", reco: "Aanbevolen voor uw site", all: "Alle opmaken", content: "Inhoud", look: "Uitzicht", show: "Weergave",
    always: "Altijd", between: "Alleen tussen twee data", from: "Van", to: "Tot", kicker: "Kleine titel erboven (optioneel)", title: "Titel", text: "Tekst", image: "Afbeelding",
    pickImage: "Afbeelding kiezen", addPhoto: "Foto toevoegen", removeImage: "Afbeelding verwijderen", button: "Tekst van de knop", link: "Link van de knop", linkHint: "Een pagina van de site (bv. /offrir) of een volledig adres (https://…)",
    source: "Wat tonen", sourceCat: "Een categorie", sourcePick: "Gekozen diensten", sourceAll: "Alle", limit: "Hoogstens", bg: "Achtergrond", sep: "Bovenrand", space: "Ruimte", align: "Uitlijning",
    left: "Links", center: "Gecentreerd", save: "Opslaan", cancel: "Annuleren", preview: "Voorbeeld", edit: "Deze sectie wijzigen", flip: "Afbeelding aan de andere kant", until: "Aftellen tot (optioneel)",
    season: "Seizoensdecor", none: "Geen", q: "Vraag", a: "Antwoord", addItem: "Toevoegen", remove: "Verwijderen", url: "Adres", videoUrl: "Link van een YouTube- of Vimeo-video, of van een YouTube-kanaal",
    embedUrl: "Link om in te sluiten (Spotify, Vimeo, YouTube, Google Maps, Calaméo, Canva, Google Forms, Typeform, HelloAsso, Eventbrite, Facebookpagina, Instagrampost)",
    embedBad: "Deze link wordt niet herkend: alleen gekende, veilige diensten kunnen ingesloten worden.", name: "Naam", logo: "Logo", partners: "Partners", showContent: "Inhoud tonen",
    call: "Bellen", write: "Schrijven", visit: "Langskomen", reviewsN: "{x} beoordelingen", more: "Meer weten", signature: "Handtekening (handgeschreven)", consent: "Deze inhoud komt van {x}, dat cookies plaatst.", days: "d", hours: "u", min: "min", from_: "vanaf", places: "plaatsen", full: "Volzet", seeAll: "Alles bekijken",
    noData: "Nog niets te tonen (deze sectie blijft verborgen voor bezoekers).", play: "Video afspelen", discover: "Ontdekken", s: "Compact", m: "Normaal", l: "Ruim", sepNone: "Recht",
    wave: "Golf", curve: "Boog", tilt: "Schuin", strength: "Sterkte van de afbeelding", t_text: "Tekst en afbeelding", d_text: "Voorstellen, vertellen, een foto tonen", t_services: "Diensten",
    d_services: "Enkele gekozen diensten of producten, altijd bijgewerkt", t_categories: "Categorieën", d_categories: "De rubrieken van de site als tegels", t_reviews: "Beoordelingen",
    d_reviews: "Wat klanten zeggen", t_dates: "Volgende data", d_dates: "Komende workshops en opleidingen, vrije plaatsen", t_promo: "In de kijker", d_promo: "Cadeaubonnen, feestdagen, nieuw: ideaal voor een periode",
    t_cta: "Oproep tot actie", d_cta: "Een sterke zin en een knop", t_faq: "Veelgestelde vragen", d_faq: "Antwoorden op de vragen die u krijgt", t_video: "Video's",
    d_video: "Een video, of de laatste van uw YouTube-kanaal", t_partner: "Partners", d_partner: "Een partner, een bevriende site, een externe link", t_embed: "Insluiten",
    d_embed: "Playlist, brochure, formulier, ticketverkoop, kaart…",
    t_hero: "Bovenaan de pagina", d_hero: "De grote titel bovenaan, met foto en knoppen", button2: "Tweede knop (optioneel)", link2: "Link van de tweede knop",
    t_contact: "Snel contact", d_contact: "Een kort formulier, uw gegevens ernaast", sent: "Bedankt! Uw bericht is verstuurd, we antwoorden snel.", yourName: "Uw naam", yourEmail: "Uw e-mail", yourPhone: "Uw telefoon (optioneel)", yourMessage: "Uw bericht", sendMsg: "Versturen", formError: "Controleer uw naam, e-mail en bericht.",
    originalLayout: "Oorspronkelijk (zoals nu)", originalHint: "De sectie behoudt haar oorspronkelijk ontwerp. Kies een andere opmaak om ze te veranderen; u kunt altijd terug naar « Oorspronkelijk ».",
    whichCats: "Welke categorieën tonen (in de volgorde waarin u ze aanvinkt)", pageHint: "Om een andere pagina van de site in de kijker te zetten (cadeaubonnen, e-books, contact…), gebruik « In de kijker » of « Tekst en afbeelding » met een knop naar die pagina.",
    t_gallery: "Fotogalerij", d_gallery: "Mozaïek, carrousel, voor / na", t_map: "Kaart", d_map: "Adres, uren en route, zonder cookies",
    t_stats: "Kerncijfers", d_stats: "Jaren ervaring, begeleide mensen…", t_newsletter: "Nieuwsbrief", d_newsletter: "Inschrijving, met een klein geschenk als u wilt",
    t_quiz: "Keuzehulp", d_quiz: "« Welke behandeling past bij mij? »: één keuze, één advies", t_team: "Team", d_team: "Portretten en rollen",
    t_steps: "Stappen", d_steps: "Hoe het verloopt, van 1 tot 4", t_pricing: "Formules en prijzen", d_pricing: "Tabel met formules, één in de kijker",
    t_posts: "Laatste artikels", d_posts: "De blog, altijd bijgewerkt", t_products: "Producten", d_products: "Winkelproducten, in winkelmand",
    t_float: "Zwevende knop", d_float: "Afspraak of WhatsApp, altijd bij de hand", templates: "Kant-en-klaar", mine: "Mijn modellen", saveModel: "Opslaan als model",
    modelName: "Naam van het model?", modelSaved: "Model opgeslagen", photo: "Foto", caption: "Bijschrift", address: "Adres", hoursText: "Uren, toegang (optioneel)", directions: "Route",
    value: "Cijfer", legend: "Bijschrift", answer: "Voorgesteld antwoord", advice: "Wat we aanraden", role: "Rol", step: "Stap", plan: "Formule", price: "Prijs",
    features: "Wat inbegrepen is (één regel per punt)", featured: "In de kijker", readMore: "Lezen", floatHint: "De knop verschijnt onderaan het scherm op deze pagina.", before: "Voor", after: "Na", restart: "Opnieuw",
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
  { type: "hero", make: () => ({ kicker: "Bienvenue", title: "Le titre principal de la page", text: "Une phrase qui dit ce que vous faites, pour qui, et où.", label: "Prendre rendez-vous", to: "/", label2: "Découvrir", to2: "/" }), layouts: [
    { id: "split", label: "Titre et photo côte à côte", styles: ["moderne", "epure"], sketch: "split" },
    { id: "round", label: "Photo ronde, halo doux", styles: ["chaleureux"], sketch: "organic" },
    { id: "full", label: "Grande photo plein écran", styles: ["moderne", "chaleureux"], sketch: "overlay" },
    { id: "minimal", label: "Grand titre seul, très épuré", styles: ["epure"], sketch: "center" },
    { id: "arch", label: "Photo en arche, titre manuscrit", styles: ["chaleureux", "epure"], sketch: "organic" },
  ] },
  { type: "text", make: () => ({ title: "Un titre qui donne envie", text: "Quelques phrases pour présenter, raconter ou annoncer." }), layouts: [
    { id: "split", label: "Image et texte côte à côte", styles: ["epure", "moderne", "chaleureux"], sketch: "split" },
    { id: "center", label: "Centré, aéré", styles: ["epure"], sketch: "center" },
    { id: "overlay", label: "Grande image, texte sur verre dépoli", styles: ["moderne"], sketch: "overlay" },
    { id: "editorial", label: "Éditorial (magazine)", styles: ["epure", "moderne"], sketch: "editorial" },
    { id: "organic", label: "Image en arche, citation manuscrite", styles: ["chaleureux"], sketch: "organic" },
    { id: "quote", label: "Grande citation", styles: ["epure", "chaleureux"], sketch: "quote" },
    { id: "sticky", label: "Image fixe, texte qui défile", styles: ["moderne", "epure"], sketch: "sticky" },
    { id: "portrait", label: "Portrait rond et signature", styles: ["chaleureux", "epure"], sketch: "round" },
    { id: "tall", label: "Photo pleine hauteur", styles: ["moderne", "epure"], sketch: "split" },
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
    { id: "summary", label: "Note moyenne en grand, puis les avis", styles: ["epure", "moderne"], sketch: "stats" },
    { id: "masonry", label: "Colonnes en cascade", styles: ["moderne", "chaleureux"], sketch: "wall" },
    { id: "bubbles", label: "Bulles avec initiales", styles: ["chaleureux"], sketch: "plain" },
  ] },
  { type: "dates", make: () => ({ title: "Prochaines dates", limit: 4 }), layouts: [
    { id: "list", label: "Liste avec grand jour", styles: ["epure"], sketch: "list" },
    { id: "timeline", label: "Frise à faire défiler", styles: ["moderne"], sketch: "timeline" },
    { id: "tickets", label: "Tickets avec places restantes", styles: ["chaleureux", "moderne"], sketch: "tickets" },
    { id: "calendar", label: "Calendrier du mois", styles: ["epure", "moderne", "chaleureux"], sketch: "tiles" },
    { id: "cards", label: "Cartes avec photo", styles: ["chaleureux", "moderne"], sketch: "cards" },
    { id: "compact", label: "Compact, une ligne par date", styles: ["epure"], sketch: "menu" },
    { id: "featured", label: "Prochain rendez-vous en grand", styles: ["moderne", "chaleureux"], sketch: "feature" },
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
  { type: "gallery", make: () => ({ title: "En images", items: [] }), layouts: [
    { id: "mosaic", label: "Mosaïque", styles: ["moderne", "chaleureux"], sketch: "wall" },
    { id: "grid", label: "Grille régulière", styles: ["epure"], sketch: "tiles" },
    { id: "carousel", label: "Carrousel", styles: ["moderne"], sketch: "carousel" },
    { id: "beforeafter", label: "Avant / après à glisser", styles: ["moderne", "epure"], sketch: "beforeafter" },
  ] },
  { type: "map", make: () => ({ title: "Où nous trouver" }), layouts: [
    { id: "side", label: "Carte et adresse côte à côte", styles: ["epure", "moderne", "chaleureux"], sketch: "split" },
    { id: "full", label: "Grande carte, adresse posée dessus", styles: ["moderne"], sketch: "overlay" },
  ] },
  { type: "stats", make: () => ({ items: [{ value: "15", name: "ans d'expérience" }, { value: "800", name: "personnes accompagnées" }, { value: "4,9/5", name: "note moyenne" }] }), layouts: [
    { id: "row", label: "Grands chiffres qui comptent", styles: ["epure", "moderne"], sketch: "stats" },
    { id: "cards", label: "Cartes", styles: ["chaleureux", "moderne"], sketch: "plain" },
  ] },
  { type: "newsletter", make: () => ({ title: "Recevoir nos nouvelles", text: "Conseils et dates, une à deux fois par mois. Désinscription en un clic." }), layouts: [
    { id: "simple", label: "Simple et centré", styles: ["epure", "moderne"], sketch: "center" },
    { id: "gift", label: "Avec un cadeau (image)", styles: ["chaleureux", "moderne"], sketch: "split" },
  ] },
  { type: "quiz", make: () => ({ title: "Quel soin est fait pour moi ?", items: [{ name: "J'ai besoin de me détendre", text: "Un soin énergétique vous aidera à relâcher les tensions.", url: "/" }, { name: "Je veux comprendre ce que je vis", text: "Une consultation pour faire le point ensemble.", url: "/" }] }), layouts: [
    { id: "steps", label: "Une question, puis un conseil", styles: ["chaleureux", "moderne", "epure"], sketch: "quiz" },
    { id: "cards", label: "Toutes les réponses en cartes", styles: ["epure", "moderne"], sketch: "plain" },
  ] },
  { type: "team", make: () => ({ title: "Qui sommes-nous", items: [{ name: "Prénom Nom", role: "Rôle", text: "Quelques mots." }] }), layouts: [
    { id: "round", label: "Portraits ronds", styles: ["chaleureux", "epure"], sketch: "round" },
    { id: "cards", label: "Cartes, texte au survol", styles: ["moderne"], sketch: "cards" },
  ] },
  { type: "steps", make: () => ({ title: "Comment ça se passe", items: [{ name: "Premier contact", text: "On fait connaissance." }, { name: "La séance", text: "Un moment pour vous." }, { name: "Le suivi", text: "On fait le point." }] }), layouts: [
    { id: "line", label: "Étapes reliées par une ligne", styles: ["moderne", "epure"], sketch: "timeline" },
    { id: "vertical", label: "Frise verticale", styles: ["chaleureux", "epure"], sketch: "vline" },
  ] },
  { type: "pricing", make: () => ({ title: "Formules", items: [{ name: "Découverte", price: "60 €", features: "1 séance\nBilan", url: "/" }, { name: "Accompagnement", price: "160 €", features: "3 séances\nSuivi entre les séances", url: "/", featured: true }] }), layouts: [
    { id: "columns", label: "Colonnes, une mise en avant", styles: ["moderne", "epure", "chaleureux"], sketch: "pricing" },
    { id: "list", label: "Liste épurée", styles: ["epure"], sketch: "menu" },
  ] },
  { type: "posts", make: () => ({ title: "Derniers articles", limit: 3 }), layouts: [
    { id: "magazine", label: "Magazine (un grand, les autres à côté)", styles: ["moderne", "epure"], sketch: "feature" },
    { id: "cards", label: "Cartes", styles: ["epure", "chaleureux", "moderne"], sketch: "cards" },
    { id: "list", label: "Liste épurée avec vignettes", styles: ["epure"], sketch: "menu" },
    { id: "text", label: "Grille sans images, très lisible", styles: ["epure"], sketch: "plain" },
    { id: "featured", label: "Un article à la une, puis la liste", styles: ["moderne", "chaleureux"], sketch: "feature" },
    { id: "carousel", label: "Carrousel à faire glisser", styles: ["moderne"], sketch: "carousel" },
    { id: "mosaic", label: "Mosaïque", styles: ["moderne", "chaleureux"], sketch: "bento" },
  ] },
  { type: "products", make: () => ({ title: "La boutique", limit: 4 }), layouts: [
    { id: "cards", label: "Cartes avec bouton panier", styles: ["epure", "chaleureux", "moderne"], sketch: "cards" },
    { id: "carousel", label: "Carrousel", styles: ["moderne"], sketch: "carousel" },
    { id: "showcase", label: "Grande vitrine, un produit mis en avant", styles: ["moderne", "chaleureux"], sketch: "feature" },
    { id: "list", label: "Liste détaillée", styles: ["epure"], sketch: "menu" },
    { id: "books", label: "Couvertures de livres en relief", styles: ["chaleureux", "epure"], sketch: "tiles" },
    { id: "plain", label: "Sans image, prix en avant", styles: ["epure"], sketch: "plain" },
  ] },
  { type: "contact", make: () => ({ title: "Une question ?", text: "Écrivez-nous, nous répondons rapidement." }), layouts: [
    { id: "split", label: "Coordonnées et formulaire", styles: ["epure", "moderne", "chaleureux"], sketch: "split" },
    { id: "simple", label: "Formulaire centré", styles: ["epure"], sketch: "center" },
    { id: "map", label: "Formulaire et carte", styles: ["epure", "moderne"], sketch: "split" },
    { id: "hours", label: "Coordonnées, horaires et formulaire", styles: ["epure", "chaleureux"], sketch: "twocol" },
    { id: "choices", label: "Appeler, écrire ou venir", styles: ["moderne", "chaleureux"], sketch: "cards" },
    { id: "bubble", label: "Bulle de message chaleureuse", styles: ["chaleureux"], sketch: "center" },
  ] },
  { type: "float", make: () => ({ label: "Prendre rendez-vous", to: "/", space: "s" }), layouts: [
    { id: "pill", label: "Bouton arrondi en bas à droite", styles: ["epure", "moderne", "chaleureux"], sketch: "float" },
    { id: "whatsapp", label: "Bulle WhatsApp", styles: ["moderne", "chaleureux"], sketch: "float" },
  ] },
  { type: "embed", make: () => ({ title: "" }), layouts: [
    { id: "framed", label: "Dans un cadre avec titre", styles: ["epure", "moderne", "chaleureux"], sketch: "single" },
    { id: "full", label: "Pleine largeur", styles: ["moderne"], sketch: "overlay" },
  ] },
];

/**
 * The site's title font: the theme's, else the font of a main title that differs from the text (remembered, so a new
 * page without such a title still uses it).
 */
export function siteTitleFont(): string | undefined {
  if (typeof document === "undefined") return undefined;
  if (getComputedStyle(document.documentElement).getPropertyValue("--font-title").trim()) return undefined;
  const body = getComputedStyle(document.body).fontFamily;
  const h = [...document.querySelectorAll("main h1, main h2")].map((x) => getComputedStyle(x).fontFamily).find((f) => f && f !== body);
  try {
    if (h) localStorage.setItem("usin:titleFont", h);
    return h ?? localStorage.getItem("usin:titleFont") ?? undefined;
  } catch {
    return h;
  }
}

/** The style of the site, read from its title font (script → warm, serif → clean, else modern). */
function siteStyle(): Style {
  if (typeof document === "undefined") return "moderne";
  // The mood chosen in « Style du site » wins.
  const amb = document.documentElement.dataset.ambiance;
  if (amb) return amb === "elegant" || amb === "epure" ? "epure" : amb === "moderne" ? "moderne" : "chaleureux";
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
    sticky: <div className="grid h-full grid-cols-2 gap-1.5"><div className={cx(b, "h-7 opacity-60")} /><div className="space-y-1">{l("w-full")}{l("w-4/5")}{l("w-full")}{l("w-3/5")}{l("w-full")}</div></div>,
    beforeafter: <div className="relative grid h-full grid-cols-2 overflow-hidden rounded"><div className={cx(b, "opacity-30")} /><div className={cx(b, "opacity-70")} /><div className="absolute inset-y-0 left-1/2 w-0.5 bg-white" /></div>,
    stats: <div className="flex h-full items-center justify-around">{["15", "800", "4,9"].map((x) => <span key={x} className="text-sm font-black text-[var(--brand)]">{x}</span>)}</div>,
    quiz: <div className="space-y-1">{l("w-4/5")}<div className="flex gap-1">{box(b + " h-3 w-10 rounded-full opacity-60")}{box(g + " h-3 w-10 rounded-full")}</div><div className="rounded border border-[var(--brand)] p-0.5">{l("w-3/5")}</div></div>,
    round: <div className="flex h-full items-center justify-around">{[0, 1, 2].map((i) => <div key={i} className={cx(b, "size-7 rounded-full opacity-60")} />)}</div>,
    vline: <div className="relative h-full space-y-1.5 pl-3"><div className="absolute inset-y-0 left-1 w-px bg-current opacity-30" />{[0, 1, 2].map((i) => <div key={i} className="flex items-center gap-1"><div className={cx(b, "size-1.5 rounded-full")} />{l("w-3/4")}</div>)}</div>,
    pricing: <div className="grid h-full grid-cols-3 items-end gap-1">{[0, 1, 2].map((i) => <div key={i} className={cx("rounded border border-current/20", i === 1 ? "h-full bg-[var(--brand)]/40" : "h-4/5")} />)}</div>,
    original: <div className="flex h-full items-center justify-center rounded border-2 border-dashed border-[var(--brand)] text-[10px] font-semibold text-[var(--brand)]">✓</div>,
    float: <div className="relative h-full rounded border border-current/20"><div className={cx(b, "absolute bottom-1 right-1 h-3 w-10 rounded-full")} /></div>,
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
type Touch = { f: string; x?: BlockItem; kind: "text" | "button" | "image"; anchor: Element; seen: SeenStyle | null };
/** The section being drawn; edit: set in edit mode on the page itself (each text, button and photo opens its own window). */
const Here = createContext<{ b: Block; edit?: (t: Touch) => void; /** Thumbnail in the editor: shows where a photo would go. */ preview?: boolean } | null>(null);
/** Is there a place for the main photo? Yes with a photo, and for the manager (to add one); a visitor never sees an empty frame. */
function usePhoto() {
  const here = useContext(Here);
  return Boolean(here?.b.image || here?.edit || here?.preview);
}
const touchable = "cursor-pointer rounded outline-dashed outline-2 outline-offset-4 outline-[var(--brand)]/50 hover:outline-[var(--brand)] [[data-dark]_&]:outline-white/60";
function touch(edit: (t: Touch) => void, f: string, kind: Touch["kind"], x?: BlockItem) {
  return (e: { preventDefault: () => void; stopPropagation: () => void; currentTarget: Element }) => {
    e.preventDefault();
    e.stopPropagation();
    let seen: SeenStyle | null = null;
    try {
      seen = seenOf(e.currentTarget);
    } catch {
      // Shown without « currently ».
    }
    edit({ f, x, kind, anchor: e.currentTarget, seen });
  };
}
/** A text of the section, with its own style. */
function Tx({ f, quoted, children }: { f: "kicker" | "title" | "text" | "note"; /** « » around it in this layout (can be taken away). */ quoted?: boolean; children?: ReactNode }) {
  const here = useContext(Here);
  const out = <StyledText st={here?.b.st?.[f]} quoted={quoted}>{children}</StyledText>;
  return here?.edit ? <span data-usin-text={f} className={touchable + " inline-block max-w-full"} onClick={touch(here.edit, f, "text")}>{out}</span> : out;
}
/** A text of a list of the section (step, question, name…): the style is the same for the whole list. */
function Ti({ x, f, still, children }: { x?: BlockItem; f: keyof BlockItem; /** Part of a button that does something else. */ still?: boolean; children?: ReactNode }) {
  const here = useContext(Here);
  const out = <StyledText st={here?.b.st?.["items." + f]}>{children}</StyledText>;
  return here?.edit && x && !still ? <span data-usin-text={"items." + f} className={touchable + " inline-block max-w-full"} onClick={touch(here.edit, f, "text", x)}>{out}</span> : out;
}
/** The main photo of the section, with the shape chosen for it. */
function Pic({ className, sizes }: { className?: string; sizes?: string }) {
  const t = useW();
  const here = useContext(Here);
  const b = here?.b;
  const inFrame = !/absolute inset-0|md:aspect-auto/.test(className ?? "");
  const style: CSSProperties | undefined = !inFrame || !b?.shape ? undefined : b.shape === "arch" ? { borderRadius: "9999px 9999px 2rem 2rem" } : { borderRadius: imageFrameRadius(b.shape), ...(b.shape === "circle" ? { aspectRatio: "1" } : {}) };
  if (!b?.image) {
    if (!here?.edit && !here?.preview) return null;
    return (
      <div className={cx("grid place-items-center bg-[color-mix(in_srgb,var(--brand)_14%,transparent)] text-[var(--brand)]", className, here.edit && "cursor-pointer outline-dashed outline-2 -outline-offset-4 outline-[var(--brand)]/50")} style={style} onClick={here.edit ? touch(here.edit, "image", "image") : undefined} data-usin-text={here.edit ? "image" : undefined}>
        <span className="grid justify-items-center gap-2 p-3 text-center text-sm font-medium"><Ico n="photo" className="size-8" />{here.edit && t("addPhoto")}</span>
      </div>
    );
  }
  const img = <Img src={b?.image} className={cx(className, here?.edit && "cursor-pointer")} sizes={sizes} style={style} touchKey={here?.edit ? "image" : undefined} onClick={here?.edit ? touch(here.edit, "image", "image") : undefined} />;
  return img;
}
/** A button of the section: its words, its page, its shape and colors. */
function Bt({ f, className, arrow }: { f: "label" | "label2"; className: string; arrow?: boolean }) {
  const here = useContext(Here);
  const b = here?.b;
  const to = f === "label" ? b?.to : b?.to2;
  if (!here || !b?.[f] || !to) return null;
  const st = b.st?.[f];
  const cls = cleanFor(className, st ?? {}) ?? "";
  const words = <><ButtonWords st={st}>{b[f]}</ButtonWords>{arrow && <> <span aria-hidden>→</span></>}</>;
  if (here.edit) return <span role="button" tabIndex={0} data-usin-text={f} className={cx(cls, touchable.replace("rounded ", ""))} style={buttonStyle(st)} onClick={touch(here.edit, f, "button")}>{words}</span>;
  return <SmartLink to={to} className={cls} partner={b.type === "partner"} style={buttonStyle(st)}>{words}</SmartLink>;
}
function Btn({ dark, className }: { b: Block; dark: boolean; className?: string }) {
  return <Bt f="label" arrow className={cx(btnCls(dark), className)} />;
}
function Head({ b, center }: { b: Block; center?: boolean }) {
  if (!b.kicker && !b.title && !b.text) return null;
  return (
    <div className={cx("mb-8 max-w-3xl space-y-3", center && "mx-auto text-center")}>
      {b.kicker && <p className="text-sm font-semibold uppercase tracking-[0.18em] opacity-70"><Tx f="kicker">{b.kicker}</Tx></p>}
      {b.title && <h2 className="text-3xl font-semibold leading-tight sm:text-4xl" style={{ fontFamily: "var(--font-title, inherit)" }}><Tx f="title">{b.title}</Tx></h2>}
      {b.text && <div className="whitespace-pre-line text-lg leading-relaxed opacity-80"><Tx f="text"><RichText text={b.text} /></Tx></div>}
    </div>
  );
}
function Img({ src, className, alt = "", sizes, style, onClick, touchKey }: { src?: string | null; className?: string; alt?: string; sizes?: string; style?: CSSProperties; touchKey?: string; onClick?: (e: { preventDefault: () => void; stopPropagation: () => void; currentTarget: Element }) => void }) {
  if (!src) return <div className={cx("bg-[color-mix(in_srgb,var(--brand)_18%,transparent)]", className)} style={style} onClick={onClick} data-usin-text={touchKey} />;
  return <img {...imgProps(src, sizes)} style={style} onClick={onClick} data-usin-text={touchKey} alt={alt} loading="lazy" decoding="async" className={cx("object-cover", className)} />;
}
/** Small line icons (no emoji): phone, mail, pin, clock, quote. */
const ICONS = { photo: "M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.5 10.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3", phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2", mail: "M4 6h16v12H4zM4 7l8 6 8-6", pin: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5", clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2", quote: "M7 7h4v4c0 3-1.5 5-4 6M14 7h4v4c0 3-1.5 5-4 6" } as const;
function Ico({ n, className = "size-5" }: { n: keyof typeof ICONS; className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[n]} /></svg>;
}
const card = (dark: boolean) => (dark ? "bg-white/10 ring-1 ring-white/15" : "bg-white shadow-sm ring-1 ring-black/5 dark:bg-neutral-900 dark:text-neutral-100 dark:ring-white/10");
const fromPrice = (s: BookingService) => (s.prices.length ? Math.min(...s.prices.map((p) => p.amount_cents)) : null);

/** Texts of a block in the visitor's language (the main language is the block itself). */
function localized(b: Block, lang: string): Block {
  const t = lang !== languages[0] ? b.i18n?.[lang] : undefined;
  if (!t) return b;
  const pick = (k: keyof Texts) => (t[k] ? t[k] : b[k]);
  return { ...b, kicker: pick("kicker"), title: pick("title"), text: pick("text"), label: pick("label"), label2: pick("label2"), note: pick("note"), items: t.items?.length ? t.items : b.items };
}

// ------------------------------------------------------------------ section frame (background, edge, spacing)

const SEP: Record<string, string> = {
  wave: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 40' preserveAspectRatio='none'%3E%3Cpath d='M0 40V20C150 0 300 0 450 20s300 20 450 0 300-20 300 0v20z'/%3E%3C/svg%3E\") top/100% 40px no-repeat, linear-gradient(#000,#000) 0 39px/100% calc(100% - 39px) no-repeat",
  curve: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 40' preserveAspectRatio='none'%3E%3Cpath d='M0 40Q600-40 1200 40z'/%3E%3C/svg%3E\") top/100% 40px no-repeat, linear-gradient(#000,#000) 0 39px/100% calc(100% - 39px) no-repeat",
  tilt: "linear-gradient(to bottom right, transparent 49.5%, #000 50%) top/100% 40px no-repeat, linear-gradient(#000,#000) 0 39px/100% calc(100% - 39px) no-repeat",
};
const darkBg = (b: Block) => b.bg === "brand" || b.bg === "dark" || b.bg === "image" || (b.bg === "color" && isDarkColor(b.bgColor));
function Frame({ b, children, full }: { b: Block; children: ReactNode; full?: boolean }) {
  const dark = darkBg(b);
  const bgStyle: CSSProperties =
    b.bg === "soft" ? { background: "color-mix(in srgb, var(--brand) 7%, transparent)" }
    : b.bg === "gradient" ? { background: "linear-gradient(135deg, color-mix(in srgb, var(--brand) 14%, transparent), color-mix(in srgb, var(--brand-accent, var(--brand)) 18%, transparent))" }
    : b.bg === "brand" ? { background: "var(--brand)" }
    : b.bg === "accent" ? { background: "var(--brand-accent, var(--brand))" }
    : b.bg === "dark" ? { background: "#141414" }
    : b.bg === "dots" ? { backgroundImage: "radial-gradient(color-mix(in srgb, var(--brand) 22%, transparent) 1.2px, transparent 1.2px)", backgroundSize: "18px 18px" }
    : b.bg === "grain" ? { background: "color-mix(in srgb, var(--brand) 6%, transparent)", backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='.08'/%3E%3C/svg%3E\")" }
    : b.bg === "image" ? { background: "#111" }
    : b.bg === "color" ? { background: b.bgColor } : {};
  // The whole section: font and color of its texts, corners of its frames.
  const all = b.st?.all ? buttonStyle({ font: b.st.all.font, color: b.st.all.color }) : undefined;
  const own = { ...all, ...(all?.fontFamily ? { "--font-title": all.fontFamily } : {}), ...cornersVars(b.corners) } as CSSProperties;
  const mask = b.sep && b.bg ? SEP[b.sep] : undefined;
  const pad = b.space === "s" ? "py-8 sm:py-10" : b.space === "l" ? "py-20 sm:py-32" : "py-14 sm:py-20";
  return (
    <section
      data-dark={dark || undefined}
      className={cx("relative isolate overflow-hidden", pad, mask && "pt-20 sm:pt-24", dark ? "text-white" : b.bg === "accent" || b.bg === "color" ? "text-neutral-900" : "text-neutral-900 dark:text-neutral-100")}
      style={{ ...bgStyle, ...own, ...(mask ? { WebkitMask: mask, mask } : {}) }}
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
  const photo = usePhoto();
  const words = (
    <div className={cx("space-y-4", b.align === "center" && "text-center")}>
      {b.kicker && <p className="text-sm font-semibold uppercase tracking-[0.18em] opacity-70"><Tx f="kicker">{b.kicker}</Tx></p>}
      {b.title && <h2 className="text-3xl font-semibold leading-tight sm:text-4xl" style={{ fontFamily: "var(--font-title, inherit)" }}><Tx f="title">{b.title}</Tx></h2>}
      {b.text && <div className="whitespace-pre-line text-lg leading-relaxed opacity-85"><Tx f="text"><RichText text={b.text} /></Tx></div>}
      <Btn b={b} dark={dark} className="mt-2" />
    </div>
  );
  if (!photo && ["split", "sticky", "organic", "portrait", "tall", "overlay"].includes(b.layout)) return <div className="mx-auto max-w-3xl">{words}</div>;
  switch (b.layout) {
    case "portrait":
      return (
        <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-14">
          <div className="relative mx-auto w-full max-w-xs">
            <div className="absolute -inset-5 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--brand)_28%,transparent),transparent_70%)] blur-xl" aria-hidden="true" />
            <Pic className="relative aspect-square w-full rounded-full ring-8 ring-white/70 [[data-dark]_&]:ring-white/15" sizes="320px" />
          </div>
          <div className="space-y-5">
            {b.kicker && <p className="text-sm font-semibold uppercase tracking-[0.18em] opacity-70"><Tx f="kicker">{b.kicker}</Tx></p>}
            {b.title && <h2 className="text-3xl font-semibold leading-tight sm:text-5xl" style={{ fontFamily: "var(--font-title, inherit)" }}><Tx f="title">{b.title}</Tx></h2>}
            {b.text && <div className="whitespace-pre-line text-lg leading-relaxed opacity-85"><Tx f="text"><RichText text={b.text} /></Tx></div>}
            {b.note && <p className="pt-2 text-4xl text-[var(--brand)] [[data-dark]_&]:text-white" style={{ fontFamily: "var(--font-title, cursive)" }}><Tx f="note">{b.note}</Tx></p>}
            <Btn b={b} dark={dark} className="mt-2" />
          </div>
        </div>
      );
    case "tall":
      return (
        <div className="grid overflow-hidden rounded-[var(--radius-frame,2rem)] md:min-h-[38rem] md:grid-cols-2">
          <Pic className="aspect-[4/5] h-full w-full md:aspect-auto" sizes="(min-width: 768px) 50vw, 100vw" />
          <div className={cx("flex flex-col justify-center p-6 sm:p-12", card(dark))}>{words}</div>
        </div>
      );
    case "center":
      return (
        <div className="mx-auto max-w-3xl space-y-10 text-center">
          <div className="space-y-5">
            {b.kicker && <p className="text-sm font-semibold uppercase tracking-[0.18em] opacity-70"><Tx f="kicker">{b.kicker}</Tx></p>}
            {b.title && <h2 className="text-4xl font-light leading-tight tracking-tight sm:text-6xl" style={{ fontFamily: "var(--font-title, inherit)" }}><Tx f="title">{b.title}</Tx></h2>}
            {b.text && <div className="whitespace-pre-line text-lg leading-relaxed opacity-80"><Tx f="text"><RichText text={b.text} /></Tx></div>}
            <Btn b={b} dark={dark} />
          </div>
          {b.image && <Pic className="aspect-[16/9] w-full rounded-3xl" sizes="(min-width: 1024px) 768px, 100vw" />}
        </div>
      );
    case "overlay":
      return (
        <div className="relative min-h-[28rem] overflow-hidden rounded-[var(--radius-frame,2rem)] sm:min-h-[34rem]">
          <Pic className="absolute inset-0 h-full w-full" sizes="100vw" />
          <div className="absolute inset-x-3 bottom-3 max-w-xl rounded-3xl bg-white/75 p-6 text-neutral-900 shadow-xl backdrop-blur-md sm:inset-x-auto sm:bottom-8 sm:left-8 sm:p-8 dark:bg-neutral-900/75 dark:text-neutral-100">{words}</div>
        </div>
      );
    case "editorial":
      return (
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            {b.kicker && <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] opacity-70"><Tx f="kicker">{b.kicker}</Tx></p>}
            {b.title && <h2 className="text-4xl font-semibold leading-[1.05] sm:text-5xl" style={{ fontFamily: "var(--font-title, inherit)" }}><Tx f="title">{b.title}</Tx></h2>}
            {b.image && <Pic className="mt-6 aspect-[4/5] w-full rounded-2xl" sizes="(min-width: 768px) 40vw, 100vw" />}
          </div>
          <div className="space-y-6 md:col-span-7 md:pt-12">
            {b.text && <div className="whitespace-pre-line text-lg leading-relaxed opacity-85 first-letter:float-left first-letter:mr-2 first-letter:text-6xl first-letter:font-semibold first-letter:leading-none first-letter:text-[var(--brand)] md:columns-2 md:gap-8"><Tx f="text"><RichText text={b.text} /></Tx></div>}
            <Btn b={b} dark={dark} />
          </div>
        </div>
      );
    case "organic":
      return (
        <div className={cx("grid items-center gap-10 md:grid-cols-2", b.flip && "md:[&>*:first-child]:order-2")}>
          <Pic className="mx-auto aspect-[4/5] w-full max-w-md rounded-t-full rounded-b-[2rem] shadow-xl" sizes="(min-width: 768px) 45vw, 100vw" />
          <div className="space-y-5">
            {b.title && <p className="text-4xl leading-snug text-[var(--brand)] sm:text-5xl" style={{ fontFamily: "var(--font-title, inherit)" }}><Tx f="title" quoted>{b.title}</Tx></p>}
            {b.text && <div className="whitespace-pre-line text-lg leading-relaxed opacity-85"><Tx f="text"><RichText text={b.text} /></Tx></div>}
            <Btn b={b} dark={dark} />
          </div>
        </div>
      );
    case "sticky":
      return (
        <div className={cx("grid gap-8 md:grid-cols-2 md:gap-14", b.flip && "md:[&>*:first-child]:order-2")}>
          <div className="md:sticky md:top-28 md:self-start"><Pic className="aspect-[4/5] w-full rounded-3xl shadow-lg" sizes="(min-width: 768px) 45vw, 100vw" /></div>
          <div className="space-y-5 md:py-16">{words}</div>
        </div>
      );
    case "quote":
      return (
        <figure className="mx-auto max-w-4xl text-center">
          <span aria-hidden className="block text-7xl leading-none text-[var(--brand)] opacity-60">“</span>
          <blockquote className="text-3xl leading-snug sm:text-5xl" style={{ fontFamily: "var(--font-title, inherit)" }}><Tx f="title">{b.title}</Tx></blockquote>
          {b.text && <figcaption className="mt-6 text-lg opacity-70">— <Tx f="text">{b.text}</Tx></figcaption>}
          <Btn b={b} dark={dark} className="mt-8" />
        </figure>
      );
    default:
      return (
        <div className={cx("grid items-center gap-8 md:grid-cols-2 md:gap-14", b.flip && "md:[&>*:first-child]:order-2")}>
          <Pic className="aspect-[4/3] w-full rounded-3xl shadow-lg" sizes="(min-width: 768px) 45vw, 100vw" />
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
  const all = (useCategories().data ?? []).filter((c) => c.is_published);
  // Only the categories chosen by the manager (in their order), or all of them.
  const cats = b.ids?.length ? (b.ids.map((k) => all.find((c) => c.key === k)).filter(Boolean) as typeof all) : all;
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
      <div className={cx("grid gap-3", cats.length === 1 ? "" : cats.length === 2 ? "grid-cols-2" : "grid-cols-2 md:grid-cols-4")}>
        {cats.map((c, i) => (
          <SmartLink key={c.id} to={categoryUrl(c)} className={cx("group relative overflow-hidden rounded-3xl", cats.length === 1 ? "aspect-[4/3] sm:aspect-[21/9]" : cats.length % 2 === 1 && i === 0 ? cx("col-span-2 aspect-[16/9]", cats.length === 3 ? "md:aspect-auto" : "md:col-span-1 md:aspect-[3/4]") : cats.length === 2 ? "aspect-[3/4] md:aspect-[4/3]" : "aspect-[3/4]")}>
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
  const t = useW();
  const { supabase } = useContent();
  const { data } = useData<Rev[]>("blocks:reviews", async () => {
    if (!supabase) return { data: [], error: null };
    const res = await supabase.from("usin_reviews").select("id, rating, comment, name").order("created_at", { ascending: false }).limit(30);
    if (res.data?.length) return { data: res.data, error: null };
    // Apps that keep their own testimonials table (approved ones only): the same brick shows them.
    const own = await supabase.from("testimonials").select("id, content, author_name").eq("status", "approved").order("created_at", { ascending: false }).limit(30);
    return { data: (own.data ?? []).map((r: any) => ({ id: r.id, rating: 5, comment: r.content, name: r.author_name })), error: null };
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
  const initial = (r: Rev) => (r.name ?? "?").trim().charAt(0).toUpperCase() || "?";
  if (b.layout === "summary") {
    const rated = list.filter((r) => r.rating);
    const avg = rated.length ? rated.reduce((a, r) => a + (r.rating ?? 0), 0) / rated.length : 0;
    return (
      <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
        <div className={cx("space-y-2 rounded-3xl p-6 text-center lg:sticky lg:top-24", card(dark))}>
          {b.title && <p className="font-semibold"><Tx f="title">{b.title}</Tx></p>}
          {avg > 0 && <p className="text-6xl font-bold tabular-nums" style={{ fontFamily: "var(--font-title, inherit)" }}>{avg.toFixed(1).replace(".", ",")}</p>}
          {avg > 0 && <p className="text-xl text-amber-500" aria-label={`${avg.toFixed(1)}/5`}>{"★".repeat(Math.round(avg))}<span className="opacity-30">{"★".repeat(5 - Math.round(avg))}</span></p>}
          <p className="text-sm opacity-70">{t("reviewsN", String(list.length))}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {list.map((r) => <figure key={r.id} className={cx("space-y-2 rounded-3xl p-5", card(dark))}>{stars(r)}<blockquote className="leading-relaxed">« {r.comment} »</blockquote><figcaption className="text-sm font-medium opacity-75">{r.name}</figcaption></figure>)}
        </div>
      </div>
    );
  }
  if (b.layout === "masonry")
    return (
      <div>
        {head}
        <div className="gap-4 sm:columns-2 lg:columns-3">
          {list.map((r) => (
            <figure key={r.id} className={cx("mb-4 break-inside-avoid space-y-3 rounded-3xl p-6", card(dark))}>
              <Ico n="quote" className="size-6 text-[var(--brand)] [[data-dark]_&]:text-white" />
              <blockquote className="leading-relaxed">{r.comment}</blockquote>
              <figcaption className="flex items-center justify-between gap-2 text-sm"><span className="font-medium">{r.name}</span>{stars(r)}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    );
  if (b.layout === "bubbles")
    return (
      <div className="mx-auto max-w-4xl">
        {head}
        <div className="grid gap-6 md:grid-cols-2">
          {list.map((r, k) => (
            <figure key={r.id} className={cx("flex items-end gap-3", k % 2 && "md:translate-y-8")}>
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--brand)] text-lg font-semibold text-white [[data-dark]_&]:bg-white [[data-dark]_&]:text-neutral-900" aria-hidden="true">{initial(r)}</span>
              <div className={cx("relative min-w-0 flex-1 space-y-2 rounded-3xl rounded-bl-md p-5", card(dark))}>
                <blockquote className="leading-relaxed">{r.comment}</blockquote>
                <figcaption className="flex items-center justify-between gap-2 text-sm"><span className="font-medium opacity-80">{r.name}</span>{stars(r)}</figcaption>
              </div>
            </figure>
          ))}
        </div>
      </div>
    );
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

/** The dates as a month calendar: arrows between months, a dot on each day with dates, the chosen day's dates below. */
function MonthCalendar({ rows, dark, lang, url, when, places }: { rows: { s: OpenSlot; sv: BookingService }[]; dark: boolean; lang: string; url: (sv: BookingService) => string; when: (d: string) => string; places: (s: OpenSlot) => string }) {
  const key = (d: Date) => d.toLocaleDateString("en-CA");
  const first = new Date(rows[0].s.starts_at);
  const [month, setMonth] = useState(() => new Date(first.getFullYear(), first.getMonth(), 1));
  const [picked, setPicked] = useState(key(first));
  const byDay = new Map<string, typeof rows>();
  for (const r of rows) { const k = key(new Date(r.s.starts_at)); byDay.set(k, [...(byDay.get(k) ?? []), r]); }
  const lead = (month.getDay() + 6) % 7;
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  const names = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(lang, { weekday: "short" }).replace(".", ""));
  const go = (n: number) => {
    const m = new Date(month.getFullYear(), month.getMonth() + n, 1);
    setMonth(m);
    const next = rows.find((r) => { const d = new Date(r.s.starts_at); return d.getFullYear() === m.getFullYear() && d.getMonth() === m.getMonth(); });
    if (next) setPicked(key(new Date(next.s.starts_at)));
  };
  const today = key(new Date());
  const list = byDay.get(picked) ?? [];
  const nav = "grid size-11 place-items-center rounded-full transition hover:bg-current/10 disabled:opacity-30";
  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-start">
      <div className={cx("rounded-3xl p-3 sm:p-5", card(dark))}>
        <div className="mb-3 flex items-center justify-between">
          <button type="button" className={nav} aria-label="Mois précédent" disabled={month <= new Date(new Date().getFullYear(), new Date().getMonth(), 1)} onClick={() => go(-1)}><svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg></button>
          <p className="text-lg font-semibold first-letter:uppercase">{month.toLocaleDateString(lang, { month: "long", year: "numeric" })}</p>
          <button type="button" className={nav} aria-label="Mois suivant" onClick={() => go(1)}><svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {names.map((n) => <span key={n} className="py-1 text-xs font-medium uppercase opacity-60">{n}</span>)}
          {cells.map((d, i) => {
            if (!d) return <span key={i} />;
            const k = key(d), has = byDay.has(k), on = k === picked;
            return (
              <button key={i} type="button" disabled={!has} onClick={() => setPicked(k)} aria-pressed={on}
                className={cx("relative grid aspect-square place-items-center rounded-2xl text-sm transition sm:text-base", has ? "font-semibold hover:bg-[var(--brand)]/10" : "opacity-40", on && "bg-[var(--brand)] text-white hover:bg-[var(--brand)] [[data-dark]_&]:bg-white [[data-dark]_&]:text-neutral-900", k === today && !on && "ring-1 ring-current/30")}>
                {d.getDate()}
                {has && !on && <span className="absolute bottom-1.5 size-1.5 rounded-full bg-[var(--brand)] [[data-dark]_&]:bg-white" />}
              </button>
            );
          })}
        </div>
      </div>
      <div className="space-y-3" aria-live="polite">
        {list.length ? list.map(({ s, sv }) => (
          <SmartLink key={s.id} to={url(sv)} className={cx("block space-y-1 rounded-3xl p-5 transition hover:-translate-y-0.5", card(dark))}>
            <p className="text-sm font-semibold uppercase tracking-wide opacity-70">{when(s.starts_at)}</p>
            <p className="text-lg font-semibold">{sv.title}</p>
            {s.location && <p className="text-sm opacity-70">{s.location}</p>}
            {places(s) && <p className="text-sm font-medium text-[var(--brand)] [[data-dark]_&]:text-white">{places(s)}</p>}
          </SmartLink>
        )) : <p className="rounded-3xl p-5 text-center opacity-70">—</p>}
      </div>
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
    .filter((r) => r.sv && r.sv.kind === "session" && (!b.category || b.category.split(",").includes(r.sv.category ?? "")) && (!b.ids?.length || b.ids.includes(r.sv.id)))
    .slice(0, b.layout === "calendar" ? 300 : b.layout === "compact" ? Math.max(b.limit || 4, 12) : b.limit || 4) as { s: OpenSlot; sv: BookingService }[];
  if (!rows.length) return null;
  const day = (d: string) => new Date(d).toLocaleDateString(lang, { day: "numeric" });
  const month = (d: string) => new Date(d).toLocaleDateString(lang, { month: "short" });
  const when = (d: string) => new Date(d).toLocaleDateString(lang, { weekday: "long" }) + " · " + new Date(d).toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" });
  const places = (s: OpenSlot) => [(s.sessions?.length ?? 0) > 1 ? `${s.sessions!.length} ${lang === "nl" ? "data" : "dates"}` : "", s.places_left <= 0 ? t("full") : s.capacity > 1 ? `${s.places_left} ${t("places")}` : ""].filter(Boolean).join(" · ");
  const head = <Head b={b} center={b.layout !== "list"} />;
  if (b.layout === "calendar") return <div>{head}<MonthCalendar rows={rows} dark={dark} lang={lang} url={(sv) => serviceUrl(sv, cats)} when={when} places={places} /></div>;
  if (b.layout === "cards")
    return (
      <div>
        {head}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map(({ s, sv }) => (
            <SmartLink key={s.id} to={serviceUrl(sv, cats)} className={cx("group flex flex-col overflow-hidden rounded-3xl transition hover:-translate-y-0.5", card(dark))}>
              <div className="relative">
                <Img src={sv.image_url} className="aspect-[4/3] w-full" sizes="(min-width: 1024px) 33vw, 100vw" />
                <span className="absolute left-3 top-3 grid min-w-14 place-items-center rounded-2xl bg-white/95 px-2 py-1.5 text-center text-neutral-900 shadow"><span className="text-xl font-bold leading-none">{day(s.starts_at)}</span><span className="text-[11px] uppercase">{month(s.starts_at)}</span></span>
              </div>
              <div className="flex flex-1 flex-col gap-1 p-5">
                <p className="text-lg font-semibold">{sv.title}</p>
                <p className="text-sm opacity-70">{when(s.starts_at)}{s.location ? ` · ${s.location}` : ""}</p>
                {places(s) && <p className="mt-auto pt-2 text-sm font-medium text-[var(--brand)] [[data-dark]_&]:text-white">{places(s)}</p>}
              </div>
            </SmartLink>
          ))}
        </div>
      </div>
    );
  if (b.layout === "compact")
    return (
      <div className="mx-auto max-w-3xl">
        <Head b={b} />
        <ul className="divide-y divide-current/10 border-y border-current/10">
          {rows.map(({ s, sv }) => (
            <li key={s.id}>
              <SmartLink to={serviceUrl(sv, cats)} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3 transition hover:opacity-80">
                <span className="w-24 shrink-0 text-sm font-semibold tabular-nums">{day(s.starts_at)} {month(s.starts_at)}</span>
                <span className="min-w-0 flex-1 font-medium">{sv.title}</span>
                <span className="text-sm opacity-70">{new Date(s.starts_at).toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" })}{places(s) ? " · " + places(s) : ""}</span>
              </SmartLink>
            </li>
          ))}
        </ul>
      </div>
    );
  if (b.layout === "featured") {
    const [first, ...rest] = rows;
    return (
      <div>
        {head}
        <div className="grid gap-6 lg:grid-cols-5">
          <SmartLink to={serviceUrl(first.sv, cats)} className={cx("group relative overflow-hidden rounded-[var(--radius-frame,2rem)] lg:col-span-3", card(dark))}>
            <Img src={first.sv.image_url} className="aspect-[16/10] w-full transition duration-700 group-hover:scale-105" sizes="(min-width: 1024px) 60vw, 100vw" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 space-y-1 p-6 text-white sm:p-8">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] opacity-90">{day(first.s.starts_at)} {month(first.s.starts_at)} · {when(first.s.starts_at)}</p>
              <p className="text-2xl font-semibold sm:text-3xl" style={{ fontFamily: "var(--font-title, inherit)" }}>{first.sv.title}</p>
              {places(first.s) && <p className="inline-block rounded-full bg-white/20 px-3 py-0.5 text-sm backdrop-blur">{places(first.s)}</p>}
            </div>
          </SmartLink>
          {rest.length > 0 && (
            <ul className="space-y-3 lg:col-span-2">
              {rest.map(({ s, sv }) => (
                <li key={s.id}>
                  <SmartLink to={serviceUrl(sv, cats)} className={cx("flex items-center gap-4 rounded-2xl p-3 transition hover:-translate-y-0.5", card(dark))}>
                    <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-[var(--brand)]/10 text-center leading-none text-[var(--brand)] [[data-dark]_&]:bg-white/15 [[data-dark]_&]:text-white"><span><span className="block text-lg font-bold">{day(s.starts_at)}</span><span className="text-[11px] uppercase">{month(s.starts_at)}</span></span></span>
                    <span className="min-w-0"><span className="block truncate font-semibold">{sv.title}</span><span className="block truncate text-sm opacity-70">{when(s.starts_at)}</span></span>
                  </SmartLink>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }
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
  const photo = usePhoto();
  const words = (
    <div className="space-y-4">
      {b.kicker && <p className="text-sm font-semibold uppercase tracking-[0.18em] opacity-75"><Tx f="kicker">{b.kicker}</Tx></p>}
      {b.title && <h2 className="text-3xl font-semibold leading-tight sm:text-5xl" style={{ fontFamily: "var(--font-title, inherit)" }}><Tx f="title">{b.title}</Tx></h2>}
      {b.text && <div className="whitespace-pre-line text-lg opacity-85"><Tx f="text"><RichText text={b.text} /></Tx></div>}
      {b.until && <Countdown until={b.until} />}
      <Btn b={b} dark={dark} className="mt-2" />
    </div>
  );
  if (b.layout === "strip")
    return (
      <div className={cx("flex flex-col items-start justify-between gap-4 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8", dark ? "bg-white/10" : "bg-[var(--brand)]/10")}>
        <div><p className="text-xl font-semibold"><Tx f="title">{b.title}</Tx></p>{b.text && <p className="opacity-75"><Tx f="text">{b.text}</Tx></p>}</div>
        <div className="flex flex-wrap items-center gap-4">{b.until && <Countdown until={b.until} />}<Btn b={b} dark={dark} /></div>
      </div>
    );
  if (b.layout === "split" && !photo) return <div className="mx-auto max-w-3xl">{words}</div>;
  if (b.layout === "split")
    return (
      <div className={cx("grid items-center gap-8 md:grid-cols-2", b.flip && "md:[&>*:first-child]:order-2")}>
        <Pic className="aspect-[4/3] w-full rounded-3xl shadow-lg" sizes="(min-width: 768px) 45vw, 100vw" />{words}
      </div>
    );
  if (b.layout === "season")
    return (
      <div className="relative overflow-hidden rounded-[var(--radius-frame,2rem)] bg-[var(--brand)] px-6 py-14 text-center text-white sm:px-12 sm:py-20">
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
          {b.image && <Pic className="absolute bottom-6 right-6 size-16 rounded-full ring-2 ring-white/60" />}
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
        {b.kicker && <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] opacity-70"><Tx f="kicker">{b.kicker}</Tx></p>}
        <p className="text-[clamp(2.6rem,9vw,7.5rem)] font-semibold leading-[0.95] tracking-tight" style={{ fontFamily: "var(--font-title, inherit)" }}>
          <Tx f="title">{b.title}</Tx> <span aria-hidden className="inline-block text-[var(--brand)] transition-transform group-hover:translate-x-3 [[data-dark]_&]:text-white">→</span>
        </p>
        {b.text && <p className="mt-4 max-w-2xl text-lg opacity-75"><Tx f="text">{b.text}</Tx></p>}
      </SmartLink>
    );
  if (b.layout === "split")
    return (
      <div className={cx("flex flex-col items-start justify-between gap-6 rounded-[var(--radius-frame,2rem)] p-8 sm:flex-row sm:items-center sm:p-10", b.bg ? "" : "bg-[var(--brand)] text-white")}>
        <div className="space-y-2"><p className="text-2xl font-semibold sm:text-3xl" style={{ fontFamily: "var(--font-title, inherit)" }}><Tx f="title">{b.title}</Tx></p>{b.text && <p className="opacity-85"><Tx f="text">{b.text}</Tx></p>}</div>
        <Btn b={b} dark={dark || !b.bg} />
      </div>
    );
  return (
    <div className="mx-auto max-w-3xl space-y-6 text-center">
      {b.kicker && <p className="text-sm font-semibold uppercase tracking-[0.18em] opacity-70"><Tx f="kicker">{b.kicker}</Tx></p>}
      <p className="text-4xl font-semibold leading-tight sm:text-5xl" style={{ fontFamily: "var(--font-title, inherit)" }}><Tx f="title">{b.title}</Tx></p>
      {b.text && <p className="text-lg opacity-80"><Tx f="text">{b.text}</Tx></p>}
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
            {items.map((x, i) => <button key={i} type="button" onClick={() => setOpen(i)} className={cx("block w-full rounded-2xl px-4 py-3 text-left font-medium transition", i === open ? (dark ? "bg-white text-neutral-900" : "bg-[var(--brand)] text-white") : "hover:bg-black/5 dark:hover:bg-white/10")}><Ti x={x} f="q" still>{x.q}</Ti></button>)}
          </div>
          <div className={cx("rounded-3xl p-6 md:col-span-3 md:p-8", card(dark))}>
            <p className="mb-3 text-xl font-semibold"><Ti x={items[open]} f="q">{items[open]?.q}</Ti></p>
            <div className="whitespace-pre-line leading-relaxed opacity-85"><Ti x={items[open]} f="a"><RichText text={items[open]?.a} /></Ti></div>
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
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold"><Ti x={x} f="q">{x.q}</Ti><span aria-hidden className="text-xl transition group-open:rotate-45">+</span></summary>
            <div className="mt-3 whitespace-pre-line leading-relaxed opacity-85"><Ti x={x} f="a"><RichText text={x.a} /></Ti></div>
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
  const logo = (x: BlockItem, c = "h-12") => (x.logo ? <img src={x.logo} alt={x.name ?? ""} loading="lazy" className={cx("w-auto object-contain", c)} /> : <span className="text-lg font-semibold"><Ti x={x} f="name">{x.name}</Ti></span>);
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
          {items.map((x, i) => <div key={i} className={cx("flex flex-col gap-3 rounded-3xl p-6", card(dark))}>{logo(x)}{x.logo && x.name && <p className="font-semibold"><Ti x={x} f="name">{x.name}</Ti></p>}{x.text && <p className="text-sm opacity-75"><Ti x={x} f="text">{x.text}</Ti></p>}<div className="mt-auto">{go(x)}</div></div>)}
        </div>
      </div>
    );
  const x = items[0];
  // More than one partner never disappears: these two layouts show them one under the other.
  if (items.length > 1) return <div className="space-y-10">{items.map((y, i) => <PartnerOne key={i} x={y} b={i ? { ...b, title: "", image: undefined } : b} first={!i} dark={dark} logo={logo} go={go} />)}</div>;
  return <PartnerOne x={x} b={b} first dark={dark} logo={logo} go={go} />;
}
function PartnerOne({ x, b, first, dark, logo, go }: { x: BlockItem; b: Block; first: boolean; dark: boolean; logo: (x: BlockItem, c?: string) => ReactNode; go: (x: BlockItem) => ReactNode }) {
  const photo = usePhoto() && first;
  if (b.layout === "band")
    return (
      <div className={cx("flex flex-col items-start gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:p-8", card(dark))}>
        {logo(x, "h-14")}
        <div className="min-w-0 flex-1">{b.title && <p className="text-sm font-semibold uppercase tracking-widest opacity-60"><Tx f="title">{b.title}</Tx></p>}{x.logo && <p className="text-lg font-semibold"><Ti x={x} f="name">{x.name}</Ti></p>}{x.text && <p className="opacity-80"><Ti x={x} f="text">{x.text}</Ti></p>}</div>
        {go(x)}
      </div>
    );
  return (
    <div className={cx("grid items-center gap-8", photo ? "md:grid-cols-2" : "mx-auto max-w-3xl", b.flip && photo && "md:[&>*:first-child]:order-2")}>
      {photo && <Pic className="aspect-[4/3] w-full rounded-3xl shadow-lg" sizes="(min-width: 768px) 45vw, 100vw" />}
      <div className="space-y-4">
        {b.title && <p className="text-sm font-semibold uppercase tracking-widest opacity-60"><Tx f="title">{b.title}</Tx></p>}
        {logo(x, "h-14")}
        {x.logo && x.name && <p className="text-2xl font-semibold"><Ti x={x} f="name">{x.name}</Ti></p>}
        {x.text && <div className="whitespace-pre-line text-lg opacity-85"><Ti x={x} f="text"><RichText text={x.text} /></Ti></div>}
        {go(x)}
      </div>
    </div>
  );
}



function HeroBlock({ b, dark }: { b: Block; dark: boolean }) {
  const photo = usePhoto();
  const btns = (light = dark) => (
    <div className={cx("flex flex-wrap gap-3", b.align === "center" && "justify-center")}>
      <Bt f="label" arrow className={btnCls(light)} />
      <Bt f="label2" className={cx("inline-flex min-h-11 items-center rounded-full border px-6 font-medium transition hover:-translate-y-0.5", light ? "border-white/60 text-white" : "border-current/20")} />
    </div>
  );
  const words = (big = "text-4xl sm:text-6xl", light = dark) => (
    <div className={cx("space-y-5", b.align === "center" && "text-center")}>
      {b.kicker && <p className="inline-block rounded-full bg-[var(--brand)]/10 px-4 py-1.5 text-sm font-medium text-[var(--brand)] [[data-dark]_&]:bg-white/15 [[data-dark]_&]:text-white"><Tx f="kicker">{b.kicker}</Tx></p>}
      <h1 className={cx(big, "font-semibold leading-[1.05]")} style={{ fontFamily: "var(--font-title, inherit)" }}><Tx f="title">{b.title}</Tx></h1>
      {b.text && <div className="max-w-2xl whitespace-pre-line text-lg leading-relaxed opacity-85 sm:text-xl [.text-center_&]:mx-auto"><Tx f="text"><RichText text={b.text} /></Tx></div>}
      {btns(light)}
    </div>
  );
  if (!photo && b.layout !== "minimal") return <div className="mx-auto max-w-4xl py-6">{words()}</div>;
  if (b.layout === "full")
    return (
      <div className="relative -my-14 flex min-h-[80vh] items-end overflow-hidden rounded-[var(--radius-frame,2rem)] sm:-my-20">
        <Pic className="absolute inset-0 h-full w-full" sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/10" />
        <div className="relative w-full p-6 text-white sm:p-12" data-dark>{words("text-4xl sm:text-7xl", true)}</div>
      </div>
    );
  if (b.layout === "minimal") return <div className="mx-auto max-w-4xl py-10 text-center sm:py-16">{words("text-5xl sm:text-8xl tracking-tight")}</div>;
  if (b.layout === "round" || b.layout === "arch")
    return (
      <div className={cx("grid items-center gap-10 lg:grid-cols-[1.15fr_1fr]", b.flip && "lg:[&>*:first-child]:order-2")}>
        {words("text-5xl sm:text-6xl lg:text-7xl")}
        <div className="relative mx-auto w-full max-w-md">
          <div aria-hidden className="absolute -inset-6 rounded-full bg-gradient-to-tr from-[var(--brand)]/30 via-white/40 to-[var(--brand-accent,var(--brand))]/60 blur-2xl dark:opacity-40" />
          <Pic className={cx("relative aspect-square w-full shadow-2xl", b.layout === "round" ? "rounded-full ring-8 ring-white/70" : "aspect-[4/5] rounded-t-full rounded-b-[2rem]")} sizes="(min-width: 1024px) 40vw, 90vw" />
        </div>
      </div>
    );
  return (
    <div className={cx("grid items-center gap-10 lg:grid-cols-2", b.flip && "lg:[&>*:first-child]:order-2")}>
      {words("text-4xl sm:text-6xl")}
      <Pic className="aspect-[4/3] w-full rounded-[var(--radius-frame,2rem)] shadow-xl" sizes="(min-width: 1024px) 50vw, 100vw" />
    </div>
  );
}

// ------------------------------------------------------------------ more bricks

function GalleryBlock({ b }: { b: Block; dark: boolean }) {
  const t = useW();
  const pics = (b.items ?? []).filter((x) => x.logo);
  const [pos, setPos] = useState(50);
  if (!pics.length) return null;
  const head = <Head b={b} center={b.align === "center"} />;
  if (b.layout === "beforeafter" && pics.length >= 2)
    return (
      <div className="mx-auto max-w-4xl">
        {head}
        <div className="relative aspect-[4/3] select-none overflow-hidden rounded-3xl shadow-lg">
          <Img src={pics[1].logo} className="absolute inset-0 h-full w-full" sizes="(min-width: 1024px) 896px, 100vw" />
          <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}><Img src={pics[0].logo} className="h-full w-full" sizes="(min-width: 1024px) 896px, 100vw" /></div>
          <div className="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-white shadow" style={{ left: pos + "%" }}><span className="absolute left-1/2 top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-neutral-900 shadow-lg">⇆</span></div>
          <span className="absolute left-3 top-3 rounded-full bg-black/50 px-3 py-1 text-xs text-white">{pics[0].caption || t("before")}</span>
          <span className="absolute right-3 top-3 rounded-full bg-black/50 px-3 py-1 text-xs text-white">{pics[1].caption || t("after")}</span>
          <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} aria-label={`${t("before")} / ${t("after")}`} className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
        </div>
      </div>
    );
  if (b.layout === "carousel")
    return (
      <div>
        {head}
        <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6">
          {pics.map((x, i) => <figure key={i} className="w-[80%] shrink-0 snap-center sm:w-[28rem]"><Img src={x.logo} className="aspect-[4/3] w-full rounded-3xl" sizes="28rem" />{x.caption && <figcaption className="mt-2 text-sm opacity-75"><Ti x={x} f="caption">{x.caption}</Ti></figcaption>}</figure>)}
        </div>
      </div>
    );
  if (b.layout === "grid")
    return (
      <div>
        {head}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">{pics.map((x, i) => <figure key={i}><Img src={x.logo} className="aspect-square w-full rounded-2xl" sizes="(min-width: 768px) 33vw, 50vw" />{x.caption && <figcaption className="mt-1.5 text-sm opacity-75"><Ti x={x} f="caption">{x.caption}</Ti></figcaption>}</figure>)}</div>
      </div>
    );
  return (
    <div>
      {head}
      <div className="columns-2 gap-3 md:columns-3">{pics.map((x, i) => <figure key={i} className="mb-3 break-inside-avoid"><img {...imgProps(x.logo!, "(min-width: 768px) 33vw, 50vw")} alt={x.caption ?? ""} loading="lazy" className="w-full rounded-2xl" />{x.caption && <figcaption className="mt-1.5 text-sm opacity-75"><Ti x={x} f="caption">{x.caption}</Ti></figcaption>}</figure>)}</div>
    </div>
  );
}

const notifyBase = () => (env.paymentsUrl ? env.paymentsUrl.replace("/api/pay/", "/api/app-notify/") : "");
function MapBlock({ b, dark }: { b: Block; dark: boolean }) {
  const t = useW();
  const address = (b.url ?? "").trim();
  const { data } = useData<{ lat: number; lon: number } | null>(address && notifyBase() ? "blocks:geo:" + address : null, async () => {
    const res = await fetch(notifyBase() + "/geocode", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ address }) }).catch(() => null);
    return { data: res?.ok ? ((await res.json()) as { place: { lat: number; lon: number } | null }).place : null, error: null };
  });
  if (!address) return null;
  const d = 0.006;
  const map = data ? (
    <iframe title={address} loading="lazy" className="h-full w-full border-0" src={`https://www.openstreetmap.org/export/embed.html?bbox=${data.lon - d},${data.lat - d / 1.6},${data.lon + d},${data.lat + d / 1.6}&layer=mapnik&marker=${data.lat},${data.lon}`} />
  ) : (
    <div className="grid h-full w-full place-items-center bg-[color-mix(in_srgb,var(--brand)_10%,transparent)] text-[var(--brand)]"><Ico n="pin" className="size-12" /></div>
  );
  const dir = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
  const info = (
    <div className="space-y-3">
      {b.title && <h2 className="text-2xl font-semibold sm:text-3xl" style={{ fontFamily: "var(--font-title, inherit)" }}><Tx f="title">{b.title}</Tx></h2>}
      <p className="text-lg font-medium">{address}</p>
      {b.text && <div className="whitespace-pre-line opacity-80"><Tx f="text"><RichText text={b.text} /></Tx></div>}
      <a href={dir} target="_blank" rel="noopener" className={btnCls(dark)}>{t("directions")} ↗</a>
    </div>
  );
  if (b.layout === "full")
    return (
      <div className="relative h-[28rem] overflow-hidden rounded-[var(--radius-frame,2rem)] sm:h-[32rem]">
        {map}
        <div className="absolute inset-x-3 bottom-3 max-w-sm rounded-3xl bg-white/90 p-6 text-neutral-900 shadow-xl backdrop-blur sm:inset-x-auto sm:left-6 sm:bottom-6 dark:bg-neutral-900/90 dark:text-neutral-100">{info}</div>
      </div>
    );
  return <div className="grid items-center gap-8 md:grid-cols-2"><div className="aspect-[4/3] overflow-hidden rounded-3xl shadow-lg">{map}</div>{info}</div>;
}

function CountUp({ value }: { value: string }) {
  const m = value.match(/^(\D*)(\d[\d\s.]*)(.*)$/);
  const target = m ? Number(m[2].replace(/[\s.]/g, "")) : NaN;
  const [n, setN] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!Number.isFinite(target) || matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(target);
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - start) / 1400);
        setN(Math.round(target * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [target]);
  if (!m || !Number.isFinite(target)) return <span>{value}</span>;
  return <span ref={ref}>{m[1]}{n.toLocaleString("fr-BE")}{m[3]}</span>;
}
function StatsBlock({ b, dark }: { b: Block; dark: boolean }) {
  const items = (b.items ?? []).filter((x) => x.value);
  if (!items.length) return null;
  return (
    <div>
      <Head b={b} center />
      <div className={cx("grid gap-6", items.length === 2 ? "sm:grid-cols-2" : items.length >= 4 ? "grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3")}>
        {items.map((x, i) => (
          <div key={i} className={cx("text-center", b.layout === "cards" && cx("rounded-3xl p-6", card(dark)))}>
            <p className="text-5xl font-bold tabular-nums text-[var(--brand)] sm:text-6xl [[data-dark]_&]:text-white" style={{ fontFamily: "var(--font-title, inherit)" }}><Ti x={x} f="value"><CountUp value={x.value!} /></Ti></p>
            {x.name && <p className="mt-2 text-lg opacity-80"><Ti x={x} f="name">{x.name}</Ti></p>}
          </div>
        ))}
      </div>
    </div>
  );
}

function NewsletterBlock({ b, dark }: { b: Block; dark: boolean }) {
  const { supabase } = useContent();
  const photo = usePhoto();
  const form = <NewsletterSignup supabase={supabase} title={b.title} text={b.text} />;
  if (b.layout === "gift" && photo)
    return <div className={cx("grid items-center gap-8 rounded-[var(--radius-frame,2rem)] p-6 md:grid-cols-2 md:p-10", card(dark))}><Pic className="aspect-[4/3] w-full rounded-3xl" sizes="(min-width: 768px) 40vw, 100vw" /><div>{form}</div></div>;
  return <div className="mx-auto max-w-xl text-center">{form}</div>;
}

function QuizBlock({ b, dark }: { b: Block; dark: boolean }) {
  const t = useW();
  const items = (b.items ?? []).filter((x) => x.name);
  const [pick, setPick] = useState<number | null>(null);
  if (!items.length) return null;
  const result = (x: BlockItem) => (
    <div className={cx("space-y-3 rounded-3xl p-6 text-left", card(dark))}>
      <p className="text-sm font-semibold uppercase tracking-widest opacity-60"><Ti x={x} f="name">{x.name}</Ti></p>
      {x.text && <p className="text-lg leading-relaxed"><Ti x={x} f="text">{x.text}</Ti></p>}
      {x.url && <SmartLink to={x.url} className={btnCls(dark)}>{b.label || t("discover")} →</SmartLink>}
    </div>
  );
  if (b.layout === "cards")
    return <div><Head b={b} center /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map((x, i) => <div key={i}>{result(x)}</div>)}</div></div>;
  return (
    <div className="mx-auto max-w-2xl text-center">
      <Head b={b} center />
      {pick === null ? (
        <div className="flex flex-wrap justify-center gap-3">
          {items.map((x, i) => <button key={i} type="button" onClick={() => setPick(i)} className={cx("min-h-12 rounded-full px-6 py-3 text-lg font-medium transition hover:-translate-y-0.5", dark ? "bg-white/15" : "bg-[var(--brand)]/10 text-[var(--brand)] hover:bg-[var(--brand)] hover:text-white")}><Ti x={x} f="name" still>{x.name}</Ti></button>)}
        </div>
      ) : (
        <div className="space-y-4">
          {result(items[pick])}
          <button type="button" className="text-sm font-medium underline-offset-4 opacity-75 hover:underline" onClick={() => setPick(null)}>↺ {t("restart")}</button>
        </div>
      )}
    </div>
  );
}

function TeamBlock({ b, dark }: { b: Block; dark: boolean }) {
  const items = (b.items ?? []).filter((x) => x.name);
  if (!items.length) return null;
  const faces = items.some((x) => x.logo);
  if (b.layout === "cards")
    return (
      <div>
        <Head b={b} center />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((x, i) => !x.logo ? (
            // No photo: a card of words, never an empty coloured frame.
            <figure key={i} className={cx("flex flex-col justify-center gap-2 rounded-3xl p-6", card(dark))}>
              <p className="text-xl font-semibold"><Ti x={x} f="name">{x.name}</Ti></p>{x.role && <p className="text-sm opacity-75"><Ti x={x} f="role">{x.role}</Ti></p>}{x.text && <div className="opacity-85"><Ti x={x} f="text"><RichText text={x.text} /></Ti></div>}
            </figure>
          ) : (
            <figure key={i} className="group relative aspect-[3/4] overflow-hidden rounded-3xl">
              <Img src={x.logo} className="absolute inset-0 h-full w-full transition duration-500 group-hover:scale-105" sizes="(min-width: 1024px) 33vw, 100vw" />
              <figcaption className="absolute inset-x-0 bottom-0 max-h-full overflow-y-auto bg-gradient-to-t from-black/85 via-black/60 to-transparent p-5 pt-12 text-white">
                <p className="text-xl font-semibold"><Ti x={x} f="name">{x.name}</Ti></p>{x.role && <p className="text-sm opacity-85"><Ti x={x} f="role">{x.role}</Ti></p>}{x.text && <p className="mt-3 text-sm opacity-90"><Ti x={x} f="text">{x.text}</Ti></p>}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    );
  return (
    <div>
      <Head b={b} center />
      <div className="flex flex-wrap justify-center gap-10">
        {items.map((x, i) => (
          <figure key={i} className="w-56 space-y-3 text-center">
            {x.logo ? <Img src={x.logo} className="mx-auto size-40 rounded-full shadow-lg ring-4 ring-[var(--brand)]/20" sizes="160px" /> : faces && <span aria-hidden className="mx-auto grid size-40 place-items-center rounded-full bg-[var(--brand)]/12 text-5xl font-semibold text-[var(--brand)] [[data-dark]_&]:text-white">{x.name!.trim().slice(0, 1).toUpperCase()}</span>}
            <p className="text-lg font-semibold"><Ti x={x} f="name">{x.name}</Ti></p>{x.role && <p className="text-sm font-medium text-[var(--brand)] [[data-dark]_&]:text-white"><Ti x={x} f="role">{x.role}</Ti></p>}{x.text && <p className={cx("text-sm", dark ? "opacity-85" : "opacity-75")}><Ti x={x} f="text">{x.text}</Ti></p>}
          </figure>
        ))}
      </div>
    </div>
  );
}

function StepsBlock({ b, dark }: { b: Block; dark: boolean }) {
  const items = (b.items ?? []).filter((x) => x.name);
  if (!items.length) return null;
  const num = (i: number) => <span className={cx("grid size-12 shrink-0 place-items-center rounded-full text-lg font-bold", dark ? "bg-white text-neutral-900" : "bg-[var(--brand)] text-white")}>{i + 1}</span>;
  if (b.layout === "vertical")
    return (
      <div className="mx-auto max-w-2xl">
        <Head b={b} center />
        <ol className="relative space-y-8 before:absolute before:bottom-6 before:left-6 before:top-6 before:w-px before:bg-current before:opacity-25">
          {items.map((x, i) => <li key={i} className="relative flex gap-5">{num(i)}<div className="min-w-0 pt-2">{x.logo && <Img src={x.logo} className="mb-3 aspect-[16/9] w-full rounded-2xl" sizes="(min-width: 768px) 600px, 90vw" />}<p className="text-lg font-semibold"><Ti x={x} f="name">{x.name}</Ti></p>{x.text && <p className="mt-1 opacity-80"><Ti x={x} f="text">{x.text}</Ti></p>}</div></li>)}
        </ol>
        <Btn b={b} dark={dark} className="mt-8" />
      </div>
    );
  return (
    <div>
      <Head b={b} center />
      <ol className={cx("relative grid gap-8 md:gap-6", items.length >= 4 ? "md:grid-cols-4" : items.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3")}>
        <span aria-hidden className="absolute left-[12%] right-[12%] top-6 hidden h-px bg-current opacity-25 md:block" />
        {items.map((x, i) => <li key={i} className="relative flex flex-col items-center gap-3 text-center">{num(i)}{x.logo && <Img src={x.logo} className="aspect-[4/3] w-full max-w-sm rounded-2xl" sizes="(min-width: 768px) 33vw, 90vw" />}<p className="text-lg font-semibold"><Ti x={x} f="name">{x.name}</Ti></p>{x.text && <p className="opacity-80"><Ti x={x} f="text">{x.text}</Ti></p>}</li>)}
      </ol>
      <div className="mt-8 text-center"><Btn b={b} dark={dark} /></div>
    </div>
  );
}

function PricingBlock({ b, dark }: { b: Block; dark: boolean }) {
  const t = useW();
  const items = (b.items ?? []).filter((x) => x.name);
  if (!items.length) return null;
  const lines = (x: BlockItem) => (x.features ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
  if (b.layout === "list")
    return (
      <div className="mx-auto max-w-3xl">
        <Head b={b} center />
        <ul className="divide-y divide-current/10">
          {items.map((x, i) => (
            <li key={i} className="flex flex-wrap items-baseline justify-between gap-3 py-5">
              <div><p className="text-lg font-semibold"><Ti x={x} f="name">{x.name}</Ti> {x.featured && <span className="ml-2 rounded-full bg-[var(--brand)] px-2 py-0.5 text-xs text-white">★</span>}</p><p className="text-sm opacity-70"><Ti x={x} f="features">{lines(x).join(" · ")}</Ti></p></div>
              <div className="flex items-center gap-4"><span className="text-2xl font-bold"><Ti x={x} f="price">{x.price}</Ti></span>{x.url && <SmartLink to={x.url} className="font-medium text-[var(--brand)] underline-offset-4 hover:underline [[data-dark]_&]:text-white">{b.label || t("discover")} →</SmartLink>}</div>
            </li>
          ))}
        </ul>
      </div>
    );
  return (
    <div>
      <Head b={b} center />
      <div className={cx("mx-auto grid max-w-5xl items-stretch gap-5", items.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2")}>
        {items.map((x, i) => (
          <div key={i} className={cx("relative flex flex-col gap-4 rounded-3xl p-7", x.featured ? (dark ? "bg-white text-neutral-900 shadow-2xl" : "bg-[var(--brand)] text-white shadow-2xl md:-my-3") : card(dark))}>
            {x.featured && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[var(--brand-accent,var(--brand))] px-3 py-1 text-xs font-semibold text-neutral-900 shadow">★ {t("featured")}</span>}
            <p className="text-lg font-semibold"><Ti x={x} f="name">{x.name}</Ti></p>
            {x.price && <p className="text-4xl font-bold"><Ti x={x} f="price">{x.price}</Ti></p>}
            <ul className="space-y-2 text-sm">{lines(x).map((l, k) => <li key={k} className="flex gap-2"><span aria-hidden>✓</span><Ti x={x} f="features">{l}</Ti></li>)}</ul>
            {x.url && <SmartLink to={x.url} className={cx("mt-auto inline-flex min-h-11 items-center justify-center rounded-full px-5 font-medium", x.featured ? (dark ? "bg-[var(--brand)] text-white" : "bg-white text-neutral-900") : btnCls(dark))}>{b.label || t("discover")}</SmartLink>}
          </div>
        ))}
      </div>
    </div>
  );
}

type Post = { id: string; slug: string; title: string; excerpt: string | null; cover_url: string | null; published_at: string | null };
function PostsBlock({ b, dark }: { b: Block; dark: boolean }) {
  const { supabase, lang } = useContent();
  const t = useW();
  const { data } = useData<Post[]>("blocks:posts", async () => {
    if (!supabase) return { data: [], error: null };
    const res = await supabase.from("posts").select("id, slug, title, excerpt, cover_url, published_at, i18n").eq("is_published", true).lte("published_at", new Date().toISOString()).order("published_at", { ascending: false }).limit(60);
    if (res.error) {
      const again = await supabase.from("posts").select("id, slug, title, excerpt, cover_url, published_at").eq("is_published", true).order("published_at", { ascending: false }).limit(60);
      return { data: again.data ?? [], error: null };
    }
    return { data: res.data ?? [], error: null };
  });
  const list = (data ?? []).slice(0, b.limit || 3);
  if (!list.length) return null;
  const base = b.to && !/^https?:/.test(b.to) ? b.to.replace(/\/$/, "") : "/blog";
  const day = (d: string | null) => (d ? new Date(d).toLocaleDateString(lang, { day: "numeric", month: "long", year: "numeric" }) : "");
  const tile = (p: Post, big = false) => (
    <SmartLink key={p.id} to={`${base}/${p.slug}`} className={cx("group block overflow-hidden rounded-3xl", card(dark))}>
      <div className="overflow-hidden"><Img src={p.cover_url} className={cx("w-full transition duration-500 group-hover:scale-105", big ? "aspect-[16/10]" : "aspect-[16/9]")} sizes="(min-width: 1024px) 50vw, 100vw" /></div>
      <div className="space-y-2 p-5"><p className="text-xs uppercase tracking-wide opacity-60">{day(p.published_at)}</p><p className={cx("font-semibold group-hover:underline", big ? "text-2xl" : "text-lg")}>{p.title}</p>{p.excerpt && <p className="line-clamp-2 text-sm opacity-75">{p.excerpt}</p>}<p className="text-sm font-medium text-[var(--brand)] [[data-dark]_&]:text-white">{t("readMore")} →</p></div>
    </SmartLink>
  );
  if (b.layout === "text")
    return (
      <div>
        <Head b={b} center={b.align === "center"} />
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <SmartLink key={p.id} to={`${base}/${p.slug}`} className="group block space-y-2 border-t-2 border-current/15 pt-5 transition hover:border-[var(--brand)]">
              <p className="text-xs uppercase tracking-wide opacity-60">{day(p.published_at)}</p>
              <p className="text-xl font-semibold leading-snug" style={{ fontFamily: "var(--font-title, inherit)" }}>{p.title}</p>
              {p.excerpt && <p className="line-clamp-3 opacity-75">{p.excerpt}</p>}
            </SmartLink>
          ))}
        </div>
      </div>
    );
  if (b.layout === "featured" && list.length > 1)
    return (
      <div className="space-y-8">
        <Head b={b} />
        <SmartLink to={`${base}/${list[0].slug}`} className={cx("group grid overflow-hidden rounded-[var(--radius-frame,2rem)] md:grid-cols-2", card(dark))}>
          <div className="overflow-hidden"><Img src={list[0].cover_url} className="aspect-[4/3] h-full w-full transition duration-700 group-hover:scale-105" sizes="(min-width: 768px) 50vw, 100vw" /></div>
          <div className="flex flex-col justify-center gap-3 p-6 sm:p-10">
            <p className="text-xs uppercase tracking-wide opacity-60">{day(list[0].published_at)}</p>
            <p className="text-2xl font-semibold leading-tight sm:text-3xl" style={{ fontFamily: "var(--font-title, inherit)" }}>{list[0].title}</p>
            {list[0].excerpt && <p className="line-clamp-4 opacity-80">{list[0].excerpt}</p>}
          </div>
        </SmartLink>
        <ul className="divide-y divide-current/10">
          {list.slice(1).map((p) => (
            <li key={p.id}><SmartLink to={`${base}/${p.slug}`} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4 hover:opacity-80"><span className="text-lg font-semibold">{p.title}</span><span className="text-sm opacity-60">{day(p.published_at)}</span></SmartLink></li>
          ))}
        </ul>
      </div>
    );
  if (b.layout === "carousel")
    return <div><Head b={b} /><div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4">{list.map((p) => <div key={p.id} className="w-[80vw] max-w-sm shrink-0 snap-start">{tile(p)}</div>)}</div></div>;
  if (b.layout === "mosaic" && list.length > 2)
    return (
      <div>
        <Head b={b} />
        <div className="grid auto-rows-[11rem] grid-cols-2 gap-4 md:grid-cols-4 md:auto-rows-[13rem]">
          {list.slice(0, 7).map((p, k) => (
            <SmartLink key={p.id} to={`${base}/${p.slug}`} className={cx("group relative overflow-hidden rounded-3xl", k === 0 && "col-span-2 row-span-2")}>
              <Img src={p.cover_url} className="absolute inset-0 size-full transition duration-700 group-hover:scale-105" sizes="(min-width: 768px) 50vw, 100vw" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
              <p className={cx("absolute inset-x-0 bottom-0 p-4 font-semibold leading-snug text-white", k === 0 ? "text-2xl sm:p-6" : "line-clamp-3 text-sm sm:text-base")}>{p.title}</p>
            </SmartLink>
          ))}
        </div>
      </div>
    );
  if (b.layout === "list")
    return (
      <div className="mx-auto max-w-3xl">
        <Head b={b} />
        <ul className="divide-y divide-current/10">
          {list.map((p) => (
            <li key={p.id}>
              <SmartLink to={`${base}/${p.slug}`} className="group flex items-center gap-4 py-4 sm:gap-6">
                {p.cover_url && <img src={p.cover_url} alt="" loading="lazy" className="size-20 shrink-0 rounded-2xl object-cover sm:size-24" />}
                <span className="min-w-0 space-y-1">
                  <span className="block text-xs uppercase tracking-wide opacity-60">{day(p.published_at)}</span>
                  <span className="block text-lg font-semibold leading-snug group-hover:underline">{p.title}</span>
                  {p.excerpt && <span className="line-clamp-2 block text-sm opacity-75">{p.excerpt}</span>}
                </span>
              </SmartLink>
            </li>
          ))}
        </ul>
      </div>
    );
  if (b.layout === "magazine" && list.length > 1)
    return <div><Head b={b} /><div className="grid gap-5 lg:grid-cols-2">{tile(list[0], true)}<div className="grid gap-5">{list.slice(1).map((p) => tile(p))}</div></div></div>;
  return <div><Head b={b} center={b.align === "center"} /><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => tile(p))}</div></div>;
}

function ProductsBlock({ b, dark }: { b: Block; dark: boolean }) {
  const t = useW();
  const { get } = useContent();
  const cats = useCategories().data ?? [];
  const pages = (Array.isArray(get("pages.custom")) ? get("pages.custom") : []) as { slug: string; category?: string }[];
  const { lang } = useContent();
  const { data } = useProducts();
  const list = (data ?? []).filter((p) => !b.category || p.category === b.category).slice(0, b.limit || 4);
  if (!list.length) return null;
  // A product opens under its category's page when there is one (e.g. /e-books/<product>), else /boutique/<product>.
  const link = (p: (typeof list)[number]) => {
    const c = cats.find((x) => x.key === p.category);
    const page = pages.find((x) => x.category && x.category === p.category);
    return c?.path ? `${c.path.replace(/\/$/, "")}/${p.slug}` : page ? `/${page.slug}/${p.slug}` : `/boutique/${p.slug}`;
  };
  const tile = (p: (typeof list)[number], cls = "") => (
    <div key={p.id} className={cx("flex flex-col overflow-hidden rounded-3xl", card(dark), cls)}>
      <SmartLink to={link(p)} className="block"><Img src={p.image_url} className="aspect-square w-full" sizes="(min-width: 1024px) 25vw, 50vw" /></SmartLink>
      <div className="flex flex-1 flex-col gap-2 p-4"><p className="font-semibold">{p.title}</p><p className="text-sm opacity-75">{money(p.price_cents, lang)}</p><div className="mt-auto"><AddToCartButton product={p} size="sm" className="w-full" /></div></div>
    </div>
  );
  if (b.layout === "showcase") {
    const [first, ...rest] = list;
    return (
      <div className="space-y-8">
        <Head b={b} />
        <div className={cx("grid overflow-hidden rounded-[var(--radius-frame,2rem)] md:grid-cols-2", card(dark))}>
          <SmartLink to={link(first)} className="block overflow-hidden"><Img src={first.image_url} className="aspect-square h-full w-full transition duration-700 hover:scale-105" sizes="(min-width: 768px) 50vw, 100vw" /></SmartLink>
          <div className="flex flex-col justify-center gap-4 p-6 sm:p-10">
            <p className="text-3xl font-semibold leading-tight" style={{ fontFamily: "var(--font-title, inherit)" }}>{first.title}</p>
            {first.summary && <p className="text-lg opacity-80">{first.summary}</p>}
            <p className="text-2xl font-semibold tabular-nums">{money(first.price_cents, lang)}</p>
            <div className="flex flex-wrap gap-3"><AddToCartButton product={first} /><SmartLink to={link(first)} className="inline-flex min-h-11 items-center px-2 font-medium underline-offset-4 hover:underline">{t("more")}</SmartLink></div>
          </div>
        </div>
        {rest.length > 0 && <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{rest.map((p) => tile(p))}</div>}
      </div>
    );
  }
  if (b.layout === "list")
    return (
      <div className="mx-auto max-w-4xl">
        <Head b={b} />
        <ul className="space-y-3">
          {list.map((p) => (
            <li key={p.id} className={cx("flex items-center gap-4 rounded-3xl p-3 sm:gap-6 sm:p-4", card(dark))}>
              <SmartLink to={link(p)} className="shrink-0"><Img src={p.image_url} className="size-20 rounded-2xl sm:size-28" sizes="112px" /></SmartLink>
              <div className="min-w-0 flex-1 space-y-1">
                <SmartLink to={link(p)} className="block font-semibold hover:underline">{p.title}</SmartLink>
                {p.summary && <p className="line-clamp-2 text-sm opacity-75">{p.summary}</p>}
                <div className="flex flex-wrap items-center gap-3 pt-1 sm:hidden"><span className="font-semibold tabular-nums">{money(p.price_cents, lang)}</span><AddToCartButton product={p} size="sm" /></div>
              </div>
              <div className="hidden shrink-0 items-center gap-4 sm:flex"><span className="font-semibold tabular-nums">{money(p.price_cents, lang)}</span><AddToCartButton product={p} size="sm" /></div>
            </li>
          ))}
        </ul>
      </div>
    );
  if (b.layout === "books")
    return (
      <div>
        <Head b={b} center={b.align === "center"} />
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {list.map((p) => (
            <div key={p.id} className="flex flex-col items-center gap-3 text-center">
              <SmartLink to={link(p)} className="group block w-full max-w-[12rem] [perspective:900px]">
                <span className="relative block overflow-hidden rounded-r-xl rounded-l-sm shadow-[6px_10px_24px_-6px_rgba(0,0,0,.45)] transition duration-500 [transform:rotateY(-14deg)] group-hover:[transform:rotateY(0deg)]">
                  <Img src={p.image_url} className="aspect-[2/3] w-full" sizes="200px" />
                  <span className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/35 to-transparent" />
                </span>
              </SmartLink>
              <p className="font-semibold leading-snug">{p.title}</p>
              <p className="text-sm opacity-75 tabular-nums">{money(p.price_cents, lang)}</p>
              <AddToCartButton product={p} size="sm" />
            </div>
          ))}
        </div>
      </div>
    );
  if (b.layout === "plain")
    return (
      <div>
        <Head b={b} center={b.align === "center"} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p) => (
            <div key={p.id} className={cx("flex flex-col gap-3 rounded-3xl p-6", card(dark))}>
              <SmartLink to={link(p)} className="text-lg font-semibold hover:underline">{p.title}</SmartLink>
              {p.summary && <p className="text-sm opacity-75">{p.summary}</p>}
              <p className="mt-auto pt-2 text-3xl font-semibold tabular-nums" style={{ fontFamily: "var(--font-title, inherit)" }}>{money(p.price_cents, lang)}</p>
              <AddToCartButton product={p} size="sm" className="w-full" />
            </div>
          ))}
        </div>
      </div>
    );
  if (b.layout === "carousel") return <div><Head b={b} /><div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4">{list.map((p) => tile(p, "w-64 shrink-0 snap-start"))}</div></div>;
  return <div><Head b={b} center={b.align === "center"} /><div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{list.map((p) => tile(p))}</div><div className="mt-8 text-center"><Btn b={b} dark={dark} /></div></div>;
}

function ContactBlock({ b, dark }: { b: Block; dark: boolean }) {
  const t = useW();
  const { supabase, user } = useContent();
  const [f, setF] = useState({ name: "", email: user?.email ?? "", phone: "", message: "" });
  const [state, setState] = useState<"" | "busy" | "sent" | "error">("");
  const send = async () => {
    if (!f.name.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim()) || f.message.trim().length < 3) return setState("error");
    setState("busy");
    // Kept in the app's messages when it has them (Gestion), and always sent to the manager by email and notification.
    if (supabase) await supabase.from("contact_messages").insert({ name: f.name.trim(), email: f.email.trim(), message: f.message.trim() }).then(() => undefined, () => undefined);
    const ok = await notify("contact.new", { name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim(), message: f.message.trim() }, supabase);
    setState(ok ? "sent" : "error");
  };
  const fld = cx("w-full rounded-xl border px-4 py-3 text-base", dark ? "border-white/25 bg-white/10 text-white placeholder:text-white/60" : "border-black/10 bg-white text-neutral-900 dark:border-white/15 dark:bg-neutral-900 dark:text-neutral-100");
  const form =
    state === "sent" ? (
      <p className={cx("rounded-3xl p-6 text-center text-lg font-medium", card(dark))}>✓ {t("sent")}</p>
    ) : (
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); void send(); }}>
        <div className="grid gap-3 sm:grid-cols-2">
          <input className={fld} autoComplete="name" placeholder={t("yourName")} aria-label={t("yourName")} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <input className={fld} type="email" inputMode="email" autoComplete="email" placeholder={t("yourEmail")} aria-label={t("yourEmail")} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        </div>
        <input className={fld} type="tel" autoComplete="tel" placeholder={t("yourPhone")} aria-label={t("yourPhone")} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
        <textarea className={fld + " min-h-32"} placeholder={t("yourMessage")} aria-label={t("yourMessage")} maxLength={2000} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
        {state === "error" && <p className="text-sm text-red-600">{t("formError")}</p>}
        <button type="submit" disabled={state === "busy"} className={cx(btnCls(dark), "w-full sm:w-auto disabled:opacity-60")}>{t("sendMsg")}</button>
      </form>
    );
  if (["map", "hours", "choices", "bubble"].includes(b.layout)) return <ContactMore b={b} dark={dark} form={form} />;
  if (b.layout === "simple") return <div className="mx-auto max-w-2xl"><Head b={b} center />{form}</div>;
  return <ContactSplit b={b} form={form} />;
}
/** The other contact layouts: with the map, with the hours, three ways to reach, or a warm message bubble. */
function ContactMore({ b, dark, form }: { b: Block; dark: boolean; form: ReactNode }) {
  const t = useW();
  const c = useContactInfo();
  const lines = (
    <ul className="space-y-3">
      {c.phone && <li><a href={c.phoneHref} className="flex items-center gap-3 font-medium underline-offset-4 hover:underline"><Ico n="phone" className="size-5 text-[var(--brand)] [[data-dark]_&]:text-white" />{c.phone}</a></li>}
      {c.email && <li><a href={c.emailHref} className="flex items-center gap-3 break-all font-medium underline-offset-4 hover:underline"><Ico n="mail" className="size-5 shrink-0 text-[var(--brand)] [[data-dark]_&]:text-white" />{c.email}</a></li>}
      {c.address && <li className="flex items-start gap-3 opacity-85"><Ico n="pin" className="mt-0.5 size-5 shrink-0 text-[var(--brand)] [[data-dark]_&]:text-white" />{c.address}</li>}
    </ul>
  );
  if (b.layout === "map")
    return (
      <div className="space-y-8">
        <Head b={b} />
        <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
          <div>{form}</div>
          <div className="space-y-4">
            {c.address ? <div className="overflow-hidden rounded-3xl"><MapBlock b={{ ...b, type: "map", layout: "full", url: c.address, title: "", text: "", note: "" }} dark={dark} /></div> : lines}
            {c.address && (c.phone || c.email) && <p className="flex flex-wrap gap-x-6 gap-y-2">{c.phone && <a href={c.phoneHref} className="inline-flex items-center gap-2 font-medium hover:underline"><Ico n="phone" className="size-4 text-[var(--brand)] [[data-dark]_&]:text-white" />{c.phone}</a>}{c.email && <a href={c.emailHref} className="inline-flex items-center gap-2 break-all font-medium hover:underline"><Ico n="mail" className="size-4 shrink-0 text-[var(--brand)] [[data-dark]_&]:text-white" />{c.email}</a>}</p>}
          </div>
        </div>
      </div>
    );
  if (b.layout === "hours")
    return (
      <div className="grid gap-10 md:grid-cols-5">
        <div className="space-y-6 md:col-span-2">
          {b.title && <h2 className="text-3xl font-semibold sm:text-4xl" style={{ fontFamily: "var(--font-title, inherit)" }}><Tx f="title">{b.title}</Tx></h2>}
          {b.text && <p className="text-lg opacity-80"><Tx f="text">{b.text}</Tx></p>}
          {lines}
          {b.note && <div className={cx("flex gap-3 rounded-3xl p-5", card(dark))}><Ico n="clock" className="mt-0.5 size-5 shrink-0 text-[var(--brand)] [[data-dark]_&]:text-white" /><div className="whitespace-pre-line leading-relaxed"><Tx f="note"><RichText text={b.note} /></Tx></div></div>}
        </div>
        <div className="md:col-span-3">{form}</div>
      </div>
    );
  if (b.layout === "choices") {
    const ways = [
      c.phone && { href: c.phoneHref, icon: "phone" as const, label: t("call"), value: c.phone },
      c.email && { href: c.emailHref, icon: "mail" as const, label: t("write"), value: c.email },
      c.address && { href: `https://www.openstreetmap.org/search?query=${encodeURIComponent(c.address)}`, icon: "pin" as const, label: t("visit"), value: c.address },
    ].filter(Boolean) as { href: string; icon: keyof typeof ICONS; label: string; value: string }[];
    return (
      <div className="space-y-8">
        <Head b={b} center />
        {ways.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-3">
            {ways.map((w) => (
              <a key={w.icon} href={w.href} target={w.icon === "pin" ? "_blank" : undefined} rel="noopener" className={cx("group flex flex-col items-center gap-3 rounded-3xl p-6 text-center transition hover:-translate-y-1", card(dark))}>
                <span className="grid size-14 place-items-center rounded-full bg-[var(--brand)]/10 text-[var(--brand)] transition group-hover:scale-110 [[data-dark]_&]:bg-white/15 [[data-dark]_&]:text-white"><Ico n={w.icon} className="size-6" /></span>
                <span className="text-lg font-semibold">{w.label}</span>
                <span className="break-all text-sm opacity-75">{w.value}</span>
              </a>
            ))}
          </div>
        )}
        <div className="mx-auto max-w-2xl">{form}</div>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-2xl">
      <div className="relative rounded-[2.5rem] bg-[var(--brand)]/10 p-6 sm:p-10 [[data-dark]_&]:bg-white/10">
        <span className="absolute -bottom-3 left-12 size-8 rotate-45 rounded-sm bg-[var(--brand)]/10 [[data-dark]_&]:bg-white/10" aria-hidden="true" />
        <div className="mb-6 space-y-2 text-center">
          {b.title && <h2 className="text-3xl font-semibold sm:text-4xl" style={{ fontFamily: "var(--font-title, inherit)" }}><Tx f="title">{b.title}</Tx></h2>}
          {b.text && <p className="text-lg opacity-80"><Tx f="text">{b.text}</Tx></p>}
        </div>
        {form}
      </div>
      {(c.phone || c.email) && <p className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm opacity-80">{c.phone && <a href={c.phoneHref} className="inline-flex items-center gap-2 hover:underline"><Ico n="phone" className="size-4" />{c.phone}</a>}{c.email && <a href={c.emailHref} className="inline-flex items-center gap-2 hover:underline"><Ico n="mail" className="size-4" />{c.email}</a>}</p>}
    </div>
  );
}
function ContactSplit({ b, form }: { b: Block; form: ReactNode }) {
  const c = useContactInfo();
  return (
    <div className="grid gap-10 md:grid-cols-5">
      <div className="space-y-4 md:col-span-2">
        {b.title && <h2 className="text-3xl font-semibold sm:text-4xl" style={{ fontFamily: "var(--font-title, inherit)" }}><Tx f="title">{b.title}</Tx></h2>}
        {b.text && <p className="text-lg opacity-80"><Tx f="text">{b.text}</Tx></p>}
        <ul className="space-y-2">
          {c.phone && <li><a href={c.phoneHref} className="font-medium underline-offset-4 hover:underline"><Ico n="phone" className="mr-2 inline size-4 align-[-2px]" />{c.phone}</a></li>}
          {c.email && <li><a href={c.emailHref} className="font-medium underline-offset-4 hover:underline"><Ico n="mail" className="mr-2 inline size-4 align-[-2px]" />{c.email}</a></li>}
          {c.address && <li className="opacity-80"><Ico n="pin" className="mr-2 inline size-4 align-[-2px]" />{c.address}</li>}
        </ul>
      </div>
      <div className="md:col-span-3">{form}</div>
    </div>
  );
}

/** A button fixed at the bottom of the screen on this page (booking, WhatsApp…). */
function FloatButton({ b }: { b: Block }) {
  const wa = b.layout === "whatsapp";
  const to = wa && b.to && /^\+?[\d\s]+$/.test(b.to) ? `https://wa.me/${b.to.replace(/\D/g, "")}` : b.to;
  if (!to) return null;
  return (
    <SmartLink to={to} className={cx("fixed bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] right-4 z-30 inline-flex items-center gap-2 shadow-xl transition hover:-translate-y-0.5 md:bottom-6 md:right-6", wa ? "size-14 justify-center rounded-full bg-[#25D366] text-white" : "min-h-12 rounded-full bg-[var(--brand)] px-5 font-semibold text-white")}>
      {wa ? <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" aria-label="WhatsApp"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.3.4c-.1.1-.2.3-.1.5.2.3.7 1.2 1.5 1.9 1 .9 1.9 1.2 2.2 1.3.2.1.4.1.5 0l.7-.9c.2-.2.3-.2.5-.1l2 1c.2.1.4.2.4.3.1.1.1.6-.1 1.2Z" /></svg> : <>{b.label} <span aria-hidden>→</span></>}
    </SmartLink>
  );
}

const VIEWS: Record<BlockType, (p: { b: Block; dark: boolean }) => ReactNode> = {
  text: TextBlock, services: ServicesBlock, categories: CategoriesBlock, reviews: ReviewsBlock, dates: DatesBlock, promo: PromoBlock, cta: CtaBlock, faq: FaqBlock, video: VideoBlock, partner: PartnerBlock, embed: EmbedBlock,
  gallery: GalleryBlock, map: MapBlock, stats: StatsBlock, newsletter: NewsletterBlock, quiz: QuizBlock, team: TeamBlock, steps: StepsBlock, pricing: PricingBlock, posts: PostsBlock, products: ProductsBlock, float: () => null, contact: ContactBlock, hero: HeroBlock,
};
/** The kinds of section, by what the manager wants to do. */
const GROUPS: [string, BlockType[]][] = [
  ["g_tell", ["text", "gallery", "video", "team", "hero", "posts", "embed"]],
  ["g_sell", ["services", "products", "categories", "pricing", "promo"]],
  ["g_trust", ["reviews", "faq", "steps", "stats", "partner"]],
  ["g_come", ["dates", "contact", "map", "cta", "newsletter", "quiz", "float"]],
];
const FULL: Partial<Record<BlockType, string[]>> = { embed: ["full"] };

/** One brick on the page. onChange (edit mode): each text, button and photo is changed by touching it. */
export function BlockView({ block, onEdit, onChange, preview }: { block: Block; onEdit?: () => void; onChange?: (b: Block) => Promise<unknown>; /** Thumbnail: no edit marks. */ preview?: boolean }) {
  const { lang, editMode } = useContent();
  const t = useW();
  const b = localized(block, lang);
  const View = VIEWS[b.type];
  const dark = darkBg(b);
  const ref = useRef<HTMLDivElement>(null);
  const [empty, setEmpty] = useState(false);
  const [on, setOn] = useState<Touch | null>(null);
  // Titles in the site's title font: the theme's, else the one of the page's main title (coherent with the design).
  const [titleFont, setTitleFont] = useState<string | undefined>(undefined);
  useEffect(() => setTitleFont(siteTitleFont()), []);
  useEffect(() => {
    // A brick with nothing to show (no data yet) leaves no empty space; the manager is told why in edit mode.
    const el = ref.current?.querySelector("section > div:last-child");
    if (!el) return;
    const look = () => setEmpty(!el.childElementCount);
    look();
    // The offers, reviews, photos… arrive after the first drawing.
    const mo = new MutationObserver(look);
    mo.observe(el, { childList: true });
    return () => mo.disconnect();
  }, [b.type, b.layout, b.bg, editMode]);
  if (!View) return null;
  if (b.type === "float")
    return (
      <>
        <FloatButton b={b} />
        {editMode && (
          <div className="relative mx-auto my-4 max-w-xl rounded-2xl border-2 border-dashed border-[var(--brand)]/50 p-4 text-center text-sm">
            {t("t_float")} · {t("floatHint")}
            {onEdit && <button type="button" onClick={onEdit} className="ml-2 rounded-full bg-[var(--brand,#111)] px-3 py-1 text-xs font-medium text-white">✎ {t("edit")}</button>}
          </div>
        )}
      </>
    );
  const touching = editMode && !preview && Boolean(onChange);
  const at = on?.x ? (b.items ?? []).indexOf(on.x) : -1;
  const key = on ? (on.x ? "items." + on.f : on.f) : "";
  const now = on ? String((on.x ? on.x[on.f as keyof BlockItem] : b[on.f as "title"]) ?? "") : "";
  const store = async (v: { text: string; style: TextStyle; link?: string }) => {
    if (!on || !onChange) return;
    const next: Block = { ...block };
    const main = lang === languages[0];
    if (v.text !== now) {
      if (on.x) {
        const items = (b.items ?? []).map((x, i) => (i === at ? { ...x, [on.f]: v.text } : x));
        if (main) next.items = items;
        else next.i18n = { ...next.i18n, [lang]: { ...next.i18n?.[lang], items } };
      } else if (main) (next as Record<string, unknown>)[on.f] = v.text;
      else next.i18n = { ...next.i18n, [lang]: { ...next.i18n?.[lang], [on.f]: v.text } };
    }
    next.st = withStyle(next.st, key, v.style);
    if (v.link !== undefined) next[on.f === "label2" ? "to2" : "to"] = v.link;
    await onChange(next);
  };
  return (
    <div ref={ref} data-empty={empty || undefined} className={cx("relative", empty && !editMode && !preview && "hidden", editMode && !preview && "outline-dashed outline-2 -outline-offset-4 outline-[var(--brand)]/40")} style={titleFont ? ({ "--font-title": titleFont } as CSSProperties) : undefined}>
      <Here.Provider value={{ b, edit: touching ? setOn : undefined, preview }}>
        <Frame b={b} full={FULL[b.type]?.includes(b.layout)}>
          <View b={b} dark={dark} />
        </Frame>
      </Here.Provider>
      {editMode && empty && !preview && <p className="mx-auto -mt-10 mb-6 max-w-xl rounded-xl bg-amber-500/15 p-3 text-center text-sm">{t("noData")}</p>}
      {editMode && onEdit && (
        <button type="button" onClick={onEdit} className="absolute right-3 top-3 z-20 rounded-full bg-[var(--brand,#111)] px-3 py-1.5 text-xs font-medium text-white shadow">
          ✎ {t("edit")}
        </button>
      )}
      {touching && (
        <TextSheet
          open={Boolean(on && on.kind !== "image")}
          onClose={() => setOn(null)}
          text={now}
          quoted={b.type === "text" && b.layout === "organic" && on?.f === "title" && !on.x}
          multiline={["text", "a", "features"].includes(on?.f ?? "") || (on?.f === "note" && b.type === "contact")}
          style={b.st?.[key] ?? {}}
          seen={on?.seen}
          anchor={on?.anchor ?? null}
          button={on?.kind === "button"}
          link={on?.kind === "button" ? (on.f === "label2" ? b.to2 : b.to) ?? "" : undefined}
          className={on?.kind === "button" ? on.anchor.className.replace(touchable.replace("rounded ", ""), "") : on?.anchor.parentElement?.className}
          onSave={store}
        />
      )}
      {touching && on?.kind === "image" && (
        <span style={{ display: "contents" }} data-usin-tools="" onClick={(e) => e.stopPropagation()}>
          <PhotoSheet block={block} framed={!/absolute inset-0|md:aspect-auto/.test(on.anchor.className)} onClose={() => setOn(null)} onSave={async (n) => { await onChange!(n); setOn(null); }} />
        </span>
      )}
    </div>
  );
}
function withStyle(st: Block["st"], key: string, value: TextStyle): Block["st"] {
  const { [key]: _old, ...rest } = st ?? {};
  const next = Object.keys(value).length ? { ...rest, [key]: value } : rest;
  return Object.keys(next).length ? next : undefined;
}
const SHAPES = ["", "rounded", "square", "circle", "arch", "organic"] as const;
function ShapePicker({ value, onChange }: { value?: Block["shape"]; onChange: (v: Block["shape"]) => void }) {
  const t = useW();
  return (
    <div className="space-y-1.5">
      <span className="text-xs font-medium opacity-70">{t("shape")}</span>
      <div className="flex flex-wrap gap-1.5">{SHAPES.map((x) => <button key={x || "auto"} type="button" className={chip((value ?? "") === x)} onClick={() => onChange((x || undefined) as Block["shape"])}>{t("sh_" + (x || "auto"))}</button>)}</div>
    </div>
  );
}
/** The photo of a section, touched on the page: another one, its shape, its side. */
function PhotoSheet({ block, framed, onClose, onSave }: { block: Block; framed: boolean; onClose: () => void; onSave: (b: Block) => Promise<unknown> }) {
  const t = useW();
  const [b, setB] = useState(block);
  const [busy, setBusy] = useState(false);
  const changed = JSON.stringify(b) !== JSON.stringify(block);
  useUnsaved(changed);
  const leave = async () => {
    if (!changed || (await canLeave())) onClose();
  };
  return (
    <Sheet open onClose={() => void leave()} title={t("image")}>
      <div className="space-y-5 pb-2 text-neutral-900 dark:text-neutral-100">
        {b.image && <img src={b.image} alt="" className="mx-auto h-40 object-cover" style={{ borderRadius: b.shape === "arch" ? "9999px 9999px 1rem 1rem" : imageFrameRadius(b.shape) ?? "1rem", aspectRatio: b.shape === "circle" ? "1" : undefined }} />}
        <ImageField label={t("image")} value={b.image} onChange={(v) => setB({ ...b, image: v })} />
        {framed && <ShapePicker value={b.shape} onChange={(v) => setB({ ...b, shape: v })} />}
        {FLIP.includes(b.layout) && <label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(b.flip)} onChange={(e) => setB({ ...b, flip: e.target.checked })} /> {t("flip")}</label>}
        <div className="flex justify-end gap-2">
          <button type="button" className="rounded-xl border px-4 py-2 text-sm" onClick={() => void leave()}>{t("cancel")}</button>
          <button type="button" disabled={busy} className="rounded-xl bg-[var(--brand,#111)] px-4 py-2 text-sm font-medium text-white" onClick={async () => { setBusy(true); try { await onSave(b); } finally { setBusy(false); } }}>{t("save")}</button>
        </div>
      </div>
    </Sheet>
  );
}
const FLIP = ["split", "organic", "card", "round", "arch", "sticky"];

// ------------------------------------------------------------------ another kind of section, texts kept

/** What belongs to one kind only: put aside when the kind changes, found again when coming back. */
const OWN_KEYS = ["layout", "items", "ids", "category", "limit", "url", "until", "season"] as const;
const LISTS: BlockType[] = ["faq", "steps", "team", "pricing", "quiz", "partner", "gallery"];
const SOURCES: BlockType[] = ["services", "dates", "categories"];
/** One line of a list, whatever the kind it comes from: its name, its words, its photo, its link. */
function asItem(x: BlockItem, from: BlockType): BlockItem {
  const name = (from === "faq" ? x.q : from === "gallery" ? x.caption : from === "stats" ? [x.value, x.name].filter(Boolean).join(" ") : x.name) ?? "";
  const text = (from === "faq" ? x.a : from === "pricing" ? x.features : x.text) ?? "";
  return { ...x, name, q: name, caption: name, text, a: text, features: text };
}
/** « 1. … 2. … », titles, bold lines or bullets of a text: one entry each, what comes before stays the introduction. */
export function splitText(text: string): { intro: string; items: BlockItem[] } | null {
  const lines = text.split("\n");
  for (const mark of [/^\s*##+\s+(.+)$/, /^\s*#\s+(.+)$/, /^\s*\*\*([^*]+)\*\*\s*:?\s*$/, /^\s*\d{1,2}[.)]\s+(.+)$/, /^[*•▪◦‣–—-]\s+(.+)$/]) {
    const at = lines.flatMap((l, i) => (mark.test(l) ? [i] : []));
    if (at.length < 2 || at.length > 12) continue;
    const items = at.map((from, k) => {
      let name = lines[from].match(mark)![1].replace(/\*\*/g, "").trim();
      let text = lines.slice(from + 1, at[k + 1] ?? lines.length).join("\n").trim();
      const cut = name.match(/^(.{2,60}?)\s*:\s+(.+)$/);
      if (cut) [name, text] = [cut[1], [cut[2], text].filter(Boolean).join("\n")];
      return { name: name.replace(/\s*:\s*$/, ""), text };
    });
    return { intro: lines.slice(0, at[0]).join("\n").trim(), items };
  }
  return null;
}
const joinText = (intro: string, items: BlockItem[]) =>
  [intro, items.some((x) => x.text) ? items.map((x) => [x.name && `## ${x.name}`, x.text].filter(Boolean).join("\n")).join("\n\n") : items.filter((x) => x.name).map((x) => `* ${x.name}`).join("\n")].filter(Boolean).join("\n\n");
const words = (items?: BlockItem[]) => JSON.stringify((items ?? []).map((x) => [x.name ?? x.q ?? "", x.text ?? x.a ?? ""]));

/**
 * Another kind of section: the words, the photos and the links follow (a text with its points becomes a list, a list
 * becomes a text, the photos of the offers shown become those of the new list). shown: what services / categories show now.
 */
export function changeType(b: Block, type: BlockType, style: Style = "moderne", shown?: BlockItem[]): Block {
  if (b.type === type) return b;
  const c = CATALOG.find((x) => x.type === type)!;
  const made = c.make();
  const own = (x: Partial<Block>) => Object.fromEntries(OWN_KEYS.filter((k) => x[k] !== undefined).map((k) => [k, x[k]])) as Partial<Block>;
  const kept = Object.fromEntries(Object.entries(b).filter(([k]) => !(OWN_KEYS as readonly string[]).includes(k))) as unknown as Block;
  const { gave, text: oldText, i18n: oldI18n, ...back } = b.was?.[type] ?? {};
  const had = Boolean(b.was?.[type]);
  const was: NonNullable<Block["was"]> = { ...b.was, [b.type]: own(b) };
  // Coming back: what this kind was showing. Else: its usual start (never an invented title or text over the manager's own).
  const next: Block = { ...kept, was, type, layout: recoLayout(type, style), ...(had ? back : own(made)) } as Block;
  const langs = Object.entries(b.i18n ?? {});
  // The translated lists belong to the former kind: translated again on their own, unless they can follow.
  if (b.i18n) next.i18n = Object.fromEntries(langs.map(([l, { items: _i, ...texts }]) => [l, texts]));
  const setText = (f: (t: { text?: string; items?: BlockItem[] }) => string) => {
    next.text = f(b);
    if (next.i18n) for (const [l, t] of langs) if (t.items?.length) next.i18n[l] = { ...next.i18n[l], text: f(t) };
  };
  const list = LISTS.includes(type);
  const mine = (LISTS.includes(b.type) || b.type === "stats") && b.items?.length ? b.items.map((x) => asItem(x, b.type)) : null;
  if (list && mine) {
    next.items = mine;
    if (next.i18n) for (const [l, t] of langs) if (t.items?.length === mine.length) next.i18n[l] = { ...next.i18n[l], items: t.items.map((x) => asItem(x, b.type)) };
  } else if (list && b.type === "text") {
    const cut = splitText(b.text ?? "");
    if (gave !== undefined && gave === (b.text ?? "")) {
      // Not touched meanwhile: the list as it was, and its own introduction.
      next.text = oldText;
      if (oldI18n) next.i18n = oldI18n;
    } else if (cut && type !== "gallery") {
      next.items = cut.items.map((x) => asItem(x, "steps"));
      next.text = cut.intro;
      for (const [l, t] of langs) {
        const other = splitText(t.text ?? "");
        if (other?.items.length === cut.items.length) next.i18n![l] = { ...next.i18n![l], text: other.intro, items: other.items.map((x) => asItem(x, "steps")) };
      }
    } else if (!had && b.image && type === "gallery") next.items = [{ logo: b.image, caption: "" }];
    else if (!had && b.image && type === "team" && b.title) next.items = [asItem({ name: b.title, logo: b.image }, "team")];
  } else if (list && shown?.length && !had) next.items = shown.map((x) => asItem(x, "steps"));
  else if (type === "text" && mine) {
    if (gave !== undefined && gave === words(mine)) {
      next.text = oldText;
      if (oldI18n) next.i18n = oldI18n;
    } else {
      setText((t) => joinText(t.text ?? "", (t.items ?? []).map((x) => asItem(x, b.type))));
      was[b.type] = { ...was[b.type], text: b.text, i18n: b.i18n, gave: next.text };
    }
  }
  // Coming back without having touched the list: the text exactly as it was (samples never join it).
  if (b.type === "text" && (list || type === "stats") && next.items) was.text = { ...was.text, text: b.text, i18n: b.i18n, gave: words(next.items.map((x) => asItem(x, type))) };
  // A kind with one main photo takes the first one there was.
  if (!next.image && ["text", "promo", "hero", "partner", "newsletter"].includes(type)) {
    const first = (mine ?? shown)?.find((x) => x.logo)?.logo;
    if (first && b.type !== "partner") next.image = first;
  }
  // The same offers, shown another way.
  if (!had && SOURCES.includes(type) && SOURCES.includes(b.type)) {
    if (type === "categories") next.ids = b.category?.split(",");
    else if (b.type === "categories") next.category = b.ids?.join(",") || undefined;
    else Object.assign(next, { category: b.category, ids: b.ids });
  }
  return next;
}
/** What a section filled by the offers shows now, as lines of a list (name, summary, photo, page). */
function useShownItems(b: Block | null): BlockItem[] | undefined {
  const { items } = useChosen(b ?? ({ id: "", type: "services", layout: "" } as Block));
  const cats = useCategories().data ?? [];
  const services = useServices().data ?? [];
  if (b?.type === "services") return items.map((s) => ({ name: s.title, text: s.summary ?? "", logo: s.image_url ?? undefined, url: serviceUrl(s, cats) }));
  if (b?.type !== "categories") return undefined;
  const all = cats.filter((c) => c.is_published);
  return (b.ids?.length ? all.filter((c) => b.ids!.includes(c.key)) : all).map((c) => ({ name: c.label, text: c.intro ?? "", logo: c.image_url || services.find((s) => s.category === c.key && s.image_url)?.image_url || undefined, url: categoryUrl(c) }));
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
        <details data-usin-tools="" className="mb-4 rounded-2xl border border-dashed border-[var(--brand)]/50 p-3">
          <summary className="cursor-pointer text-sm font-medium">{t("layout")} : {def.layouts.find((l) => l.id === layout)?.label ?? "D'origine"}</summary>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <button type="button" className={chip(!layout)} onClick={() => save(k + ".layout", "", { translated: false })}>D'origine</button>
          {def.layouts.map((l) => <button key={l.id} type="button" className={chip(layout === l.id)} onClick={() => save(k + ".layout", l.id, { translated: false })}>{l.label}</button>)}
          </div>
        </details>
      )}
      {layout ? <div className="-mx-4 sm:-mx-6 [&>section]:py-0"><Frame b={block}><ServicesBlock b={block} dark={false} /></Frame></div> : fallback}
    </div>
  );
}


/**
 * A real thumbnail of a layout: the brick itself (the site's colors, fonts and data), drawn small. Rendered only once
 * visible (the list stays fast on a phone); the floating button keeps its drawing.
 */
function LivePreview({ block, fallback, h = "h-32" }: { block: Block; fallback: string; h?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const [seen, setSeen] = useState(false);
  const [blank, setBlank] = useState(false);
  // Nothing to show yet (no reviews, no dates…): the drawing instead of an empty frame.
  useEffect(() => {
    if (!seen) return;
    const id = setTimeout(() => setBlank(Boolean(ref.current?.querySelector("[data-empty]"))), 1500);
    return () => clearTimeout(id);
  }, [seen]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { rootMargin: "200px" });
    io.observe(el);
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => {
      io.disconnect();
      ro.disconnect();
    };
  }, []);
  const base = 1100;
  return (
    <div ref={ref} aria-hidden className={cx("pointer-events-none relative w-full select-none overflow-hidden rounded-xl bg-white ring-1 ring-black/5 dark:bg-neutral-900", h)}>
      {block.type === "float" || !seen || !w || blank ? (
        <div className="p-2"><Sketch s={fallback} /></div>
      ) : (
        <div className="absolute left-0 top-0 origin-top-left" style={{ width: base, transform: `scale(${w / base})` }} inert>
          <BlockView block={{ ...block, space: "s" }} preview />
        </div>
      )}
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

type ItemField = { k: keyof BlockItem; label: string; kind?: "area" | "url" | "image" | "check" };
const ITEMS: Partial<Record<BlockType, ItemField[]>> = {
  faq: [{ k: "q", label: "q" }, { k: "a", label: "a", kind: "area" }],
  partner: [{ k: "name", label: "name" }, { k: "text", label: "text", kind: "area" }, { k: "url", label: "url", kind: "url" }, { k: "logo", label: "logo", kind: "image" }],
  gallery: [{ k: "logo", label: "photo", kind: "image" }, { k: "caption", label: "caption" }],
  stats: [{ k: "value", label: "value" }, { k: "name", label: "legend" }],
  quiz: [{ k: "name", label: "answer" }, { k: "text", label: "advice", kind: "area" }, { k: "url", label: "link", kind: "url" }],
  team: [{ k: "logo", label: "photo", kind: "image" }, { k: "name", label: "name" }, { k: "role", label: "role" }, { k: "text", label: "text", kind: "area" }],
  steps: [{ k: "name", label: "step" }, { k: "text", label: "text", kind: "area" }, { k: "logo", label: "photo", kind: "image" }],
  pricing: [{ k: "name", label: "plan" }, { k: "price", label: "price" }, { k: "features", label: "features", kind: "area" }, { k: "url", label: "link", kind: "url" }, { k: "featured", label: "featured", kind: "check" }],
};
/** Ready-made sets of sections (a whole part of a page in one click, then everything can be changed). */
const TEMPLATES: { name: string; blocks: Partial<Block>[] }[] = [
  { name: "Fêtes : cartes cadeaux", blocks: [
    { type: "promo", layout: "season", season: "snow", kicker: "Pour les fêtes", title: "Offrez un moment de bien-être", text: "Une carte cadeau valable un an, à imprimer ou à envoyer le jour de votre choix.", label: "Offrir une carte", to: "/offrir" },
    { type: "steps", layout: "line", title: "Comment ça marche", items: [{ name: "Choisissez un montant ou un soin" }, { name: "Ajoutez un petit mot" }, { name: "Elle part par email, le jour voulu" }] },
  ] },
  { name: "Lancement d'un atelier", blocks: [
    { type: "text", layout: "overlay", kicker: "Nouveau", title: "Un nouvel atelier", text: "Présentez l'atelier en quelques phrases : pour qui, ce qu'on y vit, ce qu'on en retire." },
    { type: "dates", layout: "tickets", title: "Prochaines dates", limit: 4 },
    { type: "faq", layout: "accordion", title: "Questions fréquentes", items: [{ q: "Faut-il une expérience ?", a: "Non, l'atelier est ouvert à tous." }, { q: "Que faut-il apporter ?", a: "Une tenue confortable et de quoi noter." }] },
    { type: "cta", layout: "giant", title: "Je réserve ma place", label: "Réserver", to: "/" },
  ] },
  { name: "À propos", blocks: [
    { type: "text", layout: "organic", title: "Ce qui m'anime", text: "Votre histoire, votre approche, ce que vous souhaitez apporter." },
    { type: "stats", layout: "row", items: [{ value: "15", name: "ans d'expérience" }, { value: "800", name: "personnes accompagnées" }] },
    { type: "reviews", layout: "quote", title: "Ils en parlent" },
  ] },
  { name: "Accueil qui donne envie de réserver", blocks: [
    { type: "services", layout: "bento", title: "À découvrir", limit: 4 },
    { type: "reviews", layout: "marquee", title: "Ils en parlent" },
    { type: "cta", layout: "big", title: "Envie de commencer ?", label: "Prendre rendez-vous", to: "/" },
  ] },
];
/** The layout recommended for the site's style for a kind of brick (so a ready-made page fits the site). */
function recoLayout(type: BlockType, style: Style, prefer?: string) {
  const def = CATALOG.find((c) => c.type === type)!;
  const pref = prefer ? def.layouts.find((l) => l.id === prefer) : undefined;
  if (pref && pref.styles.includes(style)) return pref.id;
  return (def.layouts.find((l) => l.styles.includes(style)) ?? pref ?? def.layouts[0]).id;
}
type PageModel = { id: string; name: string; desc: string; styles: Style[]; needsCategory?: boolean; make: (o: { title: string; category?: string }) => Partial<Block>[] };
const CTA = (title = "Envie d'en savoir plus ?"): Partial<Block> => ({ type: "cta", title, label: "Me contacter", to: "/contact" });
/** Ready-made pages: each one a set of sections whose layouts follow the site's style. */
const PAGE_MODELS: PageModel[] = [
  { id: "blank", name: "Page vide", desc: "Vous ajoutez vos sections une à une", styles: ["epure", "moderne", "chaleureux"], make: () => [] },
  { id: "catalog", name: "Prestations ou produits", desc: "Une catégorie, présentée joliment, toujours à jour", styles: ["epure", "moderne", "chaleureux"], needsCategory: true, make: ({ category }) => [{ type: "services", category, limit: 60 }, { type: "products", layout: "cards", category, limit: 60 }, CTA("Une question avant de choisir ?")] },
  { id: "service", name: "Présenter un soin ou un service", desc: "Pour qui, déroulement, tarifs, avis, questions", styles: ["chaleureux", "epure", "moderne"], make: ({ title }) => [
    { type: "text", layout: "sticky", title, text: "À qui s'adresse ce soin, ce qu'il apporte, comment vous vous sentirez après." },
    { type: "steps", title: "Comment se passe une séance", items: [{ name: "Accueil", text: "On fait le point ensemble." }, { name: "Le soin", text: "Un moment pour vous." }, { name: "Après", text: "Conseils pour prolonger les bienfaits." }] },
    { type: "pricing", title: "Tarifs", items: [{ name: "Séance", price: "60 €", features: "1 h\nAu cabinet ou à distance", url: "/" }, { name: "Forfait 3 séances", price: "160 €", features: "Suivi entre les séances", url: "/", featured: true }] },
    { type: "reviews", title: "Ils l'ont vécu" },
    { type: "faq", title: "Questions fréquentes", items: [{ q: "Combien de séances faut-il ?", a: "Cela dépend de chacun : nous en parlons à la première séance." }] },
    { type: "cta", title: "Réserver ma séance", label: "Prendre rendez-vous", to: "/" },
  ] },
  { id: "event", name: "Atelier ou événement", desc: "Programme, dates et places, questions, inscription", styles: ["moderne", "chaleureux"], make: ({ title }) => [
    { type: "text", layout: "overlay", kicker: "Atelier", title, text: "Ce que vous allez vivre, pour qui, ce que vous emportez." },
    { type: "dates", title: "Prochaines dates", limit: 6 },
    { type: "steps", title: "Le programme", items: [{ name: "Matin" }, { name: "Après-midi" }, { name: "Clôture" }] },
    { type: "faq", title: "Bon à savoir", items: [{ q: "Que faut-il apporter ?", a: "Une tenue confortable et de quoi noter." }] },
    { type: "cta", layout: "giant", title: "Je réserve ma place", label: "Réserver", to: "/" },
  ] },
  { id: "about", name: "À propos", desc: "Votre histoire, vos chiffres, vos valeurs", styles: ["chaleureux", "epure"], make: () => [
    { type: "text", layout: "organic", title: "Ce qui m'anime", text: "Votre histoire, votre approche, ce que vous souhaitez apporter." },
    { type: "stats", items: [{ value: "15", name: "ans d'expérience" }, { value: "800", name: "personnes accompagnées" }] },
    { type: "steps", layout: "vertical", title: "Mon parcours", items: [{ name: "Les débuts" }, { name: "Les formations" }, { name: "Aujourd'hui" }] },
    { type: "reviews", title: "Ils en parlent" },
    CTA("Faisons connaissance"),
  ] },
  { id: "contact", name: "Contact et accès", desc: "Formulaire, coordonnées, carte, horaires", styles: ["epure", "moderne", "chaleureux"], make: () => [
    { type: "contact", title: "Une question ?", text: "Écrivez-moi, je réponds rapidement." },
    { type: "map", title: "Où me trouver", url: "" },
    { type: "faq", title: "Questions fréquentes", items: [{ q: "Y a-t-il un parking ?", a: "Oui, juste devant." }] },
  ] },
  { id: "gifts", name: "Fêtes et cartes cadeaux", desc: "Une période festive, à programmer", styles: ["chaleureux", "moderne"], make: () => [
    { type: "promo", layout: "season", season: "snow", kicker: "Pour les fêtes", title: "Offrez un moment de bien-être", text: "Une carte cadeau valable un an, à imprimer ou à envoyer le jour de votre choix.", label: "Offrir une carte", to: "/offrir" },
    { type: "steps", title: "Comment ça marche", items: [{ name: "Choisissez un montant ou un soin" }, { name: "Ajoutez un petit mot" }, { name: "Elle part par email, le jour voulu" }] },
    { type: "faq", title: "Questions", items: [{ q: "Combien de temps est-elle valable ?", a: "Un an à partir de l'achat." }] },
  ] },
  { id: "launch", name: "Nouveauté ou lancement", desc: "Compte à rebours, présentation, inscription", styles: ["moderne", "chaleureux"], make: ({ title }) => [
    { type: "promo", layout: "card3d", kicker: "Nouveau", title, text: "Annoncez la nouveauté en une phrase.", label: "Découvrir", to: "/" },
    { type: "text", title: "Pourquoi c'est pour vous", text: "Les bénéfices, concrètement." },
    { type: "newsletter", title: "Être prévenu(e) en premier" },
  ] },
  { id: "landing", name: "Page de vente d'une offre", desc: "Tout pour convaincre et réserver", styles: ["moderne", "epure"], make: ({ title }) => [
    { type: "text", layout: "overlay", kicker: "Offre", title, text: "La promesse de l'offre en une ou deux phrases." },
    { type: "stats", items: [{ value: "95 %", name: "de personnes satisfaites" }, { value: "3", name: "séances en moyenne" }] },
    { type: "steps", title: "Comment ça marche", items: [{ name: "Je réserve" }, { name: "On se voit" }, { name: "Je ressens les effets" }] },
    { type: "pricing", title: "Formules", items: [{ name: "Découverte", price: "60 €", features: "1 séance", url: "/" }, { name: "Accompagnement", price: "160 €", features: "3 séances\nSuivi", url: "/", featured: true }] },
    { type: "reviews", layout: "marquee", title: "Ils l'ont fait" },
    { type: "faq", title: "Vos questions", items: [{ q: "Et si ça ne me convient pas ?", a: "Parlons-en : on ajuste ensemble." }] },
    { type: "cta", title: "On commence ?", label: "Prendre rendez-vous", to: "/" },
  ] },
  { id: "pricing", name: "Tarifs", desc: "Formules claires et questions", styles: ["epure", "moderne"], make: () => [
    { type: "pricing", title: "Tarifs", items: [{ name: "Séance", price: "60 €", features: "1 h", url: "/" }, { name: "Forfait", price: "160 €", features: "3 séances", url: "/", featured: true }, { name: "Suivi", price: "220 €", features: "5 séances", url: "/" }] },
    { type: "faq", title: "Questions sur les tarifs", items: [{ q: "Quels moyens de paiement ?", a: "Carte, virement ou sur place." }] },
    CTA(),
  ] },
  { id: "gallery", name: "Galerie ou réalisations", desc: "Vos photos en grand", styles: ["moderne", "chaleureux", "epure"], make: ({ title }) => [{ type: "text", layout: "center", title, text: "Quelques mots pour présenter ces images." }, { type: "gallery", items: [] }, CTA()] },
  { id: "reviews", name: "Avis et témoignages", desc: "Ce que disent vos clients", styles: ["chaleureux", "moderne"], make: () => [{ type: "reviews", layout: "wall", title: "Ils en parlent", limit: 30 }, { type: "stats", items: [{ value: "4,9/5", name: "note moyenne" }] }, CTA("À votre tour ?")] },
  { id: "faq", name: "Questions fréquentes", desc: "Toutes les réponses au même endroit", styles: ["epure", "moderne"], make: () => [{ type: "faq", layout: "twocol", title: "Questions fréquentes", items: [{ q: "Une question ?", a: "Sa réponse." }] }, { type: "contact", layout: "simple", title: "Votre question n'y est pas ?" }] },
  { id: "guide", name: "Quel soin est fait pour moi ?", desc: "Aider à choisir, puis réserver", styles: ["chaleureux", "moderne"], make: () => [
    { type: "quiz", title: "Quel soin est fait pour moi ?", items: [{ name: "J'ai besoin de me détendre", text: "Un soin énergétique vous aidera à relâcher les tensions.", url: "/" }, { name: "Je veux comprendre ce que je vis", text: "Une consultation pour faire le point.", url: "/" }] },
    { type: "services", title: "Tous les soins", limit: 6 },
  ] },
  { id: "team", name: "Équipe", desc: "Les personnes derrière le projet", styles: ["epure", "chaleureux"], make: () => [{ type: "team", title: "L'équipe", items: [{ name: "Prénom Nom", role: "Rôle" }] }, CTA()] },
  { id: "partners", name: "Partenaires", desc: "Sites amis et collaborations", styles: ["epure", "moderne"], make: () => [{ type: "partner", layout: "grid", title: "Nos partenaires", items: [{ name: "Partenaire", url: "https://" }] }] },
  { id: "news", name: "Actualités", desc: "Derniers articles et newsletter", styles: ["epure", "moderne"], make: () => [{ type: "posts", layout: "magazine", title: "Actualités", limit: 7 }, { type: "newsletter", title: "Recevoir les nouvelles" }] },
  { id: "videos", name: "Vidéos", desc: "Votre chaîne YouTube", styles: ["moderne"], make: () => [{ type: "video", layout: "feature", title: "Mes vidéos", limit: 7, url: "" }, { type: "newsletter", title: "Ne rien manquer" }] },
  { id: "shop", name: "Boutique", desc: "Vos produits, avec panier", styles: ["moderne", "epure", "chaleureux"], make: () => [{ type: "products", title: "La boutique", limit: 24 }] },
];
/** The ready-made pages, recommended first for the site's style. */
export function pageModels() {
  const style = siteStyle();
  return PAGE_MODELS.map((m) => ({ id: m.id, name: m.name, desc: m.desc, reco: m.styles.includes(style) && m.id !== "blank", needsCategory: m.needsCategory }));
}
/** The sections of a ready-made page (layouts recommended for the site's style), as « page.<slug>.sections ». */
export function pagePlan(id: string, o: { title: string; category?: string }): { order: string[]; custom: Record<string, Block> } {
  const style = siteStyle();
  const m = PAGE_MODELS.find((x) => x.id === id) ?? PAGE_MODELS[0];
  const list = m.make(o).map((x) => ({ space: "m", ...x, layout: recoLayout(x.type!, style, x.layout), id: newId() }) as Block);
  return { order: list.map((b) => b.id), custom: Object.fromEntries(list.map((b) => [b.id, b])) };
}

/** Names of the ready-made sets (also used to start a whole new page). */
export const TEMPLATE_NAMES = TEMPLATES.map((x) => x.name);
/** The sections of a ready-made set, ready to save as a page's « <page>.sections » (order + bricks). */
export function templatePlan(name: string): { order: string[]; custom: Record<string, Block> } {
  const list = (TEMPLATES.find((x) => x.name === name)?.blocks ?? []).map((x) => ({ space: "m", ...x, id: newId() }) as Block);
  return { order: list.map((b) => b.id), custom: Object.fromEntries(list.map((b) => [b.id, b])) };
}
const newId = () => "b" + Math.random().toString(36).slice(2, 9);

/**
 * Adds or edits a brick: kind (new one), layout (recommended first, as small drawings), content linked to the site's
 * data, look (background, edge, spacing) and dates. onSave gets the brick and its dates.
 */
export function BlockStudio({ open, block, when, onClose, onSave, onSaveMany, original, own, typeLocked }: { open: boolean; block: Block | null; when?: When; onClose: () => void; onSave: (b: Block, w: When | undefined) => void; onSaveMany?: (list: Block[]) => void; /** An original section of the page: its own design is the « D'origine » layout. */ original?: boolean; /** In its own design: the fields that change the page itself (the others are touched on the page). */ own?: string[]; /** Filled by the offers, the calendar or a form: its kind does not change. */ typeLocked?: boolean }) {
  const t = useW();
  const { lang, get, save } = useContent();
  const models = (Array.isArray(get("blocks.models")) ? get("blocks.models") : []) as { name: string; block: Block }[];
  const [b, setB] = useState<Block | null>(block);
  const [w, setW] = useState<When | undefined>(when);
  const [allLayouts, setAllLayouts] = useState(false);
  const [tabOf, setTabOf] = useState<"text" | "look" | "type" | null>(null);
  const [styleOf, setStyleOf] = useState<string | null>(null);
  // What was there when the window opened (or when the kind was picked): closing with changes asks first.
  const base = useRef("");
  const now = b ? JSON.stringify([b, w]) : "";
  if (!b) base.current = "";
  else if (!base.current) base.current = now;
  const changed = open && Boolean(b) && now !== base.current;
  useUnsaved(changed);
  const leave = async () => {
    if (!changed || (await canLeave())) onClose();
  };
  useEffect(() => {
    if (open) {
      base.current = block ? JSON.stringify([block, when]) : "";
      setB(block);
      setW(when);
      setAllLayouts(false);
      setTabOf(null);
      setStyleOf(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const style = useMemo(siteStyle, [open]);
  const shownItems = useShownItems(b);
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
        <p className="mb-3 text-xl font-semibold">{t("choose")}</p>
        <div className="space-y-6 pb-2">
          {GROUPS.map(([g, types]) => (
            <section key={g} className="space-y-2.5">
              <p className="font-semibold">{t(g)}</p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {types.map((type) => {
                  const c = CATALOG.find((x) => x.type === type);
                  if (!c) return null;
                  const first = c.layouts.find((l) => l.styles.includes(style)) ?? c.layouts[0];
                  return (
                    <button key={c.type} type="button" onClick={() => setB({ id: "b" + Math.random().toString(36).slice(2, 9), type: c.type, layout: first.id, space: "m", ...c.make() } as Block)} className="flex flex-col gap-2 rounded-2xl border border-black/10 p-2 text-left transition hover:border-[var(--brand)] dark:border-white/15">
                      <LivePreview block={{ id: "p-" + c.type, type: c.type, layout: first.id, ...c.make() } as Block} fallback={first.sketch} h="h-24" />
                      <span className="px-1 pb-1"><span className="block text-sm font-semibold leading-snug">{t("t_" + c.type)}</span><span className="block text-xs opacity-70">{t("d_" + c.type)}</span></span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
        {models.length > 0 && (
          <div className="mt-6 space-y-2">
            <p className="text-sm font-semibold">{t("mine")}</p>
            <div className="flex flex-wrap gap-2">{models.map((m, i) => <button key={i} type="button" className={chip(false)} onClick={() => setB({ ...m.block, id: newId() })}>{m.name}</button>)}</div>
          </div>
        )}
        {onSaveMany && (
          <div className="mt-6 space-y-2">
            <p className="text-sm font-semibold">{t("templates")}</p>
            <div className="flex flex-wrap gap-2">{TEMPLATES.map((m) => <button key={m.name} type="button" className={chip(false)} onClick={() => onSaveMany(m.blocks.map((x) => ({ space: "m", ...x, id: newId() }) as Block))}>{m.name}</button>)}</div>
          </div>
        )}
      </Sheet>
    );
  const def0 = CATALOG.find((c) => c.type === b.type)!;
  const def = original ? { ...def0, layouts: [{ id: "original", label: t("originalLayout"), styles: ["epure", "moderne", "chaleureux"] as Style[], sketch: "original" }, ...def0.layouts] } : def0;
  const reco = def.layouts.filter((l) => l.styles.includes(style));
  const shown = allLayouts || reco.length === def.layouts.length ? def.layouts : reco.length ? reco : def.layouts;
  const items = (main ? b.items : b.i18n?.[lang]?.items ?? b.items) ?? [];
  const setItems = (list: BlockItem[]) => (main ? set({ items: list }) : set({ i18n: { ...b.i18n, [lang]: { ...b.i18n?.[lang], items: list } } }));
  const h = "text-sm font-semibold";
  // In its own design, a section shows the texts of the page: only the fields linked to them are offered here.
  const asPage = b.layout === "original";
  const can = (k: string) => !asPage || Boolean(own?.includes(k));
  // Changed: its texts first; just added, or filled from elsewhere: its look first.
  const textFirst = Boolean(block) && !["services", "products", "categories", "dates", "reviews", "posts"].includes(b.type) && (!asPage || Boolean(own?.length));
  const tab = tabOf ?? (textFirst ? "text" : "look");
  const aa = (k: string) => <button type="button" aria-expanded={styleOf === k} aria-label={`${t("styleOf")} (${k})`} className={chip(styleOf === k || Boolean(b.st?.[k])) + " font-semibold"} onClick={() => setStyleOf(styleOf === k ? null : k)}>Aa</button>;
  const look = (k: string, more: { button?: boolean; light?: boolean; noAlign?: boolean } = {}) => styleOf === k && (
    <div className="rounded-2xl border border-black/10 p-3 dark:border-white/15"><StyleEditor value={b.st?.[k] ?? {}} onChange={(v) => set({ st: withStyle(b.st, k, v) })} lang={lang} anchor={null} {...more} /></div>
  );
  const styled = (k: string, label: string, input: ReactNode, more?: { button?: boolean }) => (
    <div className="space-y-2">
      <div className="flex items-end gap-2"><div className="min-w-0 flex-1"><Label text={label}>{input}</Label></div>{aa(k)}</div>
      {look(k, more)}
    </div>
  );
  return (
    <Sheet open={open} onClose={() => void leave()} title={t("t_" + b.type)} wide>
      <div className="flex flex-col gap-6 pb-2">
        <div className="flex flex-wrap gap-1.5" role="tablist">
          {(["text", "look", ...(typeLocked || b.type === "float" ? [] : ["type"])] as ("text" | "look" | "type")[]).map((x) => (
            <button key={x} type="button" role="tab" aria-selected={tab === x} className={cx(chip(tab === x), "min-h-11 font-medium")} onClick={() => setTabOf(x)}>{t(x === "text" ? "tabText" : x === "look" ? "tabLook" : "tabType")}</button>
          ))}
        </div>
        {tab === "type" && (
          <section className="space-y-5">
            <p className="text-sm opacity-75">{t("typeHint")}</p>
            {GROUPS.map(([g, types]) => (
              <div key={g} className="space-y-2.5">
                <p className={h}>{t(g)}</p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {types.filter((x) => x === b.type || (x !== "float" && x !== "hero")).map((x) => {
                    const next = changeType(b, x, style, shownItems);
                    return (
                      <button key={x} type="button" aria-pressed={x === b.type} onClick={() => { if (x === b.type) return; setB(next); setStyleOf(null); setAllLayouts(false); setTabOf(["gallery", "video", "embed", "partner"].includes(x) && !b.was?.[x] ? "text" : "look"); }} className={cx("flex flex-col gap-2 rounded-2xl border p-2 text-left transition", x === b.type ? "border-[var(--brand)] ring-2 ring-[var(--brand)]" : "border-black/10 hover:border-[var(--brand)] dark:border-white/15")}>
                        <LivePreview block={{ ...next, id: "k-" + x, layout: next.layout === "original" ? recoLayout(x, style) : next.layout }} fallback={CATALOG.find((c) => c.type === x)!.layouts[0].sketch} h="h-24" />
                        <span className="px-1 pb-1"><span className="block text-sm font-semibold leading-snug">{t("t_" + x)}{x === b.type && ` (${t("current")})`}</span><span className="block text-xs opacity-70">{t("d_" + x)}</span></span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>
        )}
        {tab === "look" && <section className="space-y-2">
          <p className={h}>{t("layout")} {!allLayouts && reco.length < def.layouts.length && <span className="ml-1 rounded-full bg-[var(--brand)]/10 px-2 py-0.5 text-xs font-medium text-[var(--brand)]">{t("reco")}</span>}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {shown.map((l) => (
              <button key={l.id} type="button" onClick={() => set({ layout: l.id })} aria-pressed={b.layout === l.id} className={cx("space-y-2 rounded-2xl border p-2.5 text-left text-xs transition", b.layout === l.id ? "border-[var(--brand)] ring-2 ring-[var(--brand)]" : "border-black/10 dark:border-white/15")}>
                {l.id === "original" ? <Sketch s={l.sketch} /> : <LivePreview block={{ ...b, id: "p-" + l.id, layout: l.id }} fallback={l.sketch} />}
                <span className="block font-medium leading-snug">{l.label}</span>
              </button>
            ))}
          </div>
          {reco.length < def.layouts.length && <button type="button" className="text-sm font-medium text-[var(--brand)]" onClick={() => setAllLayouts((x) => !x)}>{allLayouts ? t("reco") : t("all")} ({def.layouts.length})</button>}
        </section>}

        {tab === "text" && <section className="space-y-3">
          {can("kicker") && styled("kicker", t("kicker"), <input className={field} value={tx("kicker")} onChange={(e) => setTx("kicker", e.target.value)} />)}
          {can("title") && styled("title", t("title"), <input className={field} value={tx("title")} onChange={(e) => setTx("title", e.target.value)} />)}
          {can("text") && styled("text", b.type === "map" ? t("hoursText") : t("text"), <RichTextarea label={t("text")} rows={5} value={tx("text")} onChange={(v) => setTx("text", v)} />)}
          {asPage && <p className="rounded-xl bg-[var(--brand)]/10 p-3 text-sm">{t("pageOwn")}</p>}
          {can("image") && ["text", "promo", "partner", "newsletter", "hero"].includes(b.type) && main && <ImageField label={t("image")} value={b.image} onChange={(v) => set({ image: v })} />}
          {!asPage && main && b.image && ["text", "promo", "partner", "newsletter", "hero"].includes(b.type) && !["overlay", "tall", "full"].includes(b.layout) && <ShapePicker value={b.shape} onChange={(v) => set({ shape: v })} />}
          {["text", "promo", "partner", "hero"].includes(b.type) && b.image && FLIP.includes(b.layout) && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(b.flip)} onChange={(e) => set({ flip: e.target.checked })} /> {t("flip")}</label>}
          {!asPage && (b.type === "services" || b.type === "dates") && main && (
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
          {!asPage && b.type === "categories" && main && (
            <div className="space-y-2">
              <span className="text-xs font-medium opacity-70">{t("whichCats")}</span>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" className={chip(!b.ids?.length)} onClick={() => set({ ids: undefined })}>{t("sourceAll")}</button>
                {cats.filter((c) => c.is_published).map((c) => {
                  const on = Boolean(b.ids?.includes(c.key));
                  return <button key={c.key} type="button" className={chip(on)} onClick={() => set({ ids: on ? b.ids!.filter((x) => x !== c.key) : [...(b.ids ?? []), c.key] })}>{on ? "✓ " : ""}{c.label}</button>;
                })}
              </div>
              <p className="text-xs opacity-60">{t("pageHint")}</p>
            </div>
          )}
          {!asPage && ["services", "dates", "reviews", "video", "categories", "posts", "products"].includes(b.type) && main && <Label text={t("limit")}><input type="number" min={1} max={24} className={field + " w-28"} value={b.limit ?? ""} onChange={(e) => set({ limit: Number(e.target.value) || undefined })} /></Label>}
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
          {!asPage && ITEMS[b.type] && (
            <div className="space-y-2">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-xs font-medium opacity-70">{t("styleOf")} :</span>
                  {ITEMS[b.type]!.filter((f) => !f.kind || f.kind === "area").map((f) => <button key={f.k} type="button" aria-expanded={styleOf === "items." + f.k} className={chip(styleOf === "items." + f.k || Boolean(b.st?.["items." + f.k]))} onClick={() => setStyleOf(styleOf === "items." + f.k ? null : "items." + f.k)}>Aa {t(f.label)}</button>)}
                </div>
                {ITEMS[b.type]!.map((f) => <div key={f.k}>{look("items." + f.k)}</div>)}
              </div>
              {items.map((x, i) => (
                <div key={i} className="space-y-2 rounded-xl border border-black/10 p-3 dark:border-white/15">
                  {ITEMS[b.type]!.map((f) => {
                    const upd = (v: unknown) => setItems(items.map((y, k) => (k === i ? { ...y, [f.k]: v } : y)));
                    if (f.kind === "image") return main ? <ImageField key={f.k} label={t(f.label)} aspect={b.type === "partner" ? 2 : b.type === "team" ? 3 / 4 : 4 / 3} value={x[f.k] as string | undefined} onChange={upd} /> : null;
                    if (f.kind === "check") return main ? <label key={f.k} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={Boolean(x[f.k])} onChange={(e) => upd(e.target.checked)} /> {t(f.label)}</label> : null;
                    if (f.kind === "url" && !main) return null;
                    return f.kind === "area" ? (
                      f.k === "features" ? <textarea key={f.k} className={field + " min-h-20"} placeholder={t(f.label)} aria-label={t(f.label)} value={(x[f.k] as string) ?? ""} onChange={(e) => upd(e.target.value)} /> : <RichTextarea key={f.k} label={t(f.label)} placeholder={t(f.label)} rows={3} value={(x[f.k] as string) ?? ""} onChange={upd} />
                    ) : (
                      <input key={f.k} className={field} inputMode={f.kind === "url" ? "url" : undefined} placeholder={f.kind === "url" ? "/page ou https://…" : t(f.label)} aria-label={t(f.label)} list={f.kind === "url" ? "usin-pages" : undefined} value={(x[f.k] as string) ?? ""} onChange={(e) => upd(e.target.value)} />
                    );
                  })}
                  {main && (
                    <div className="flex gap-2 text-sm">
                      <button type="button" disabled={!i} className="disabled:opacity-30" onClick={() => { const l = [...items]; [l[i - 1], l[i]] = [l[i], l[i - 1]]; setItems(l); }}>↑</button>
                      <button type="button" disabled={i === items.length - 1} className="disabled:opacity-30" onClick={() => { const l = [...items]; [l[i + 1], l[i]] = [l[i], l[i + 1]]; setItems(l); }}>↓</button>
                      <button type="button" className="ml-auto text-red-600" onClick={() => setItems(items.filter((_, k) => k !== i))}>{t("remove")}</button>
                    </div>
                  )}
                </div>
              ))}
              {main && <button type="button" className={chip(false)} onClick={() => setItems([...items, {}])}>+ {t("addItem")}</button>}
            </div>
          )}
          {b.type === "contact" && ["hours", "split"].includes(b.layout) && (
            styled("note", t("hoursText"), <textarea className={field + " min-h-20"} value={tx("note")} onChange={(e) => setTx("note", e.target.value)} />)
          )}
          {b.type === "text" && b.layout === "portrait" && (
            styled("note", t("signature"), <input className={field} value={tx("note")} onChange={(e) => setTx("note", e.target.value)} />)
          )}
          {!asPage && b.type === "map" && main && (
            <Label text={t("address")}><input className={field} autoComplete="street-address" value={b.url ?? ""} onChange={(e) => set({ url: e.target.value })} /></Label>
          )}
          {(can("label") || can("label2")) && !["faq", "map", "newsletter", "gallery", "team", "stats", "contact"].includes(b.type) && (
            <div className="grid gap-3 sm:grid-cols-2">
              {can("label") && styled("label", t("button"), <input className={field} value={tx("label")} onChange={(e) => setTx("label", e.target.value)} />, { button: true })}
              {can("label") && main && <Label text={t("link")}><input className={field} placeholder="/offrir" list="usin-pages" value={b.to ?? ""} onChange={(e) => set({ to: e.target.value })} /></Label>}
              <datalist id="usin-pages">{cats.filter((c) => c.is_published).map((c) => <option key={c.key} value={categoryUrl(c)}>{c.label}</option>)}{services.map((s) => <option key={s.id} value={serviceUrl(s, cats)}>{s.title}</option>)}</datalist>
              {b.type === "hero" && can("label2") && styled("label2", t("button2"), <input className={field} value={tx("label2")} onChange={(e) => setTx("label2", e.target.value)} />, { button: true })}
              {b.type === "hero" && can("label2") && main && <Label text={t("link2")}><input className={field} list="usin-pages" value={b.to2 ?? ""} onChange={(e) => set({ to2: e.target.value })} /></Label>}
              <p className="text-xs opacity-60 sm:col-span-2">{t("linkHint")}</p>
            </div>
          )}
        </section>}

        {tab === "look" && main && b.layout !== "original" && (
          <section className="space-y-4">
            <p className={h}>{t("look")}</p>
            <div className="flex flex-wrap gap-2">
              {(["", "soft", "gradient", "dots", "grain", "accent", "brand", "dark", "image"] as const).map((k) => (
                <button key={k || "none"} type="button" title={k || t("none")} aria-label={k || t("none")} onClick={() => set({ bg: k || undefined })} className={cx("size-10 rounded-full border-2 shadow-sm", (b.bg ?? "") === k ? "border-neutral-900 ring-2 ring-[var(--brand)] dark:border-white" : "border-white dark:border-neutral-700")}
                  style={k === "" ? { background: "linear-gradient(135deg,#fff 45%,#e11 47%,#e11 53%,#fff 55%)" } : k === "soft" ? { background: "color-mix(in srgb, var(--brand) 12%, white)" } : k === "gradient" ? { background: "linear-gradient(135deg, color-mix(in srgb, var(--brand) 30%, white), color-mix(in srgb, var(--brand-accent, var(--brand)) 40%, white))" } : k === "dots" ? { backgroundImage: "radial-gradient(var(--brand) 1.5px, #fff 1.5px)", backgroundSize: "6px 6px" } : k === "grain" ? { background: "color-mix(in srgb, var(--brand) 8%, #eee)" } : k === "accent" ? { background: "var(--brand-accent, var(--brand))" } : k === "brand" ? { background: "var(--brand)" } : k === "dark" ? { background: "#141414" } : { background: "linear-gradient(#0006,#0006), url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22/>') #888" }}
                >{k === "image" ? <span className="text-xs text-white">▣</span> : null}</button>
              ))}
              <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-sm"><input type="color" aria-label={t("ownBg")} value={b.bgColor ?? "#f3e8ff"} onChange={(e) => set({ bg: "color", bgColor: e.target.value })} className={cx("size-10 cursor-pointer rounded-full border-0 bg-transparent p-0", b.bg === "color" && "ring-2 ring-[var(--brand)]")} /><span className="opacity-70">{t("ownBg")}</span></label>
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
            <div className="flex flex-wrap items-center gap-1.5"><span className="mr-1 text-xs font-medium opacity-70">{t("corners")}</span>{(["", "soft", "square"] as const).map((k) => <button key={k || "a"} type="button" className={chip((b.corners ?? "") === k)} onClick={() => set({ corners: k || undefined })}>{t("co_" + (k || "auto"))}</button>)}</div>
            <div className="space-y-2">
              <div className="flex items-center gap-2"><span className="text-xs font-medium opacity-70">{t("allTexts")}</span>{aa("all")}</div>
              {look("all", { light: true })}
            </div>
          </section>
        )}

        {tab === "look" && <details className="rounded-2xl border border-black/10 p-4 dark:border-white/15" open={Boolean(w)}>
          <summary className="cursor-pointer font-semibold">{t("datesOpt")}</summary>
          <div className="mt-4 space-y-6">
        <section className="space-y-2">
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

          </div>
        </details>}

        {tab !== "type" && <section className="space-y-2">
          <p className={h}>{t("preview")}</p>
          <div className="pointer-events-none max-h-[26rem] overflow-hidden rounded-2xl border border-black/10 dark:border-white/15">
            {b.layout === "original" ? <p className="p-6 text-center text-sm opacity-70">{t("originalHint")}</p> : <div className="origin-top-left scale-[0.6] [width:166.66%]"><BlockView block={b} preview /></div>}
          </div>
        </section>}

        <div className="sticky bottom-[calc(-1rem-env(safe-area-inset-bottom))] z-[5] -mx-1 flex justify-end gap-2 border-t border-black/10 bg-white px-1 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] dark:border-white/15 dark:bg-neutral-900">
          {main && (
            <button type="button" className="mr-auto rounded-xl px-3 py-2 text-sm font-medium text-[var(--brand,#111)]" onClick={async () => {
              const name = window.prompt(t("modelName"), b.title || t("t_" + b.type));
              if (!name) return;
              await save("blocks.models", [...models.filter((m) => m.name !== name), { name, block: { ...b, i18n: undefined } }].slice(-30), { translated: false });
              window.alert(t("modelSaved"));
            }}>{t("saveModel")}</button>
          )}
          <button type="button" className="rounded-xl border px-4 py-2 text-sm" onClick={() => void leave()}>{t("cancel")}</button>
          <button type="button" className="rounded-xl bg-[var(--brand,#111)] px-4 py-2 text-sm font-medium text-white" onClick={() => onSave({ ...b, ...(b.to ? { to: safeLink(b.to) } : {}), ...(b.to2 ? { to2: safeLink(b.to2) } : {}) }, w && (w.from || w.to) ? w : undefined)}>{t("save")}</button>
        </div>
      </div>
    </Sheet>
  );
}
