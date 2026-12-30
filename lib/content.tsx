// Injected by Usin (content engine: texts, images and lists editable with the pencil, data cache, visits). Do not edit.
import { createContext, Fragment, lazy, Suspense, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import type { SupabaseClient, Session } from "@supabase/supabase-js";
import { brand } from "./brand";
import { useI18n, t as translate, languages } from "./i18n";
import { ImageEditor, uploadImage, imageSizeClass, imageFrameRadius, setStockSearch, type StockPhoto } from "./image-editor";
export { imageFrameRadius } from "./image-editor";
import { Sheet } from "./mobile";
import { canLeave, toast, useUnsaved } from "./ui";
import { env } from "./env";

type Settings = Record<string, unknown>;
/** The manager's space of this app (« /gestion » once <SiteShell workspace> is used): the sections link to the right place. */
export const manager = { path: "" };
export type ViewAs = "admin" | "client" | "visitor";

const SETTINGS_CACHE = "usin:settings";
const NO_TRACK = "usin:no-track";
const CONSENT = "cookie-consent";
const VIEW_AS = "usin:view-as";
const TIMEOUT = 8000;

const UI: Record<string, Record<string, string>> = {
  fr: { live: "C'est en ligne", undoLive: "Annuler", change: "Changer", more: "Plus d'actions", hideS: "Masquer", moveS: "Déplacer", fromOwn: "Vous écrivez ce que vous voulez", fromOffers: "Se remplit seule avec vos offres", fromAgenda: "Se remplit seule avec votre agenda", fromReviews: "Se remplit seule avec vos avis", fromPosts: "Se remplit seule avec votre blog", fromInfos: "Reprend vos coordonnées", fromPage: "Touchez un texte ou une image pour le changer", ask: "Que voulez-vous changer ?", goOffers: "Modifier mes offres", goAgenda: "Modifier mon agenda", goReviews: "Voir mes avis", goPosts: "Modifier mes articles", goInfos: "Modifier mes coordonnées", goLook: "Changer la présentation", goLookHint: "La disposition, le titre, les couleurs", goDataHint: "Ce qui est affiché : le même partout sur le site", thisOffer: "Modifier « {x} »", thisOfferHint: "Prix, texte, photo, réservation", openOffer: "Ouvrir sa page", order: "Ordre et sections masquées", save: "Enregistrer", cancel: "Annuler", image: "Changer l'image", list: "Modifier la liste", add: "Ajouter", remove: "Retirer", up: "Monter", down: "Descendre", empty: "Texte à écrire", bg: "Fond de la section", bgPick: "Choisir une image", bgStrength: "Intensité", bgNone: "Retirer le fond", bgHint: "Plus l'intensité est basse, plus l'image est pâle et le texte reste lisible.", ambiance: "Ambiance du site", ambianceHint: "Change d'un coup les polices et l'en-tête ; les sections recommandées suivent l'ambiance. Vos couleurs restent.", headerStyle: "En-tête", header_floating: "Flottant", header_bar: "Barre pleine", header_clean: "Épuré", sections: "Sections de la page", allSections: "Toutes les sections", addHere: "Section ici", editSection: "Modifier cette section", shown: "Affichée", hiddenS: "Masquée", fixedS: "Toujours en haut", sectionsHint: "Changez l'ordre, masquez, programmez des dates, supprimez ou ajoutez vos propres sections.", delOrigAsk: "Supprimer la section « {x} » du site ? Vous pourrez la remettre plus tard depuis « Sections retirées ».", removedS: "Sections retirées", restoreS: "Remettre", addS: "Ajouter une section", editS: "Modifier", dupS: "Dupliquer", delS: "Supprimer", delAsk: "Supprimer la section « {x} » ? Elle ne pourra pas être récupérée. (Pour la retirer un temps, masquez-la ou programmez des dates.)", datesS: "Dates d'affichage", alwaysS: "Toujours", fromS: "Du", toS: "Au", soonS: "Programmée", pastS: "Terminée", mineS: "Ajoutée", style: "Style du site", colorMain: "Couleur principale", colorAccent: "Couleur d'accent", fontTitle: "Police des titres décoratifs", fontText: "Police du texte", reset: "Revenir au style d'origine" },
  en: { live: "It's online", undoLive: "Undo", change: "Change", more: "More actions", hideS: "Hide", moveS: "Move", fromOwn: "You write what you like", fromOffers: "Fills itself with your offers", fromAgenda: "Fills itself with your calendar", fromReviews: "Fills itself with your reviews", fromPosts: "Fills itself with your blog", fromInfos: "Uses your contact details", fromPage: "Tap a text or an image to change it", ask: "What do you want to change?", goOffers: "Edit my offers", goAgenda: "Edit my calendar", goReviews: "See my reviews", goPosts: "Edit my articles", goInfos: "Edit my contact details", goLook: "Change the layout", goLookHint: "Layout, title, colours", goDataHint: "What is shown: the same everywhere on the site", thisOffer: "Edit « {x} »", thisOfferHint: "Price, text, photo, booking", openOffer: "Open its page", order: "Order and hidden sections", save: "Save", cancel: "Cancel", image: "Change image", list: "Edit list", add: "Add", remove: "Remove", up: "Move up", down: "Move down", empty: "Text to write", bg: "Section background", bgPick: "Choose an image", bgStrength: "Intensity", bgNone: "Remove the background", bgHint: "The lower the intensity, the paler the image and the easier the text is to read.", ambiance: "Site mood", ambianceHint: "Changes the fonts and header at once; recommended sections follow the mood. Your colors stay.", headerStyle: "Header", header_floating: "Floating", header_bar: "Full bar", header_clean: "Clean", sections: "Page sections", allSections: "All sections", addHere: "Section here", editSection: "Edit this section", shown: "Shown", hiddenS: "Hidden", fixedS: "Always on top", sectionsHint: "Hide a section or change the order: nothing is deleted, everything can be shown again.", addS: "Add a section", delOrigAsk: "Remove the section « {x} » from the site? You can put it back later from « Removed sections ».", removedS: "Removed sections", restoreS: "Put back", editS: "Edit", dupS: "Duplicate", delS: "Delete", delAsk: "Delete the section « {x} »? It cannot be recovered. (To remove it for a while, hide it or set dates.)", datesS: "Dates", alwaysS: "Always", fromS: "From", toS: "To", soonS: "Scheduled", pastS: "Ended", mineS: "Added", style: "Site style", colorMain: "Main color", colorAccent: "Accent color", fontTitle: "Decorative titles font", fontText: "Text font", reset: "Back to the original style" },
  nl: { live: "Het staat online", undoLive: "Ongedaan maken", change: "Wijzigen", more: "Meer acties", hideS: "Verbergen", moveS: "Verplaatsen", fromOwn: "U schrijft wat u wilt", fromOffers: "Vult zichzelf met uw aanbod", fromAgenda: "Vult zichzelf met uw agenda", fromReviews: "Vult zichzelf met uw reviews", fromPosts: "Vult zichzelf met uw blog", fromInfos: "Gebruikt uw contactgegevens", fromPage: "Tik op een tekst of afbeelding om te wijzigen", ask: "Wat wilt u wijzigen?", goOffers: "Mijn aanbod wijzigen", goAgenda: "Mijn agenda wijzigen", goReviews: "Mijn reviews bekijken", goPosts: "Mijn artikels wijzigen", goInfos: "Mijn gegevens wijzigen", goLook: "De opmaak wijzigen", goLookHint: "Indeling, titel, kleuren", goDataHint: "Wat getoond wordt: overal hetzelfde op de site", thisOffer: "« {x} » wijzigen", thisOfferHint: "Prijs, tekst, foto, reservatie", openOffer: "De pagina openen", order: "Volgorde en verborgen secties", save: "Opslaan", cancel: "Annuleren", image: "Afbeelding wijzigen", list: "Lijst bewerken", add: "Toevoegen", remove: "Verwijderen", up: "Omhoog", down: "Omlaag", empty: "Tekst te schrijven", bg: "Achtergrond van de sectie", bgPick: "Kies een afbeelding", bgStrength: "Intensiteit", bgNone: "Achtergrond verwijderen", bgHint: "Hoe lager de intensiteit, hoe bleker de afbeelding en hoe leesbaarder de tekst.", ambiance: "Sfeer van de site", ambianceHint: "Verandert in één keer de lettertypes en de kop; aanbevolen secties volgen de sfeer. Uw kleuren blijven.", headerStyle: "Kop", header_floating: "Zwevend", header_bar: "Volle balk", header_clean: "Sober", sections: "Secties van de pagina", allSections: "Alle secties", addHere: "Sectie hier", editSection: "Deze sectie wijzigen", shown: "Zichtbaar", hiddenS: "Verborgen", fixedS: "Altijd bovenaan", sectionsHint: "Verberg een sectie of wijzig de volgorde: niets wordt verwijderd, alles kan weer getoond worden.", addS: "Sectie toevoegen", delOrigAsk: "De sectie « {x} » van de site verwijderen? U kunt ze later terugzetten via « Verwijderde secties ».", removedS: "Verwijderde secties", restoreS: "Terugzetten", editS: "Wijzigen", dupS: "Dupliceren", delS: "Verwijderen", delAsk: "De sectie « {x} » verwijderen? Ze kan niet hersteld worden. (Om ze even weg te halen: verberg ze of kies data.)", datesS: "Data", alwaysS: "Altijd", fromS: "Van", toS: "Tot", soonS: "Gepland", pastS: "Beëindigd", mineS: "Toegevoegd", style: "Stijl van de site", colorMain: "Hoofdkleur", colorAccent: "Accentkleur", fontTitle: "Lettertype decoratieve titels", fontText: "Lettertype tekst", reset: "Terug naar de oorspronkelijke stijl" },
  de: { save: "Speichern", cancel: "Abbrechen", image: "Bild ändern", list: "Liste bearbeiten", add: "Hinzufügen", remove: "Entfernen", up: "Nach oben", down: "Nach unten", empty: "Text schreiben", bg: "Hintergrund des Abschnitts", bgPick: "Bild wählen", bgStrength: "Intensität", bgNone: "Hintergrund entfernen", bgHint: "Je geringer die Intensität, desto blasser das Bild und desto besser lesbar der Text.", sections: "Abschnitte der Seite", shown: "Sichtbar", hiddenS: "Ausgeblendet", fixedS: "Immer oben", sectionsHint: "Blenden Sie einen Abschnitt aus oder ändern Sie die Reihenfolge: nichts wird gelöscht, alles kann wieder angezeigt werden.", style: "Stil der Website", colorMain: "Hauptfarbe", colorAccent: "Akzentfarbe", fontTitle: "Schrift der Ziertitel", fontText: "Textschrift", reset: "Zurück zum ursprünglichen Stil" },
  es: { save: "Guardar", cancel: "Cancelar", image: "Cambiar imagen", list: "Editar lista", add: "Añadir", remove: "Quitar", up: "Subir", down: "Bajar", empty: "Texto por escribir", bg: "Fondo de la sección", bgPick: "Elegir una imagen", bgStrength: "Intensidad", bgNone: "Quitar el fondo", bgHint: "Cuanto más baja la intensidad, más pálida la imagen y más legible el texto.", sections: "Secciones de la página", shown: "Visible", hiddenS: "Oculta", fixedS: "Siempre arriba", sectionsHint: "Oculte una sección o cambie el orden: nada se borra, todo puede volver a mostrarse.", style: "Estilo del sitio", colorMain: "Color principal", colorAccent: "Color de acento", fontTitle: "Fuente de los títulos decorativos", fontText: "Fuente del texto", reset: "Volver al estilo original" },
};
const ui = (lang: string, key: string) => (UI[lang] ?? UI.en)[key] ?? UI.en[key];

/** Never waits forever: past the delay, the page keeps what it already shows. */
export function withTimeout<T>(p: PromiseLike<T>, ms = TIMEOUT): Promise<T> {
  return Promise.race([Promise.resolve(p), new Promise<T>((_, reject) => setTimeout(() => reject(new Error("timeout")), ms))]);
}

const isEmpty = (v: unknown) => v === undefined || v === null || v === "";

function initialSettings(): Settings {
  try {
    const published = (window as unknown as { __USIN_SETTINGS__?: Settings }).__USIN_SETTINGS__;
    if (published && typeof published === "object" && Object.keys(published).length) return { ...published };
  } catch {
    // No snapshot: local copy.
  }
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_CACHE) || "null");
    if (saved && typeof saved === "object") return saved as Settings;
  } catch {
    // Storage unavailable.
  }
  return {};
}
const persist = (s: Settings) => {
  try {
    localStorage.setItem(SETTINGS_CACHE, JSON.stringify(s));
  } catch {
    // Not kept for the next visit: still applied.
  }
  // Page titles for Google (./seo) follow the new settings right away.
  setTimeout(() => window.dispatchEvent(new Event("usin:settings")), 0);
};

/** Cookie consent (measurement): read by the visits counter. */
export type Consent = { measure: boolean } | null;
export function getConsent(): Consent {
  try {
    return JSON.parse(localStorage.getItem(CONSENT) || "null") as Consent;
  } catch {
    return null;
  }
}
export function setConsent(c: Consent) {
  try {
    if (c) localStorage.setItem(CONSENT, JSON.stringify(c));
    else localStorage.removeItem(CONSENT);
  } catch {
    // Not remembered.
  }
  window.dispatchEvent(new Event("consent-change"));
}

type ContentCtx = {
  supabase: SupabaseClient | null;
  settings: Settings;
  /** Text / value of a key in the current language (key.<lang>, then the app's translation, then the main language, then the default). */
  get: (key: string) => any;
  /** Same, as text. */
  text: (key: string) => string;
  flag: (key: string) => boolean;
  /** Saves a value (texts in another language than the main one go to key.<lang>). */
  save: (key: string, value: unknown, opts?: { translated?: boolean }) => Promise<void>;
  remove: (key: string) => Promise<void>;
  ready: boolean;
  session: Session | null;
  user: Session["user"] | null;
  realAdmin: boolean;
  isAdmin: boolean;
  viewAs: ViewAs;
  setViewAs: (v: ViewAs) => void;
  editMode: boolean;
  setEditMode: (b: boolean) => void;
  lang: string;
  /** Undo / redo the last changes of edit mode. */
  undo: () => Promise<void>;
  redo: () => Promise<void>;
  canUndo: boolean;
  canRedo: boolean;
};
const Ctx = createContext<ContentCtx | null>(null);

/** The content engine of the app (place it inside <BrowserRouter>, around the whole app). */
/** « a.b.2.c » inside the value of « a » (or « a.b »…): texts stored as one JSON group per section. */
function inGroup(values: Record<string, unknown>, key: string): unknown {
  const parts = key.split(".");
  for (let i = parts.length - 1; i > 0; i--) {
    const group = values[parts.slice(0, i).join(".")];
    if (group === null || typeof group !== "object") continue;
    let v: unknown = group;
    for (const p of parts.slice(i)) v = v !== null && typeof v === "object" ? (v as Record<string, unknown>)[p] : undefined;
    if (v !== undefined) return v;
  }
  return undefined;
}

export function ContentProvider({ supabase, defaults = {}, children }: { supabase: SupabaseClient | null; defaults?: Settings; children: ReactNode }) {
  const { lang } = useI18n();
  const main = languages[0] ?? lang;
  const [settings, setSettings] = useState<Settings>(initialSettings);
  const [ready, setReady] = useState(!supabase);
  const [session, setSession] = useState<Session | null>(null);
  const [realAdmin, setRealAdmin] = useState(false);
  // Every image editor of the app (offers, prices, articles, any page) offers the photo search (Unsplash through Usin).
  useEffect(() => {
    const s = makePhotoSearch(supabase, lang);
    setStockSearch("search" in s && s.search ? (s as Parameters<typeof setStockSearch>[0]) : null);
  }, [supabase, lang]);
  const [viewAs, setViewAsState] = useState<ViewAs>(() => {
    try {
      return (localStorage.getItem(VIEW_AS) as ViewAs) || "admin";
    } catch {
      return "admin";
    }
  });
  const [editMode, setEditModeState] = useState(false);
  // Style chosen by the admin (colors, fonts): applied on top of the design, nothing changes until one is chosen.
  useEffect(() => applyTheme(settings), [settings["theme.brand"], settings["brand_color"], settings["theme.accent"], settings["theme.titleFont"], settings["theme.textFont"], settings["theme.textScale"], settings["theme.ambiance"]]);

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    withTimeout(supabase.from("app_settings").select("key,value"))
      .then(({ data, error }) => {
        if (!alive || error || !Array.isArray(data)) return;
        const next: Settings = {};
        for (const row of data as { key: string; value: unknown }[]) next[row.key] = row.value;
        setSettings(next);
        persist(next);
      })
      .catch(() => undefined)
      .finally(() => alive && setReady(true));
    withTimeout(supabase.auth.getSession())
      .then(({ data }) => alive && setSession(data.session))
      .catch(() => undefined);
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => {
      alive = false;
      data.subscription.unsubscribe();
    };
  }, [supabase]);

  useEffect(() => {
    if (!supabase || !session) {
      setRealAdmin(false);
      return;
    }
    withTimeout(supabase.rpc("is_admin"))
      .then(({ data }) => setRealAdmin(Boolean(data)))
      .catch(() => setRealAdmin(false));
  }, [supabase, session?.user?.id]);

  // An administrator's device never counts in the visits.
  useEffect(() => {
    if (!realAdmin) return;
    try {
      localStorage.setItem(NO_TRACK, "1");
    } catch {
      // Not remembered: their visits are still skipped while signed in.
    }
  }, [realAdmin]);

  const raw = (key: string): unknown => {
    if (lang !== main) {
      const own = settings[`${key}.${lang}`];
      if (!isEmpty(own)) return own;
      const translated = translate(key);
      if (translated !== key) return translated;
    }
    const value = settings[key];
    if (!isEmpty(value)) return value;
    // Older apps keep their texts in groups (home_hero = { title, … }): « home_hero.title » is read inside its group.
    const grouped = inGroup(settings, key);
    if (!isEmpty(grouped)) return grouped;
    if (defaults[key] !== undefined) return defaults[key];
    const groupedDefault = inGroup(defaults, key);
    if (groupedDefault !== undefined) return groupedDefault;
    // A text of the app's translations (section titles…): shown until the admin writes their own.
    const own = translate(key);
    return own !== key ? own : "";
  };
  // Undo / redo of what the manager changes in edit mode (texts, images, sections, pages, menu, style…).
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  type Step = { key: string; before: unknown; existed: boolean };
  const undoStack = useRef<Step[]>([]);
  const redoStack = useRef<Step[]>([]);
  const [, setHistory] = useState(0);
  const snapshot = (key: string): Step => ({ key, before: settingsRef.current[key], existed: key in settingsRef.current });
  const record = (step: Step) => {
    undoStack.current = [...undoStack.current.slice(-49), step];
    redoStack.current = [];
    setHistory((n) => n + 1);
  };
  const rawSave = async (target: string, value: unknown) => {
    setSettings((s) => {
      const next = { ...s, [target]: value };
      persist(next);
      return next;
    });
    if (!supabase) return;
    const { error } = await supabase.from("app_settings").upsert({ key: target, value });
    if (error) throw new Error(error.message);
  };
  const rawRemove = async (target: string) => {
    setSettings((s) => {
      const next = { ...s };
      delete next[target];
      persist(next);
      return next;
    });
    if (!supabase) return;
    const { error } = await supabase.from("app_settings").delete().eq("key", target);
    if (error) throw new Error(error.message);
  };
  const travel = async (from: typeof undoStack, to: typeof undoStack) => {
    const step = from.current[from.current.length - 1];
    if (!step) return;
    from.current = from.current.slice(0, -1);
    to.current = [...to.current, snapshot(step.key)];
    setHistory((n) => n + 1);
    if (step.existed) await rawSave(step.key, step.before);
    else await rawRemove(step.key);
    if (!step.key.match(/\.[a-z]{2}$/)) autoTranslate(step.key);
  };
  // Changed on the site itself: « C'est en ligne », with « Annuler » (texts saved together are undone together).
  const editing = useRef(false);
  const burst = useRef(0);
  const burstTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const undoRef = useRef<() => Promise<void>>(async () => undefined);
  const announceLive = () => {
    if (!editing.current) return;
    burst.current++;
    if (burstTimer.current) clearTimeout(burstTimer.current);
    burstTimer.current = setTimeout(() => {
      const n = burst.current;
      burst.current = 0;
      toast(ui(lang, "live"), "success", { label: ui(lang, "undoLive"), run: async () => { for (let i = 0; i < n; i++) await undoRef.current(); } });
    }, 450);
  };
  const save = async (key: string, value: unknown, opts: { translated?: boolean } = {}) => {
    const target = opts.translated !== false && typeof value === "string" && lang !== main ? `${key}.${lang}` : key;
    record(snapshot(target));
    await rawSave(target, value);
    announceLive();
    if (target === key) autoTranslate(key);
  };
  // A text written in the main language is translated by Usin into the other languages of the app, on its own, a moment after saving.
  const pending = useRef<Set<string>>(new Set());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoTranslate = (key: string) => {
    const base = env.paymentsUrl ? env.paymentsUrl.replace("/api/pay/", "/api/app-notify/") : "";
    if (!base || languages.length < 2 || !supabase) return;
    pending.current.add(key);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const keys = [...pending.current];
      pending.current.clear();
      try {
        const { data } = await supabase.auth.getSession();
        const accessToken = data.session?.access_token;
        if (!accessToken) return;
        await fetch(`${base}/translate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ accessToken, keys }),
          keepalive: true,
        });
        // The translations land a few seconds later: shown without reloading the page.
        for (const wait of [6000, 12000]) {
          setTimeout(async () => {
            const { data: rows } = await supabase.from("app_settings").select("key,value");
            if (!Array.isArray(rows)) return;
            setSettings((s) => {
              const next = { ...s };
              for (const r of rows as { key: string; value: unknown }[]) if (/\.[a-z]{2}$/.test(r.key) || r.key.endsWith(".sections") || r.key === "announce") next[r.key] = r.value;
              persist(next);
              return next;
            });
          }, wait);
        }
      } catch {
        // Translated next time.
      }
    }, 2000);
  };
  const remove = async (key: string) => {
    record(snapshot(key));
    await rawRemove(key);
    announceLive();
  };
  const setViewAs = (v: ViewAs) => {
    try {
      localStorage.setItem(VIEW_AS, v);
    } catch {
      // Not remembered.
    }
    setViewAsState(v);
    if (v !== "admin") setEditModeState(false);
  };
  const isAdmin = realAdmin && viewAs === "admin";
  editing.current = isAdmin && editMode;
  undoRef.current = () => travel(undoStack, redoStack);
  const value: ContentCtx = {
    supabase,
    settings,
    get: raw,
    text: (key) => String(raw(key) ?? ""),
    flag: (key) => String(raw(key)) === "true",
    save,
    remove,
    ready,
    session,
    user: realAdmin && viewAs === "visitor" ? null : (session?.user ?? null),
    realAdmin,
    isAdmin,
    viewAs,
    setViewAs,
    editMode: isAdmin && editMode,
    setEditMode: (b) => setEditModeState(b && realAdmin),
    lang,
    undo: () => travel(undoStack, redoStack),
    redo: () => travel(redoStack, undoStack),
    canUndo: undoStack.current.length > 0,
    canRedo: redoStack.current.length > 0,
  };
  return (
    <Ctx.Provider value={value}>
      <PageViews supabase={supabase} skip={realAdmin} />
      {children}
    </Ctx.Provider>
  );
}

// ------------------------------------------------------------------ style of the site

const PALETTE = ["#4f46e5", "#7c3aed", "#9333ea", "#db2777", "#e11d48", "#ea580c", "#d97706", "#16a34a", "#0d9488", "#0284c7", "#334155", "#111827"];
const ACCENTS = ["#fde68a", "#fbcfe8", "#ddd6fe", "#bfdbfe", "#a7f3d0", "#fed7aa", "#e5e7eb", "#fef3c7"];
const TITLE_FONTS = ["Great Vibes", "Dancing Script", "Playfair Display", "Cormorant Garamond", "Lora", "Montserrat", "Poppins", "Nunito"];
const TEXT_FONTS = ["Inter", "Nunito", "Lato", "Poppins", "Source Sans 3", "Lora", "Merriweather"];
/** Ready-made moods of the whole site (fonts, header): the bricks then recommend the layouts that go with it. */
const AMBIANCES: { id: string; name: string; desc: string; set: Record<string, string> }[] = [
  { id: "epure", name: "Épuré", desc: "Sobre, aéré, élégant", set: { "theme.ambiance": "epure", "theme.titleFont": "Cormorant Garamond", "theme.textFont": "Lato", "theme.header": "clean" } },
  { id: "moderne", name: "Moderne", desc: "Net, dynamique, actuel", set: { "theme.ambiance": "moderne", "theme.titleFont": "Montserrat", "theme.textFont": "Inter", "theme.header": "floating" } },
  { id: "chaleureux", name: "Chaleureux", desc: "Doux, humain, manuscrit", set: { "theme.ambiance": "chaleureux", "theme.titleFont": "Great Vibes", "theme.textFont": "Nunito", "theme.header": "floating" } },
  { id: "elegant", name: "Élégant", desc: "Classique, raffiné", set: { "theme.ambiance": "elegant", "theme.titleFont": "Playfair Display", "theme.textFont": "Source Sans 3", "theme.header": "bar" } },
  { id: "ludique", name: "Ludique", desc: "Joyeux, rond, accessible", set: { "theme.ambiance": "ludique", "theme.titleFont": "Dancing Script", "theme.textFont": "Poppins", "theme.header": "floating" } },
  { id: "nature", name: "Naturel", desc: "Calme, chaleureux, posé", set: { "theme.ambiance": "nature", "theme.titleFont": "Lora", "theme.textFont": "Nunito", "theme.header": "clean" } },
];
const HEX = /^#[0-9a-f]{6}$/i;

function loadFont(name: string) {
  const id = "usin-font-" + name.replace(/\s+/g, "-");
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = "https://fonts.googleapis.com/css2?family=" + encodeURIComponent(name).replace(/%20/g, "+") + ":wght@400;600;700&display=swap";
  document.head.appendChild(link);
}

/** Colors and fonts chosen with « Style du site »: CSS variables --brand, --brand-accent, --font-title, --font-sans. */
function applyTheme(settings: Settings) {
  const root = document.documentElement.style;
  const pick = (k: string) => (typeof settings[k] === "string" ? (settings[k] as string) : "");
  const brandColor = pick("theme.brand") || pick("brand_color");
  if (HEX.test(brandColor)) root.setProperty("--brand", brandColor);
  else root.removeProperty("--brand");
  const accent = pick("theme.accent");
  if (HEX.test(accent)) root.setProperty("--brand-accent", accent);
  else root.removeProperty("--brand-accent");
  const amb = pick("theme.ambiance");
  if (amb) document.documentElement.dataset.ambiance = amb;
  else delete document.documentElement.dataset.ambiance;
  const title = pick("theme.titleFont");
  if (TITLE_FONTS.includes(title)) {
    loadFont(title);
    root.setProperty("--font-title", `'${title}', ${/Vibes|Script/.test(title) ? "cursive" : "serif"}`);
  } else root.removeProperty("--font-title");
  // Size of the whole site's text (like the browser zoom: spacing follows, the layout keeps its proportions).
  const scale = Number(pick("theme.textScale"));
  if ([100, 106, 112].includes(scale) && scale !== 100) document.documentElement.style.fontSize = scale + "%";
  else document.documentElement.style.removeProperty("font-size");
  const text = pick("theme.textFont");
  // The text font wins over the design's own (set on the page, the fields and the buttons).
  let tag = document.getElementById("usin-text-font");
  if (TEXT_FONTS.includes(text)) {
    loadFont(text);
    root.setProperty("--font-sans", `'${text}', ui-sans-serif, system-ui, sans-serif`);
    if (!tag) {
      tag = document.createElement("style");
      tag.id = "usin-text-font";
      document.head.appendChild(tag);
    }
    tag.textContent = "body,button,input,textarea,select{font-family:var(--font-sans)}";
  } else {
    root.removeProperty("--font-sans");
    tag?.remove();
  }
}

/** Panel « Style du site » (edit mode): main and accent colors, fonts, back to the original. */
export function StylePanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { get, save, remove, lang, settings } = useContent();
  // Texts given their own style with the pencil (police, taille, couleur…).
  const styled = Object.keys(settings).filter((k) => k.endsWith(".style"));
  useEffect(() => {
    if (open) [...TITLE_FONTS, ...TEXT_FONTS].forEach(loadFont);
  }, [open]);
  const current = (k: string) => String(get(k) ?? "");
  const set = (k: string, v: string) => save(k, v, { translated: false });
  const swatch = (k: string, c: string) => (
    <button key={c} type="button" aria-label={c} onClick={() => set(k, c)} className={"size-9 rounded-full border-2 shadow " + (current(k).toLowerCase() === c ? "border-neutral-900 dark:border-white" : "border-white")} style={{ background: c }} />
  );
  const fontBtn = (k: string, f: string) => (
    <button key={f} type="button" onClick={() => set(k, f)} className={"rounded-xl border px-3 py-2 text-left text-base " + (current(k) === f ? "border-[var(--brand)] bg-[var(--brand)]/10" : "border-black/10 dark:border-white/15")} style={{ fontFamily: `'${f}'` }}>
      {f}
    </button>
  );
  const h = "text-sm font-semibold";
  return (
    <Sheet open={open} onClose={onClose} title={ui(lang, "style")}>
      <div className="space-y-5 pb-2">
        <div className="space-y-2">
          <p className={h}>{ui(lang, "ambiance")}</p>
          <p className="text-xs opacity-70">{ui(lang, "ambianceHint")}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {AMBIANCES.map((a) => (
              <button key={a.id} type="button" onClick={async () => { for (const [k, v] of Object.entries(a.set)) await set(k, v); }} className={"rounded-2xl border p-3 text-left transition " + (current("theme.ambiance") === a.id ? "border-[var(--brand)] ring-2 ring-[var(--brand)]" : "border-black/10 dark:border-white/15")}>
                <span className="block text-xl leading-tight" style={{ fontFamily: `'${a.set["theme.titleFont"]}'` }}>{a.name}</span>
                <span className="block text-xs opacity-70" style={{ fontFamily: `'${a.set["theme.textFont"]}'` }}>{a.desc}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <p className={h}>{ui(lang, "headerStyle")}</p>
          <div className="grid grid-cols-3 gap-2">
            {(["floating", "bar", "clean"] as const).map((v) => (
              <button key={v} type="button" onClick={() => set("theme.header", v)} className={"rounded-xl border px-3 py-2 text-sm " + ((current("theme.header") || "floating") === v ? "border-[var(--brand)] bg-[var(--brand)]/10" : "border-black/10 dark:border-white/15")}>
                {ui(lang, "header_" + v)}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <p className={h}>{ui(lang, "colorMain")}</p>
          <div className="flex flex-wrap items-center gap-2">
            {PALETTE.map((c) => swatch("theme.brand", c))}
            <input type="color" aria-label={ui(lang, "colorMain")} value={HEX.test(current("theme.brand")) ? current("theme.brand") : "#4f46e5"} onChange={(e) => set("theme.brand", e.target.value)} className="size-9 cursor-pointer rounded-full border-0 bg-transparent p-0" />
          </div>
        </div>
        <div className="space-y-2">
          <p className={h}>{ui(lang, "colorAccent")}</p>
          <div className="flex flex-wrap gap-2">{ACCENTS.map((c) => swatch("theme.accent", c))}</div>
        </div>
        <div className="space-y-2">
          <p className={h}>{ui(lang, "fontTitle")}</p>
          <div className="grid grid-cols-2 gap-2">{TITLE_FONTS.map((f) => fontBtn("theme.titleFont", f))}</div>
        </div>
        <div className="space-y-2">
          <p className={h}>{ui(lang, "fontText")}</p>
          <div className="grid grid-cols-2 gap-2">{TEXT_FONTS.map((f) => fontBtn("theme.textFont", f))}</div>
        </div>
        <div className="space-y-2">
          <p className={h}>{su(lang, "siteSize")}</p>
          <div className="grid grid-cols-3 gap-2">
            {(["100", "106", "112"] as const).map((v, i) => (
              <button key={v} type="button" onClick={() => set("theme.textScale", v)} className={"rounded-xl border px-3 py-2 text-sm " + ((current("theme.textScale") || "100") === v ? "border-[var(--brand)] bg-[var(--brand)]/10" : "border-black/10 dark:border-white/15")}>
                {su(lang, ["sizeNormal", "sizeBig", "sizeBigger"][i])}
              </button>
            ))}
          </div>
          <p className="text-xs opacity-70">{su(lang, "siteSizeHint")}</p>
        </div>
        <button
          type="button"
          className="w-full rounded-xl border px-4 py-2.5 text-sm"
          onClick={async () => {
            for (const k of ["theme.brand", "brand_color", "theme.accent", "theme.titleFont", "theme.textFont", "theme.textScale", "theme.ambiance", "theme.header"]) await remove(k);
          }}
        >
          {ui(lang, "reset")}
        </button>
        {styled.length > 0 && (
          <button
            type="button"
            className="w-full rounded-xl border px-4 py-2.5 text-sm"
            onClick={async () => {
              if (!window.confirm(su(lang, "resetTextsAsk").replace("{n}", String(styled.length)))) return;
              for (const k of styled) await remove(k);
            }}
          >
            {su(lang, "resetTexts")} ({styled.length})
          </button>
        )}
      </div>
    </Sheet>
  );
}

export function useContent(): ContentCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useContent doit être utilisé à l'intérieur de <ContentProvider>.");
  return ctx;
}

/**
 * For the pieces other socle parts show (newsletter, reviews, images…): in an app without the content engine they show
 * their text as written instead of crashing the whole site.
 */
const NO_CONTENT = { text: () => "", get: () => undefined, save: async () => undefined, remove: async () => undefined, editMode: false, lang: "fr", supabase: null } as unknown as ContentCtx;
function useContentSoft(): ContentCtx {
  return useContext(Ctx) ?? NO_CONTENT;
}

// ------------------------------------------------------------------ visits (never the tests)

function testVisit() {
  try {
    if (window.self !== window.top) return true;
  } catch {
    return true;
  }
  const h = window.location.hostname;
  if (h === "localhost" || h === "127.0.0.1" || h.endsWith(".local")) return true;
  try {
    return Boolean(localStorage.getItem(NO_TRACK));
  } catch {
    return false;
  }
}

function PageViews({ supabase, skip }: { supabase: SupabaseClient | null; skip: boolean }) {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!supabase || skip || !getConsent()?.measure || testVisit()) return;
    const timer = setTimeout(() => {
      if (testVisit()) return;
      void Promise.resolve(supabase.from("page_views").insert({ path: pathname.slice(0, 200), referrer: document.referrer ? document.referrer.slice(0, 300) : null })).catch(
        () => undefined,
      );
    }, 1500);
    return () => clearTimeout(timer);
  }, [supabase, skip, pathname]);
  return null;
}

// ------------------------------------------------------------------ data with memory (instant navigation)

type Entry = { data: unknown; at: number };
const cache = new Map<string, Entry>();
const versions = new Map<string, number>();
const listeners = new Map<string, Set<() => void>>();
const emit = (key: string) => listeners.get(key)?.forEach((l) => l());

/** Forgets cached data (after an add / edit / delete): every key starting with the prefix is reloaded. */
export function invalidate(prefix = "") {
  for (const key of [...cache.keys()]) {
    if (key.startsWith(prefix)) {
      cache.delete(key);
      versions.set(key, (versions.get(key) ?? 0) + 1);
      emit(key);
    }
  }
}

/**
 * Data read from the database, kept in memory: a page already visited shows at once, then refreshes quietly.
 * key: a unique name (e.g. "posts" or "post:" + slug). fallback: shown only when the database is not set up or does not
 * answer (never when a table is simply empty: an empty list is shown as empty).
 */
export function useData<T>(
  key: string | null,
  fetcher: () => PromiseLike<{ data: unknown; error: unknown }>,
  opts: { fallback?: T } = {},
): { data: T | undefined; loading: boolean; error: string | null; reload: () => void } {
  const { supabase, lang } = useContent();
  const main = languages[0] ?? lang;
  const hit = key ? cache.get(key) : undefined;
  const [, setTick] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(!hit);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  useEffect(() => {
    if (!key) return;
    const l = () => setTick((n) => n + 1);
    if (!listeners.has(key)) listeners.set(key, new Set());
    listeners.get(key)!.add(l);
    return () => {
      listeners.get(key)?.delete(l);
    };
  }, [key]);

  const load = () => {
    if (!key) return;
    if (!supabase) {
      setLoading(false);
      return;
    }
    let req: PromiseLike<{ data: unknown; error: unknown }>;
    try {
      req = fetcherRef.current();
    } catch (e) {
      setError((e as Error).message);
      setLoading(false);
      return;
    }
    withTimeout(req)
      .then(({ data, error: err }) => {
        if (err) throw err;
        cache.set(key, { data, at: Date.now() });
        setError(null);
        emit(key);
      })
      .catch((e: { message?: string }) => setError(e?.message ?? "Erreur de chargement"))
      .finally(() => setLoading(false));
  };

  const version = key ? (versions.get(key) ?? 0) : 0;
  useEffect(() => {
    load();
    // Loaded on the first display (a cached copy is shown meanwhile), when the key changes and after invalidate().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, supabase, version]);

  const current = key ? cache.get(key) : undefined;
  const raw = current ? current.data : !supabase || error ? opts.fallback : undefined;
  // Rows translated by Usin (column i18n = { en: { title… } }) are shown in the visitor's language.
  const data = useMemo(() => (lang !== main ? localize(raw, lang) : raw), [raw, lang, main]) as T | undefined;
  return { data, loading: !current && loading, error, reload: () => key && invalidate(key) };
}

/**
 * Rows read another way than useData (own cache, a hook of the app…) shown in the visitor's language: their column
 * i18n is applied, like with useData. const posts = useLocalized(rows);
 */
export function useLocalized<T>(value: T): T {
  const { lang } = useContent();
  const main = languages[0] ?? lang;
  return useMemo(() => (lang !== main ? (localize(value, lang) as T) : value), [value, lang, main]);
}

/** Overlays the translated fields of each row (and of the rows nested in it) for the given language. */
function localize(value: unknown, lang: string, depth = 0): unknown {
  if (depth > 4 || !value || typeof value !== "object") return value;
  if (Array.isArray(value)) return value.map((v) => localize(v, lang, depth + 1));
  const row = value as Record<string, unknown>;
  let out: Record<string, unknown> | null = null;
  for (const [k, v] of Object.entries(row)) {
    if (v && typeof v === "object" && k !== "i18n") {
      const l = localize(v, lang, depth + 1);
      if (l !== v) (out ??= { ...row })[k] = l;
    }
  }
  const tr = (row.i18n as Record<string, Record<string, unknown>> | null | undefined)?.[lang];
  if (tr && typeof tr === "object") {
    out ??= { ...row };
    for (const [k, v] of Object.entries(tr)) if (typeof v === "string" && v.trim()) out[k] = v;
  }
  return out ?? value;
}

/**
 * Loads every page of the app in the background right after the first display (and on a link hover / touch), so a
 * tap never waits: preloadPages([() => import("./pages/Blog"), …]).
 */
export function usePreloadPages(loaders: (() => Promise<unknown>)[]) {
  useEffect(() => {
    let done = false;
    const all = () => {
      if (done) return;
      done = true;
      loaders.forEach((l) => void l().catch(() => undefined));
    };
    const w = window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    const id = w.requestIdleCallback ? w.requestIdleCallback(all, { timeout: 1500 }) : window.setTimeout(all, 1000);
    const intent = (e: Event) => (e.target as HTMLElement | null)?.closest?.("a") && all();
    document.addEventListener("pointerover", intent, { passive: true });
    document.addEventListener("touchstart", intent, { passive: true });
    return () => {
      if (w.cancelIdleCallback && w.requestIdleCallback) w.cancelIdleCallback(id);
      else clearTimeout(id);
      document.removeEventListener("pointerover", intent);
      document.removeEventListener("touchstart", intent);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

// ------------------------------------------------------------------ editable texts, images and lists

const field =
  "w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-base text-neutral-900 outline-none focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/30 dark:border-white/20 dark:bg-neutral-900 dark:text-neutral-100";
const btn = "inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition active:scale-95 disabled:opacity-60";
const primary = btn + " bg-[var(--brand,#111)] text-white";
const ghost = btn + " text-neutral-700 hover:bg-black/5 dark:text-neutral-200 dark:hover:bg-white/10";
const outline = "outline-dashed outline-2 outline-offset-4 outline-[var(--brand)]/60 hover:outline-[var(--brand)]";

/** Paragraphs separated by a blank line. */
export function Paragraphs({ text, className }: { text: string; className?: string }) {
  return (
    <div className={"space-y-4 " + (className ?? "")}>
      {String(text || "")
        .split(/\n\s*\n/)
        .map((p, i) => (
          <p key={i} className="whitespace-pre-line">
            {p}
          </p>
        ))}
    </div>
  );
}

/**
 * A text of the site, in the visitor's language, editable in place by an admin in edit mode:
 * <Editable k="home.hero.title" as="h1" className="…" />. multiline: paragraphs.
 */
// ------------------------------------------------------------------ style of one text (pencil)

/**
 * Style an admin gives one text with the pencil: preset sizes relative to the design (so it stays responsive), the
 * site's fonts, the brand colors (or a free one), bold, italic, alignment. Stored as « <key>.style ».
 */
export type TextStyle = { font?: string; size?: string; color?: string; bold?: boolean; italic?: boolean; align?: "left" | "center" | "right" };
const SIZES: [string, number][] = [["xs", 0.75], ["sm", 0.875], ["md", 1], ["lg", 1.25], ["xl", 1.5], ["2xl", 1.875]];
const COLORS: [string, string][] = [["brand", "var(--brand)"], ["accent", "var(--brand-accent, var(--brand))"], ["ink", "#171717"], ["muted", "#525252"], ["white", "#ffffff"]];
const SU: Record<string, Record<string, string>> = {
  fr: { now: "Actuellement", px: "px", style: "Style de ce texte", font: "Police", fTitle: "Titres", fText: "Texte", size: "Taille", color: "Couleur", bold: "Gras", italic: "Italique", align: "Alignement", left: "Gauche", center: "Centre", right: "Droite", original: "Style d'origine", preview: "Aperçu", c_brand: "Marque", c_accent: "Accent", c_ink: "Foncé", c_muted: "Gris", c_white: "Blanc", c_custom: "Autre couleur", low: "Cette couleur se lit mal sur ce fond.", fix: "Prendre une couleur lisible", s_xs: "Très petit", s_sm: "Petit", s_md: "Normal", s_lg: "Grand", s_xl: "Très grand", s_2xl: "Énorme", siteSize: "Taille du texte de tout le site", siteSizeHint: "Agrandit tout le site d'un coup, proportions gardées (pratique pour les personnes qui lisent mal les petits textes).", sizeNormal: "Normal", sizeBig: "Grand", sizeBigger: "Très grand", resetTexts: "Retirer le style de tous les textes", resetTextsAsk: "Remettre {n} texte(s) dans leur style d'origine ? Les textes eux-mêmes ne changent pas." },
  en: { now: "Currently", px: "px", style: "Style of this text", font: "Font", fTitle: "Titles", fText: "Text", size: "Size", color: "Color", bold: "Bold", italic: "Italic", align: "Alignment", left: "Left", center: "Center", right: "Right", original: "Original style", preview: "Preview", c_brand: "Brand", c_accent: "Accent", c_ink: "Dark", c_muted: "Grey", c_white: "White", c_custom: "Other color", low: "This color is hard to read on this background.", fix: "Use a readable color", s_xs: "Very small", s_sm: "Small", s_md: "Normal", s_lg: "Large", s_xl: "Very large", s_2xl: "Huge", siteSize: "Text size of the whole site", siteSizeHint: "Enlarges the whole site at once, proportions kept (handy for people who struggle with small text).", sizeNormal: "Normal", sizeBig: "Large", sizeBigger: "Very large", resetTexts: "Remove the style of every text", resetTextsAsk: "Put {n} text(s) back to their original style? The texts themselves do not change." },
  nl: { now: "Nu", px: "px", style: "Stijl van deze tekst", font: "Lettertype", fTitle: "Titels", fText: "Tekst", size: "Grootte", color: "Kleur", bold: "Vet", italic: "Cursief", align: "Uitlijning", left: "Links", center: "Midden", right: "Rechts", original: "Oorspronkelijke stijl", preview: "Voorbeeld", c_brand: "Merk", c_accent: "Accent", c_ink: "Donker", c_muted: "Grijs", c_white: "Wit", c_custom: "Andere kleur", low: "Deze kleur is slecht leesbaar op deze achtergrond.", fix: "Leesbare kleur nemen", s_xs: "Heel klein", s_sm: "Klein", s_md: "Normaal", s_lg: "Groot", s_xl: "Heel groot", s_2xl: "Enorm", siteSize: "Tekstgrootte van de hele site", siteSizeHint: "Vergroot de hele site in één keer, met behoud van verhoudingen.", sizeNormal: "Normaal", sizeBig: "Groot", sizeBigger: "Heel groot", resetTexts: "Stijl van alle teksten verwijderen", resetTextsAsk: "{n} tekst(en) terugzetten naar hun oorspronkelijke stijl? De teksten zelf veranderen niet." },
};
const su = (lang: string, key: string) => (SU[lang] ?? SU.en)[key] ?? SU.en[key] ?? key;

function parseStyle(raw: unknown): TextStyle {
  if (raw && typeof raw === "object") return raw as TextStyle;
  if (typeof raw === "string" && raw.startsWith("{")) {
    try {
      return JSON.parse(raw) as TextStyle;
    } catch {
      return {};
    }
  }
  return {};
}
function fontOf(font?: string) {
  if (!font) return undefined;
  if (font === "title") return "var(--font-title, inherit)";
  if (font === "text") return "var(--font-sans, inherit)";
  if ([...TITLE_FONTS, ...TEXT_FONTS].includes(font)) {
    loadFont(font);
    return `'${font}', ${/Vibes|Script/.test(font) ? "cursive" : "serif"}`;
  }
  return undefined;
}
function colorOf(color?: string) {
  if (!color) return undefined;
  const named = COLORS.find(([k]) => k === color);
  if (named) return named[1];
  return HEX.test(color) ? color : undefined;
}
/** Inherited properties only: set on a box-less wrapper, the design's own layout is never touched. */
function inner(st: TextStyle): CSSProperties {
  const size = SIZES.find(([k]) => k === st.size)?.[1];
  return {
    display: "contents",
    // Larger than the design: capped on phones (a long word never runs off the screen).
    ...(size && size !== 1 ? { fontSize: size > 1 ? `max(1em, min(${size}em, 13vw))` : size + "em", overflowWrap: "break-word" as const } : {}),
    ...(fontOf(st.font) ? { fontFamily: fontOf(st.font) } : {}),
    ...(colorOf(st.color) ? { color: colorOf(st.color) } : {}),
    ...(st.bold !== undefined ? { fontWeight: st.bold ? 700 : 400 } : {}),
    ...(st.italic !== undefined ? { fontStyle: st.italic ? "italic" : "normal" } : {}),
  };
}

// Readability: relative luminance contrast (WCAG) between a color and the background really behind the text.
function rgbOf(css: string): [number, number, number, number] | null {
  const m = css.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const [r, g, b, a = "1"] = m[1].split(/[\s,/]+/).filter(Boolean);
  return [Number(r), Number(g), Number(b), Number(a)];
}
function lum([r, g, b]: number[]) {
  const c = [r, g, b].map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function backgroundOf(el: Element | null): [number, number, number] {
  for (let e = el; e; e = e.parentElement) {
    const c = rgbOf(getComputedStyle(e).backgroundColor);
    if (c && c[3] > 0.5) return [c[0], c[1], c[2]];
  }
  return document.documentElement.classList.contains("dark") ? [10, 10, 10] : [255, 255, 255];
}
function contrastOf(color: string, el: Element | null): number {
  const probe = document.createElement("span");
  probe.style.color = color;
  (el ?? document.body).appendChild(probe);
  const c = rgbOf(getComputedStyle(probe).color);
  probe.remove();
  if (!c) return 21;
  const a = lum(c);
  const b = lum(backgroundOf(el));
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** The text with its style; a color that would be unreadable here (dark mode, another background) is not applied. */
function Styled({ st, children }: { st: TextStyle; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [readable, setReadable] = useState(true);
  const color = colorOf(st.color);
  useEffect(() => {
    if (!color) return;
    const check = () => setReadable(contrastOf(color, ref.current?.parentElement ?? null) >= 2.5);
    check();
    const obs = new MutationObserver(check);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, [color]);
  const style = inner(st);
  if (!readable) delete style.color;
  return (
    <span ref={ref} style={style}>
      {children}
    </span>
  );
}

/** What the visitor sees on a text now (font, size, color, bold, italic), read from the page. */
export type SeenStyle = { font: string; px: number; color: string; bold: boolean; italic: boolean };
function seenOf(el: Element): SeenStyle {
  const target = el.querySelector(":scope > span[style]") ?? el;
  const cs = getComputedStyle(target);
  const c = rgbOf(cs.color) ?? [0, 0, 0, 1];
  const hex = "#" + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  return { font: (cs.fontFamily.split(",")[0] || "").replace(/["']/g, "").trim(), px: Math.round(parseFloat(cs.fontSize) || 16), color: hex, bold: Number(cs.fontWeight) >= 600, italic: cs.fontStyle === "italic" };
}

function StyleEditor({ value, onChange, lang, anchor, seen }: { value: TextStyle; onChange: (s: TextStyle) => void; lang: string; anchor: Element | null; seen?: SeenStyle | null }) {
  const chip = (on: boolean) => "min-h-10 rounded-full border px-3 text-sm transition " + (on ? "border-[var(--brand,#111)] bg-[var(--brand,#111)] text-white" : "border-black/10 dark:border-white/15");
  const set = (patch: Partial<TextStyle>) => onChange({ ...value, ...patch });
  const color = colorOf(value.color);
  const low = color && anchor ? contrastOf(color, anchor) < 3 : false;
  const fonts = [...new Set([...TITLE_FONTS, ...TEXT_FONTS])];
  return (
    <details className="rounded-xl border border-black/10 p-3 dark:border-white/15" open={Object.keys(value).length > 0}>
      <summary className="cursor-pointer text-sm font-semibold">{su(lang, "style")}</summary>
      <div className="mt-3 space-y-3">
        {seen && (
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-black/5 px-3 py-2 text-sm dark:bg-white/10">
            <span className="font-medium opacity-70">{su(lang, "now")} :</span>
            <span style={{ fontFamily: `'${seen.font}'` }}>{seen.font}</span>
            <span>
              {seen.px} {su(lang, "px")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block size-4 rounded-full border border-black/20 dark:border-white/30" style={{ background: seen.color }} />
              <span className="font-mono text-xs">{seen.color}</span>
            </span>
            {seen.bold && <span className="font-bold">{su(lang, "bold")}</span>}
            {seen.italic && <span className="italic">{su(lang, "italic")}</span>}
          </p>
        )}
        <div className="space-y-1.5">
          <p className="text-xs font-medium opacity-70">{su(lang, "size")}</p>
          <div className="flex flex-wrap gap-1.5">
            {SIZES.map(([k]) => (
              <button key={k} type="button" className={chip((value.size ?? "md") === k)} onClick={() => set({ size: k === "md" ? undefined : k })}>
                {su(lang, "s_" + k)}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-medium opacity-70">{su(lang, "color")}</p>
          <div className="flex flex-wrap items-center gap-2">
            {COLORS.map(([k, css]) => (
              <button key={k} type="button" title={su(lang, "c_" + k)} aria-label={su(lang, "c_" + k)} onClick={() => set({ color: value.color === k ? undefined : k })} className={"size-9 rounded-full border-2 shadow " + (value.color === k ? "border-neutral-900 ring-2 ring-[var(--brand,#111)] dark:border-white" : "border-white dark:border-neutral-700")} style={{ background: css }} />
            ))}
            <label className="inline-flex items-center gap-2 text-sm">
              <input type="color" aria-label={su(lang, "c_custom")} value={HEX.test(value.color ?? "") ? value.color : seen?.color ?? "#4f46e5"} onChange={(e) => set({ color: e.target.value })} className="size-9 cursor-pointer rounded-full border-0 bg-transparent p-0" />
              <span className="opacity-70">{su(lang, "c_custom")}</span>
            </label>
          </div>
          {low && (
            <p className="flex flex-wrap items-center gap-2 rounded-lg bg-amber-500/15 p-2 text-sm text-amber-800 dark:text-amber-200">
              {su(lang, "low")}
              <button type="button" className="underline" onClick={() => set({ color: contrastOf("#171717", anchor) >= contrastOf("#ffffff", anchor) ? "ink" : "white" })}>
                {su(lang, "fix")}
              </button>
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-medium opacity-70">{su(lang, "font")}</p>
          <select className={field} value={value.font ?? ""} onChange={(e) => set({ font: e.target.value || undefined })}>
            <option value="">{seen ? `${su(lang, "original")}${value.font ? "" : ` (${seen.font})`}` : "—"}</option>
            <option value="title">{su(lang, "fTitle")}</option>
            <option value="text">{su(lang, "fText")}</option>
            {fonts.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" className={chip(value.bold === true) + " font-bold"} onClick={() => set({ bold: value.bold === true ? undefined : true })}>
            {su(lang, "bold")}
          </button>
          <button type="button" className={chip(value.italic === true) + " italic"} onClick={() => set({ italic: value.italic === true ? undefined : true })}>
            {su(lang, "italic")}
          </button>
          {(["left", "center", "right"] as const).map((a) => (
            <button key={a} type="button" className={chip(value.align === a)} onClick={() => set({ align: value.align === a ? undefined : a })}>
              {su(lang, a)}
            </button>
          ))}
        </div>
        {Object.keys(value).length > 0 && (
          <button type="button" className={ghost} onClick={() => onChange({})}>
            {su(lang, "original")}
          </button>
        )}
      </div>
    </details>
  );
}

export function Editable({ k, as = "span", className, multiline, fallback }: { k: string; as?: any; className?: string; multiline?: boolean; /** Text shown until the admin writes their own. */ fallback?: string }) {
  const { text, get, save, remove, editMode, lang } = useContentSoft();
  const value = text(k) || fallback || "";
  const st = parseStyle(get(k + ".style"));
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [draftStyle, setDraftStyle] = useState<TextStyle>(st);
  const [seen, setSeen] = useState<SeenStyle | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const anchor = useRef<HTMLDivElement>(null);
  useUnsaved(editing && draft !== value);
  // Several paragraphs: a block (the dashed frame then surrounds the whole text).
  const Tag = multiline && as === "span" ? "div" : as;
  const content = multiline ? <Paragraphs text={value} /> : value;
  const align = st.align ? { textAlign: st.align } : undefined;
  const has = Object.keys(st).length > 0;
  if (!editMode) return <Tag className={className} style={align}>{has ? <Styled st={st}>{content}</Styled> : content}</Tag>;
  if (editing)
    return (
      <div ref={anchor} className="space-y-2 rounded-2xl border-2 border-dashed border-[var(--brand)] bg-white p-2 text-left text-base font-normal tracking-normal text-neutral-900 dark:bg-neutral-900 dark:text-neutral-100">
        {multiline ? (
          <textarea className={field + " min-h-32"} value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
        ) : (
          <input className={field} value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
        )}
        <StyleEditor value={draftStyle} onChange={setDraftStyle} lang={lang} anchor={anchor.current?.parentElement ?? null} seen={seen} />
        {Object.keys(draftStyle).length > 0 && (
          <div className="overflow-hidden rounded-xl border border-black/10 p-3 dark:border-white/15">
            <p className="mb-1 text-xs opacity-60">{su(lang, "preview")}</p>
            <Tag className={className} style={draftStyle.align ? { textAlign: draftStyle.align } : undefined}>
              <Styled st={draftStyle}>{multiline ? <Paragraphs text={draft} /> : draft}</Styled>
            </Tag>
          </div>
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={primary}
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setError(null);
              try {
                if (draft.trim() !== value) await save(k, draft.trim());
                if (JSON.stringify(draftStyle) !== JSON.stringify(st)) {
                  if (Object.keys(draftStyle).length) await save(k + ".style", draftStyle, { translated: false });
                  else await remove(k + ".style");
                }
                setEditing(false);
              } catch (e) {
                setError((e as Error).message);
              }
              setBusy(false);
            }}
          >
            {ui(lang, "save")}
          </button>
          <button type="button" className={ghost} onClick={() => setEditing(false)}>
            {ui(lang, "cancel")}
          </button>
        </div>
      </div>
    );
  return (
    <Tag
      className={(className ?? "") + " cursor-text rounded " + outline}
      style={align}
      onClick={(e: { preventDefault: () => void; currentTarget: Element }) => {
        e.preventDefault();
        try {
          setSeen(seenOf(e.currentTarget));
        } catch {
          setSeen(null);
        }
        setDraft(value);
        setDraftStyle(st);
        setEditing(true);
      }}
    >
      {has ? <Styled st={st}>{content || ui(lang, "empty")}</Styled> : content || ui(lang, "empty")}
    </Tag>
  );
}

/** Photo search for the image editor (Unsplash through Usin), for the admins of a published app. */
/** Choose / crop / upload an image (own photo or stock photos), for the socle pieces that store an image address. */
export function ImagePicker({ open, onClose, aspect = 4 / 3, title, onPicked }: { open: boolean; onClose: () => void; aspect?: number; title: string; onPicked: (url: string) => void }) {
  const { supabase } = useContentSoft();
  const photos = usePhotoSearch();
  if (!supabase || !open) return null;
  return createPortal(<ImageEditor open={open} onClose={onClose} aspect={aspect} title={title} {...photos} onSave={async ({ blob }) => onPicked(await uploadImage(supabase, blob))} />, document.body);
}

function usePhotoSearch() {
  const { supabase, lang } = useContentSoft();
  return makePhotoSearch(supabase, lang);
}
function makePhotoSearch(supabase: SupabaseClient | null, lang: string) {
  const base = env.paymentsUrl ? env.paymentsUrl.replace("/api/pay/", "/api/app-notify/") : "";
  if (!base || !supabase) return {};
  const call = async (path: string, body: Record<string, unknown>) => {
    const { data } = await supabase.auth.getSession();
    const res = await fetch(base + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, accessToken: data.session?.access_token ?? "" }) });
    if (!res.ok) {
      const detail = await res.json().then((j: { message?: string; error?: string }) => j.message || j.error).catch(() => "");
      throw new Error(`${detail || "Erreur"} (${res.status})`);
    }
    return res.json();
  };
  return {
    search: async (query: string, page: number) => ((await call("/photos/search", { query, page, lang })) as { photos: StockPhoto[] }).photos,
    onStock: (download: string) => void call("/photos/use", { download }).catch(() => undefined),
  };
}

/** Unsplash photo in a modern format with the right width for each screen. */
export function imgProps(src: string, sizes = "(min-width: 1024px) 40vw, 90vw"): { src: string; srcSet?: string; sizes?: string } {
  if (!src || !/images\.unsplash\.com/.test(src)) return { src };
  const at = (w: number) => {
    try {
      const u = new URL(src);
      u.searchParams.set("w", String(w));
      u.searchParams.set("q", "70");
      u.searchParams.set("auto", "format");
      return u.toString();
    } catch {
      return src;
    }
  };
  return { src: at(1200), srcSet: [480, 800, 1200, 1600].map((w) => `${at(w)} ${w}w`).join(", "), sizes };
}

/**
 * An image of the site, changed in one tap by an admin in edit mode (import, crop, size):
 * <EditableImage k="home.hero.image" alt="…" aspect={4 / 3} priority /> (priority: the first image of the page).
 */
export function EditableImage({ k, alt, aspect = 4 / 3, className, priority, sizes }: { k: string; alt: string; aspect?: number; className?: string; priority?: boolean; sizes?: string }) {
  const { text, save, editMode, supabase, lang } = useContentSoft();
  const [open, setOpen] = useState(false);
  const src = text(k);
  const size = text(k + ".size") || undefined;
  // Frame chosen by the admin (cercle, arrondi, droit, organique): wins over the design's own corners.
  const frame = text(k + ".frame") || undefined;
  const radius = imageFrameRadius(frame);
  const photos = usePhotoSearch();
  const ip = imgProps(src, sizes ?? (priority ? "(min-width: 1024px) 50vw, 100vw" : undefined));
  return (
    <div className={"relative " + (editMode ? "cursor-pointer rounded-[1.5rem] " + outline : "")} onClick={() => editMode && setOpen(true)}>
      {src && (
        <img
          {...ip}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "auto" : "async"}
          {...(priority ? { fetchPriority: "high" as const } : {})}
          width={1200}
          height={Math.round(1200 / aspect)}
          className={"h-auto max-w-full " + imageSizeClass(size) + " " + (className ?? "")}
          style={radius ? { borderRadius: radius } : undefined}
        />
      )}
      {editMode && (
        <span className="absolute left-3 top-3 rounded-full bg-[var(--brand,#111)] px-3 py-1.5 text-xs font-medium text-white">✎ {ui(lang, "image")}</span>
      )}
      {editMode && supabase && (
        <ImageEditor
          open={open}
          onClose={() => setOpen(false)}
          aspect={aspect}
          size={size as never}
          frame={frame as never}
          src={src || undefined}
          {...photos}
          onSave={async ({ blob, size: chosen, frame: shape }) => {
            const url = await uploadImage(supabase, blob);
            await save(k, url, { translated: false });
            await save(k + ".size", chosen, { translated: false });
            await save(k + ".frame", shape, { translated: false });
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}

/**
 * Background image of a section, chosen by an admin with the pencil (image + intensity, pale by default so the text
 * stays readable). Nothing is shown until an image is chosen: the design never changes on its own.
 * First child of the section: <section className="relative overflow-hidden"><SectionBackground k="home.hero.bg" />…</section>
 */
export function SectionBackground({ k }: { k: string }) {
  const { text, save, remove, editMode, supabase, lang } = useContent();
  const [open, setOpen] = useState(false);
  const [picking, setPicking] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const src = text(k);
  const strength = Math.min(100, Math.max(5, Number(text(k + ".strength")) || 25));
  const bgPhotos = usePhotoSearch();
  const [draft, setDraft] = useState(strength);
  useEffect(() => setDraft(strength), [strength]);
  // The image stays under the content of the section, whatever its layout.
  useEffect(() => {
    const parent = ref.current?.parentElement;
    if (parent && (src || editMode)) {
      parent.style.isolation = "isolate";
      if (getComputedStyle(parent).position === "static") parent.style.position = "relative";
    }
  }, [src, editMode]);
  if (!src && !editMode) return null;
  const ip = src ? imgProps(src, "100vw") : null;
  return (
    <>
      <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {ip && <img {...ip} alt="" loading="lazy" decoding="async" onError={(e) => (e.currentTarget.style.display = "none")} className="h-full w-full object-cover" style={{ opacity: draft / 100 }} />}
      </div>
      {editMode && (
        <button type="button" className="absolute bottom-3 right-3 z-20 rounded-full bg-[var(--brand,#111)] px-3 py-1.5 text-xs font-medium text-white shadow" onClick={() => setOpen(true)}>
          ✎ {ui(lang, "bg")}
        </button>
      )}
      {editMode && (
        <Sheet open={open} onClose={() => setOpen(false)} title={ui(lang, "bg")}>
          <div className="space-y-4 pb-2">
            <button type="button" className="w-full rounded-xl bg-[var(--brand,#111)] px-4 py-3 text-sm font-medium text-white" onClick={() => setPicking(true)}>
              {ui(lang, "bgPick")}
            </button>
            {src && (
              <>
                <label className="block space-y-2 text-sm">
                  <span className="font-medium">
                    {ui(lang, "bgStrength")} : {draft} %
                  </span>
                  <input type="range" min={5} max={100} step={5} value={draft} onChange={(e) => setDraft(Number(e.target.value))} className="w-full" />
                </label>
                <p className="text-xs opacity-70">{ui(lang, "bgHint")}</p>
                <div className="flex flex-wrap justify-between gap-2">
                  <button type="button" className="rounded-xl border px-4 py-2 text-sm text-red-600" onClick={async () => { await remove(k); await remove(k + ".strength"); setOpen(false); }}>
                    {ui(lang, "bgNone")}
                  </button>
                  <button type="button" className="rounded-xl bg-[var(--brand,#111)] px-4 py-2 text-sm font-medium text-white" onClick={async () => { await save(k + ".strength", String(draft), { translated: false }); setOpen(false); }}>
                    {ui(lang, "save")}
                  </button>
                </div>
              </>
            )}
          </div>
        </Sheet>
      )}
      {editMode && supabase && createPortal(
        <ImageEditor
          open={picking}
          onClose={() => setPicking(false)}
          aspect={16 / 9}
          title={ui(lang, "bg")}
          {...bgPhotos}
          onSave={async ({ blob }) => {
            const url = await uploadImage(supabase, blob);
            await save(k, url, { translated: false });
            if (!text(k + ".strength")) await save(k + ".strength", "25", { translated: false });
            setPicking(false);
          }}
        />,
        document.body,
      )}
    </>
  );
}

/**
 * A section of a page. block: the brick it corresponds to (type and its current content), so the manager can give it
 * another layout, background or dates; its own design stays the « D'origine » layout until they choose another one.
 */
export type PageSection = { id: string; label: string; node: ReactNode; fixed?: boolean; block?: { type: string; [k: string]: unknown } };

// The bricks (./blocks): loaded only when a page has added sections or the manager edits (no weight for the others).
const BlockView = lazy(() => import("./blocks").then((m) => ({ default: m.BlockView })));
const BlockStudio = lazy(() => import("./blocks").then((m) => ({ default: m.BlockStudio })));
const OfferEditor = lazy(() => import("./booking").then((m) => ({ default: m.OfferEditor })));
/** Where the content of a section comes from, and the place of the manager's space where it is changed. */
const SOURCE: Record<string, string> = { services: "Offers", categories: "Offers", products: "Offers", dates: "Agenda", reviews: "Reviews", posts: "Posts", contact: "Infos" };
const GO: Record<string, string> = { Offers: "?p=offers", Agenda: "?p=agenda", Reviews: "?p=clients&s=reviews", Posts: "?p=site&s=posts", Infos: "?p=site&s=content" };
type SavedBlock = { id: string; type: string; layout: string; title?: string; [k: string]: unknown };
type When = { from?: string; to?: string };
type Plan = { order?: string[]; hidden?: string[]; removed?: string[]; custom?: Record<string, SavedBlock>; when?: Record<string, When> };
const today = () => new Date().toLocaleDateString("en-CA");
const activeOn = (w?: When) => !w || ((!w.from || today() >= w.from) && (!w.to || today() <= w.to));

/**
 * The sections of a page, managed by an admin in edit mode (« Sections de la page »): order, hidden, dates (shown only
 * between two days, e.g. gift cards for the holidays, then hidden by itself and kept), and sections of their own
 * (bricks of ./blocks: text and image, chosen services, reviews, upcoming dates, highlight, videos, partners…),
 * added, edited, duplicated or deleted. A fixed section (the top of the page) never moves nor hides; a section of the
 * code added later appears at its place. <Sections k="home.sections" items={[{ id: "hero", label: "Haut de page", node: <Hero />, fixed: true }, …]} />
 */
export function Sections({ k, items }: { k: string; items: PageSection[] }) {
  const { get, save, editMode, setEditMode, lang } = useContent();
  const [open, setOpen] = useState(false);
  const [studio, setStudio] = useState<{ id: string | null; at?: number } | null>(null);
  const [datesOf, setDatesOf] = useState<string | null>(null);
  const [tools, setTools] = useState<string | null>(null);
  const [ask, setAsk] = useState<{ id: string; from: string; href?: string; slug?: string; title?: string } | null>(null);
  const [offer, setOffer] = useState<string | null>(null);
  const navigate = useNavigate();
  const raw = get(k) as Plan | undefined;
  const saved: Plan = raw && typeof raw === "object" ? raw : {};
  const plan = (o: Plan) => {
    const custom = o.custom ?? {};
    const mine: PageSection[] = Object.values(custom).filter((b) => !items.some((i) => i.id === b.id)).map((b) => ({ id: b.id, label: String(b.title || b.type), node: null }));
    const fixed = items.filter((i) => i.fixed);
    const movable = [...items.filter((i) => !i.fixed), ...mine];
    const known = (o.order ?? []).map((id) => movable.find((i) => i.id === id)).filter(Boolean) as PageSection[];
    // A section the saved order doesn't know yet goes back next to the one it follows in the code (an added one: at the end).
    for (const item of movable) if (!known.includes(item)) {
      const before = movable[movable.indexOf(item) - 1];
      known.splice(before && known.includes(before) ? known.indexOf(before) + 1 : custom[item.id] ? known.length : 0, 0, item);
    }
    return { list: [...fixed, ...known], hidden: new Set(o.hidden ?? []), removed: new Set(o.removed ?? []), custom, when: { ...(o.when ?? {}) } };
  };
  const current = plan(saved);
  const [draft, setDraft] = useState(current);
  useEffect(() => {
    if (open) setDraft(plan(saved));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const persist = (d: typeof draft) => save(k, { order: d.list.filter((i) => !i.fixed).map((i) => i.id), hidden: [...d.hidden], removed: [...d.removed], custom: d.custom, when: d.when }, { translated: false });
  const flat = (d: typeof draft) => JSON.stringify([d.list.map((x) => x.id), [...d.hidden].sort(), [...d.removed].sort(), d.custom, d.when]);
  const orderChanged = open && flat(draft) !== flat(current);
  useUnsaved(orderChanged);
  const closeOrder = async () => {
    if (!orderChanged || (await canLeave())) setOpen(false);
  };
  const move = (i: number, d: number) => {
    const list = [...draft.list];
    const j = i + d;
    if (j < 0 || j >= list.length || list[i].fixed || list[j].fixed) return;
    [list[i], list[j]] = [list[j], list[i]];
    setDraft({ ...draft, list });
  };
  const toggle = (id: string) => {
    const hidden = new Set(draft.hidden);
    if (hidden.has(id)) hidden.delete(id);
    else hidden.add(id);
    setDraft({ ...draft, hidden });
  };
  const label = (i: PageSection) => {
    const c = (open ? draft : current).custom[i.id];
    return c && !items.some((x) => x.id === i.id) ? String(c.title || i.label || c.type) : i.label;
  };
  const status = (id: string, w = draft.when[id]) => (!w || activeOn(w) ? null : w.from && today() < w.from ? ui(lang, "soonS") : ui(lang, "pastS"));
  const ghost = "rounded-full border border-black/10 px-2.5 py-1 text-sm disabled:opacity-30 dark:border-white/15";
  const editBlock = (id: string | null) => {
    // From the page itself: the plan saved; from the list: the draft being edited.
    if (!open) setDraft(plan(saved));
    setStudio({ id });
  };
  const studioBase = open ? draft : current;
  // « + Ajouter » of the bar: right after the section being looked at.
  useEffect(() => {
    if (!editMode) return;
    const add = (e: Event) => {
      e.preventDefault();
      const all = Array.from(document.querySelectorAll<HTMLElement>("[data-usin-section]"));
      const seen = all.filter((x) => x.getBoundingClientRect().top < window.innerHeight * 0.6).pop() ?? all[0];
      const at = seen ? current.list.findIndex((x) => x.id === seen.dataset.usinSection) : -1;
      setStudio({ id: null, at: at >= 0 ? at : undefined });
    };
    window.addEventListener("usin:add-section", add);
    return () => window.removeEventListener("usin:add-section", add);
  });
  const visible = current.list.filter((i) => i.fixed || (!current.hidden.has(i.id) && !current.removed.has(i.id) && activeOn(current.when[i.id])));
  type D = typeof current;
  // Changes made from the page itself are saved at once (Annuler brings them back).
  const act = async (f: (d: D) => D) => persist(f(plan(saved)));
  const swap = (d: D, i: number, dir: number): D => {
    const list = [...d.list];
    let j = i + dir;
    // Skips the sections hidden, removed or out of their dates (not visible here).
    while (j >= 0 && j < list.length && (d.hidden.has(list[j].id) || d.removed.has(list[j].id) || !activeOn(d.when[list[j].id]))) j += dir;
    if (j < 0 || j >= list.length || list[j].fixed) return d;
    [list[i], list[j]] = [list[j], list[i]];
    return { ...d, list };
  };
  const duplicate = (d: D, id: string): D => {
    const nid = "b" + Math.random().toString(36).slice(2, 9);
    const list = [...d.list];
    list.splice(list.findIndex((x) => x.id === id) + 1, 0, { id: nid, label: "", node: null });
    return { ...d, list, custom: { ...d.custom, [nid]: { ...d.custom[id], id: nid } }, when: d.when[id] ? { ...d.when, [nid]: d.when[id] } : d.when };
  };
  const drop = (d: D, id: string): D => {
    if (d.custom[id] && !items.some((x) => x.id === id)) {
      const custom = { ...d.custom };
      delete custom[id];
      return { ...d, list: d.list.filter((x) => x.id !== id), custom };
    }
    return { ...d, removed: new Set([...d.removed, id]) };
  };
  // The brick of an original section, filled with its current content, shown first with its own design.
  const brickOf = (id: string) => {
    const it = items.find((x) => x.id === id);
    return it?.block ? { space: "m", ...it.block, id, layout: "original", title: it.block.title ?? it.label } : null;
  };
  return (
    <>
      {visible.map((i) => {
        const c = current.custom[i.id];
        const isBrick = Boolean(c && c.layout !== "original");
        const body = isBrick ? (
          <Suspense fallback={null}>
            <BlockView block={c as never} />
          </Suspense>
        ) : (
          i.node
        );
        if (!editMode) return <Fragment key={i.id}>{body}</Fragment>;
        const pos = current.list.findIndex((x) => x.id === i.id);
        const editable = Boolean(c) || Boolean(i.block);
        const type = String(isBrick ? c.type : (i.block?.type ?? c?.type ?? ""));
        const from = isBrick || i.block ? SOURCE[type] ?? (isBrick ? "Own" : "Page") : "Page";
        // « Changer »: straight to the window, or first « what is shown » / « how it looks » when it comes from elsewhere.
        const change = () => (manager.path && GO[from] ? setAsk({ id: i.id, from }) : editBlock(i.id));
        return (
          <div
            key={i.id}
            data-usin-section={i.id}
            className="relative mb-14 outline-dashed outline-2 -outline-offset-2 outline-[var(--brand,#111)]/35"
            onClickCapture={(e) => {
              const el = e.target as HTMLElement;
              if (el.closest("[data-usin-tools],input,textarea,select,label,summary,video,audio,[contenteditable],[role=dialog]") || !e.currentTarget.contains(el)) return;
              // A service or a product shown here: its own sheet, without leaving the page.
              const href = el.closest("a[href]")?.getAttribute("href") ?? "";
              const parts = href.split(/[?#]/)[0].split("/").filter(Boolean);
              const offer = from === "Offers" && href.startsWith("/") && parts.length >= 2 && !(parts[0] === "prestations" && parts.length === 2);
              if (manager.path && offer) {
                e.preventDefault();
                e.stopPropagation();
                setAsk({ id: i.id, from, href, slug: decodeURIComponent(parts[parts.length - 1]), title: el.closest("a[href]")?.querySelector("h2,h3,h4,strong")?.textContent?.trim() || undefined });
              } else if (isBrick) {
                // An added section: touching it anywhere opens it.
                e.preventDefault();
                e.stopPropagation();
                change();
              }
            }}
          >
            {/* What this section is, and where its content comes from. */}
            <div data-usin-tools="" className="relative z-20 flex items-center gap-2 border-b border-[var(--brand,#111)]/15 bg-[color-mix(in_srgb,var(--brand,#111)_9%,white)] py-1.5 pl-4 pr-2 text-left font-sans text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{label(i)}</span>
                <span className="line-clamp-2 text-xs opacity-70">{ui(lang, "from" + from)}</span>
              </span>
              {editable && <button type="button" className="min-h-10 shrink-0 rounded-full bg-[var(--brand,#111)] px-4 text-sm font-semibold text-white transition active:scale-95" onClick={change}>{ui(lang, "change")}</button>}
              {!i.fixed && (
                <button type="button" className="grid size-10 shrink-0 place-items-center rounded-full transition hover:bg-black/10 dark:hover:bg-white/10" aria-label={ui(lang, "more")} title={ui(lang, "more")} onClick={() => setTools(i.id)}>
                  <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" /></svg>
                </button>
              )}
            </div>
            {body}
            {/* Add a section right here. */}
            <div data-usin-tools="" className="absolute inset-x-0 -bottom-12 z-20 flex justify-center">
              <button type="button" onClick={() => setStudio({ id: null, at: pos })} className="rounded-full bg-[var(--brand,#111)] min-h-9 px-4 text-sm font-semibold text-white shadow transition hover:scale-105">
                + {ui(lang, "addHere")}
              </button>
            </div>
          </div>
        );
      })}
      {editMode && (
        <div data-usin-tools="" className="flex justify-center px-4 pb-6 pt-10">
          <button type="button" onClick={() => setOpen(true)} className="min-h-11 rounded-full border border-[var(--brand,#111)]/40 bg-white px-5 text-sm font-medium text-[var(--brand,#111)] dark:bg-neutral-900">
            {ui(lang, "order")}
          </button>
        </div>
      )}
      {editMode && (
        <Sheet open={Boolean(tools)} onClose={() => setTools(null)} title={tools ? label(current.list.find((x) => x.id === tools) ?? { id: "", label: "", node: null }) : undefined}>
          <div className="space-y-1 pb-2">
            {(() => {
              const pos = current.list.findIndex((x) => x.id === tools);
              const it = current.list[pos];
              if (!it) return null;
              const mine = Boolean(current.custom[it.id]) && !it.node;
              const line = "flex min-h-12 w-full items-center rounded-2xl px-4 text-left text-base font-medium transition hover:bg-black/5 disabled:opacity-35 dark:hover:bg-white/10";
              const go = (f: () => void) => () => { setTools(null); f(); };
              return (
                <>
                  <button type="button" className={line} disabled={pos <= 0 || current.list[pos - 1]?.fixed} onClick={go(() => void act((d) => swap(d, pos, -1)))}>{ui(lang, "up")}</button>
                  <button type="button" className={line} disabled={pos >= current.list.length - 1} onClick={go(() => void act((d) => swap(d, pos, 1)))}>{ui(lang, "down")}</button>
                  {mine && <button type="button" className={line} onClick={go(() => void act((d) => duplicate(d, it.id)))}>{ui(lang, "dupS")}</button>}
                  <button type="button" className={line} onClick={go(() => void act((d) => ({ ...d, hidden: new Set([...d.hidden, it.id]) })))}>{ui(lang, "hideS")}</button>
                  <button type="button" className={line} onClick={go(() => { setDatesOf(it.id); setOpen(true); })}>{ui(lang, "datesS")}</button>
                  <button type="button" className={line} onClick={go(() => setOpen(true))}>{ui(lang, "order")}</button>
                  <button type="button" className={line + " text-red-600"} onClick={go(() => {
                    if (!window.confirm(ui(lang, mine ? "delAsk" : "delOrigAsk").replace("{x}", label(it)))) return;
                    void act((d) => drop(d, it.id));
                  })}>{ui(lang, "delS")}</button>
                </>
              );
            })()}
          </div>
        </Sheet>
      )}
      {editMode && ask && (
        <Sheet open onClose={() => setAsk(null)} title={ui(lang, "ask")}>
          <div className="space-y-2 pb-2">
            {([
              ask.slug ? [ui(lang, "thisOffer").replace("{x}", ask.title ?? ask.slug.replace(/-/g, " ")), ui(lang, "thisOfferHint"), () => setOffer(ask.slug!)] : null,
              [ui(lang, "go" + ask.from), ui(lang, "goDataHint"), () => { setEditMode(false); navigate(manager.path + GO[ask.from]); }],
              current.custom[ask.id] || items.find((x) => x.id === ask.id)?.block ? [ui(lang, "goLook"), ui(lang, "goLookHint"), () => editBlock(ask.id)] : null,
              ask.href ? [ui(lang, "openOffer"), "", () => navigate(ask.href!)] : null,
            ].filter(Boolean) as [string, string, () => void][]).map(([title, hint, run]) => (
              <button key={title} type="button" className="block w-full rounded-2xl border border-black/10 p-4 text-left transition hover:border-[var(--brand,#111)] dark:border-white/15" onClick={() => { setAsk(null); run(); }}>
                <span className="block text-base font-semibold">{title}</span>
                {hint && <span className="block text-sm opacity-70">{hint}</span>}
              </button>
            ))}
          </div>
        </Sheet>
      )}
      {editMode && offer && (
        <Suspense fallback={null}>
          <OfferEditor slug={offer} onDone={() => setOffer(null)} />
        </Suspense>
      )}
      {editMode && (
        <Sheet open={open} onClose={() => void closeOrder()} title={ui(lang, "sections")}>
          <div className="space-y-3 pb-2">
            <p className="text-sm opacity-70">{ui(lang, "sectionsHint")}</p>
            {draft.list.map((item, i) => {
              if (draft.removed.has(item.id)) return null;
              const mine = Boolean(draft.custom[item.id]) && !items.some((x) => x.id === item.id);
              const brick = mine || Boolean(items.find((x) => x.id === item.id)?.block);
              const st = status(item.id);
              const w = draft.when[item.id];
              return (
                <div key={item.id} className={"space-y-2 rounded-2xl border border-black/10 p-2 dark:border-white/15 " + (draft.hidden.has(item.id) || st ? "opacity-60" : "")}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">
                      {label(item)}
                      {mine && <span className="ml-2 rounded-full bg-[var(--brand,#111)]/10 px-2 py-0.5 text-xs text-[var(--brand,#111)]">{ui(lang, "mineS")}</span>}
                      {st && <span className="ml-2 rounded-full bg-amber-500/15 px-2 py-0.5 text-xs text-amber-800 dark:text-amber-200">{st}</span>}
                    </span>
                    {item.fixed ? (
                      <span className="text-xs opacity-60">{ui(lang, "fixedS")}</span>
                    ) : (
                      <span className="flex flex-wrap items-center gap-1.5">
                        <button type="button" className={ghost} aria-label={ui(lang, "up")} disabled={i === 0 || draft.list[i - 1].fixed} onClick={() => move(i, -1)}>↑</button>
                        <button type="button" className={ghost} aria-label={ui(lang, "down")} disabled={i === draft.list.length - 1} onClick={() => move(i, 1)}>↓</button>
                        <button type="button" className={ghost + " min-w-24"} onClick={() => toggle(item.id)}>{draft.hidden.has(item.id) ? ui(lang, "hiddenS") : ui(lang, "shown")}</button>
                        <button type="button" className={ghost + (w ? " border-[var(--brand,#111)]" : "")} onClick={() => setDatesOf(datesOf === item.id ? null : item.id)}>{ui(lang, "datesS")}</button>
                        {brick && <button type="button" className={ghost} onClick={() => editBlock(item.id)}>{ui(lang, "editS")}</button>}
                        {mine && (
                          <button type="button" className={ghost} onClick={() => {
                            const id = "b" + Math.random().toString(36).slice(2, 9);
                            const list = [...draft.list];
                            list.splice(i + 1, 0, { id, label: item.label, node: null });
                            setDraft({ ...draft, list, custom: { ...draft.custom, [id]: { ...draft.custom[item.id], id } }, when: w ? { ...draft.when, [id]: w } : draft.when });
                          }}>{ui(lang, "dupS")}</button>
                        )}
                        {!mine && (
                          <button type="button" className={ghost + " text-red-600"} onClick={() => {
                            if (!window.confirm(ui(lang, "delOrigAsk").replace("{x}", label(item)))) return;
                            setDraft({ ...draft, removed: new Set([...draft.removed, item.id]) });
                          }}>{ui(lang, "delS")}</button>
                        )}
                        {mine && (
                          <button type="button" className={ghost + " text-red-600"} onClick={() => {
                            if (!window.confirm(ui(lang, "delAsk").replace("{x}", label(item)))) return;
                            const custom = { ...draft.custom };
                            delete custom[item.id];
                            const when = { ...draft.when };
                            delete when[item.id];
                            setDraft({ ...draft, list: draft.list.filter((x) => x.id !== item.id), custom, when });
                          }}>{ui(lang, "delS")}</button>
                        )}
                      </span>
                    )}
                  </div>
                  {datesOf === item.id && !item.fixed && (
                    <div className="flex flex-wrap items-end gap-2 px-1 pb-1 text-sm">
                      <button type="button" className={ghost + (!w ? " bg-[var(--brand,#111)] text-white" : "")} onClick={() => { const when = { ...draft.when }; delete when[item.id]; setDraft({ ...draft, when }); }}>{ui(lang, "alwaysS")}</button>
                      <label className="space-y-1"><span className="block text-xs opacity-70">{ui(lang, "fromS")}</span><input type="date" className={field} value={w?.from ?? ""} onChange={(e) => setDraft({ ...draft, when: { ...draft.when, [item.id]: { ...w, from: e.target.value || undefined } } })} /></label>
                      <label className="space-y-1"><span className="block text-xs opacity-70">{ui(lang, "toS")}</span><input type="date" className={field} value={w?.to ?? ""} onChange={(e) => setDraft({ ...draft, when: { ...draft.when, [item.id]: { ...w, to: e.target.value || undefined } } })} /></label>
                    </div>
                  )}
                </div>
              );
            })}
            {draft.removed.size > 0 && (
              <details className="rounded-2xl border border-black/10 p-2 text-sm dark:border-white/15">
                <summary className="cursor-pointer font-medium">{ui(lang, "removedS")} ({draft.list.filter((x) => draft.removed.has(x.id)).length})</summary>
                <div className="mt-2 space-y-1.5">
                  {draft.list.filter((x) => draft.removed.has(x.id)).map((x) => (
                    <div key={x.id} className="flex items-center justify-between gap-2">
                      <span className="truncate opacity-70">{label(x)}</span>
                      <button type="button" className={ghost} onClick={() => { const r = new Set(draft.removed); r.delete(x.id); setDraft({ ...draft, removed: r }); }}>{ui(lang, "restoreS")}</button>
                    </div>
                  ))}
                </div>
              </details>
            )}
            <button type="button" className="w-full rounded-2xl border-2 border-dashed border-[var(--brand,#111)]/50 px-4 py-3 text-sm font-semibold text-[var(--brand,#111)]" onClick={() => setStudio({ id: null })}>
              + {ui(lang, "addS")}
            </button>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className="rounded-xl border px-4 py-2 text-sm" onClick={() => void closeOrder()}>{ui(lang, "cancel")}</button>
              <button type="button" className="rounded-xl bg-[var(--brand,#111)] px-4 py-2 text-sm font-medium text-white" onClick={async () => { await persist(draft); setOpen(false); }}>
                {ui(lang, "save")}
              </button>
            </div>
          </div>
        </Sheet>
      )}
      {editMode && studio && (
        <Suspense fallback={null}>
          <BlockStudio
            open
            block={studio.id ? ((studioBase.custom[studio.id] ?? brickOf(studio.id)) as never) : null}
            original={Boolean(studio.id && items.find((x) => x.id === studio.id && x.node))}
            when={studio.id ? studioBase.when[studio.id] : undefined}
            onClose={() => setStudio(null)}
            onSaveMany={async (blocks) => {
              const base = studioBase;
              const list = [...base.list];
              list.splice(studio.at !== undefined ? studio.at + 1 : list.length, 0, ...blocks.map((b) => ({ id: b.id, label: String(b.title || b.type), node: null })));
              const next = { ...base, list, custom: { ...base.custom, ...Object.fromEntries(blocks.map((b) => [b.id, b as unknown as SavedBlock])) } };
              setDraft(next);
              if (!open) await persist(next);
              setStudio(null);
            }}
            onSave={async (b, w) => {
              const base = studioBase;
              const isNew = !base.custom[b.id] && !items.some((x) => x.id === b.id);
              const when = { ...base.when };
              if (w) when[b.id] = w;
              else delete when[b.id];
              const list = [...base.list];
              if (isNew) list.splice(studio.at !== undefined ? studio.at + 1 : list.length, 0, { id: b.id, label: String(b.title || b.type), node: null });
              const next = { ...base, list, custom: { ...base.custom, [b.id]: b as unknown as SavedBlock }, when };
              setDraft(next);
              // Edited from the page: saved at once. From the list: saved with the list (« Enregistrer »).
              if (!open) await persist(next);
              setStudio(null);
            }}
          />
        </Suspense>
      )}
    </>
  );
}

/** A list of short texts (bullet points, tags…), edited in a sheet by an admin: <EditableList k="home.benefits" render={(items) => …} />. */
export function EditableList({ k, render }: { k: string; render: (items: string[]) => ReactNode }) {
  const { get, save, editMode, lang } = useContent();
  const raw = get(k);
  const items: string[] = Array.isArray(raw) ? (raw as string[]) : [];
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string[]>(items);
  const [busy, setBusy] = useState(false);
  if (!editMode) return <>{render(items)}</>;
  const move = (i: number, d: number) => {
    const next = [...draft];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    setDraft(next);
  };
  return (
    <div className={"rounded-2xl " + outline}>
      <button
        type="button"
        className={ghost + " mb-2"}
        onClick={() => {
          setDraft(items);
          setOpen(true);
        }}
      >
        ✎ {ui(lang, "list")}
      </button>
      {render(items)}
      <Sheet open={open} onClose={() => setOpen(false)} title={ui(lang, "list")}>
        <div className="space-y-2 pb-2">
          {draft.map((it, i) => (
            <div key={i} className="flex items-center gap-1">
              <input className={field + " min-w-0"} value={it} onChange={(e) => setDraft(draft.map((v, j) => (j === i ? e.target.value : v)))} />
              <button type="button" className={ghost + " px-2"} aria-label={ui(lang, "up")} onClick={() => move(i, -1)}>
                ↑
              </button>
              <button type="button" className={ghost + " px-2"} aria-label={ui(lang, "down")} onClick={() => move(i, 1)}>
                ↓
              </button>
              <button type="button" className={ghost + " px-2 text-red-600"} aria-label={ui(lang, "remove")} onClick={() => setDraft(draft.filter((_, j) => j !== i))}>
                ✕
              </button>
            </div>
          ))}
          <button type="button" className={ghost} onClick={() => setDraft([...draft, ""])}>
            + {ui(lang, "add")}
          </button>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className={ghost} onClick={() => setOpen(false)}>
              {ui(lang, "cancel")}
            </button>
            <button
              type="button"
              className={primary}
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await save(
                    k,
                    draft.map((s) => s.trim()).filter(Boolean),
                    { translated: false },
                  );
                  setOpen(false);
                } finally {
                  setBusy(false);
                }
              }}
            >
              {ui(lang, "save")}
            </button>
          </div>
        </div>
      </Sheet>
    </div>
  );
}

// ------------------------------------------------------------------ appearing sections (never hidden content)

/**
 * Soft appearance of a section when it scrolls into view (≤ 250 ms). A section already on screen at load is shown at
 * once, without animation: content is never hidden while the visitor waits.
 */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"shown" | "hidden" | "in">("shown");
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    setState("hidden");
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setState("in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px 15% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={className}
      style={state === "shown" ? undefined : { opacity: state === "in" ? 1 : 0, transform: state === "in" ? "none" : "translateY(8px)", transition: "opacity .25s ease-out, transform .25s ease-out" }}
    >
      {children}
    </div>
  );
}

/** Contact details of the business (Marque → Informations légales): one source for the whole site. */
export function useContact() {
  const legal = ((brand as unknown as { legal?: Record<string, string> }).legal ?? {}) as Record<string, string>;
  return {
    name: legal.company || brand.name,
    address: legal.address || "",
    email: legal.email || "",
    phone: legal.phone || "",
    phoneHref: legal.phone ? "tel:" + legal.phone.replace(/[^+\d]/g, "") : "",
    emailHref: legal.email ? "mailto:" + legal.email : "",
  };
}
