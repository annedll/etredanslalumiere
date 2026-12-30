// Injected by Usin (shop block: products, cart, one payment for several items, orders, management). Do not edit.
// Its tables (usin_products, usin_orders) are installed by Usin. Prices always come from the database.
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Cast, Check, Download, Film, ImagePlus, Lock, Minus, Music, Pencil, Play, Package, Plus, Settings2, ShoppingBag, Store, Trash2, Truck } from "lucide-react";
import { AccountInvite, rememberGuest } from "./auth";
import { useContent, useData, invalidate } from "./content";
import { CrudTable, SectionTitle, type AdminSection } from "./admin";
import { Badge, Button, ButtonLink, Card, EmptyState, Field, FormGrid, Input, plainText, RichText, RichTextarea, Select, Skeleton, Switch, Textarea, cn, confirmAction, toast, Dialog } from "./ui";
import { startCheckout, confirmPayment } from "./payments";
import { notify, post, token } from "./notify";
import { useSeo } from "./seo";
import { env } from "./env";
import { GiftCodeField } from "./gift";

const T: Record<string, Record<string, string>> = {
  fr: {
    add: "Ajouter au panier", added: "Ajouté au panier", cart: "Panier", seeCart: "Voir le panier", empty: "Votre panier est vide", continue: "Continuer mes achats",
    remove: "Retirer", qty: "Quantité", subtotal: "Sous-total", shipping: "Livraison", free: "Offerte", total: "Total", gift: "Carte cadeau", due: "À payer",
    delivery: "Réception", pickup: "Retrait sur place", ship: "Livraison à domicile", digital: "À télécharger", online: "Accès en ligne", address: "Adresse de livraison",
    contact: "Vos coordonnées", name: "Nom et prénom", email: "Email", phone: "Téléphone (facultatif)", note: "Un mot pour nous (facultatif)",
    pay: "Payer", order: "Commander", required: "Champ obligatoire", badEmail: "Email invalide", error: "Une erreur est survenue, réessayez.",
    outOfStock: "Plus assez de stock pour : {x}", unavailable: "Un article n'est plus disponible : il a été retiré du panier.", soldOut: "Épuisé", left: "Plus que {n}",
    thanks: "Merci pour votre commande !", thanksText: "Un email de confirmation vous a été envoyé.", waiting: "Paiement en cours de confirmation…",
    unpaid: "Cette commande n'est pas encore payée.", payRest: "Payer {x}", notFound: "Commande introuvable", orderN: "Commande n° {n}",
    download: "Télécharger", track: "Piste {n} sur {of}", resumed: "reprise à {at}", next: "Suivant", about: "Introduction", tracks1: "1 piste", tracksN: "{n} pistes", libEmpty: "Les vidéos et sons que vous achetez apparaîtront ici, prêts à être lus.", containsAudio1: "1 enregistrement audio", containsAudioN: "{n} enregistrements audio", containsVideo1: "1 vidéo", containsVideoN: "{n} vidéos", containsMixed: "{n} vidéos et sons", afterBuy: "Accessible juste après l'achat, dans « Ma bibliothèque » de votre compte.", extract: "Extrait", extractEnd: "Fin de l'extrait : la suite est accessible après l'achat.", locked: "Après achat", library: "Ma bibliothèque", open: "Accéder au contenu", close: "Fermer", cast: "Diffuser sur un écran", expired: "Lien expiré, rechargement…", freeFrom: "Livraison offerte dès {x}", cancelled: "Commande annulée", myOrders: "Mes commandes", noOrders: "Aucune commande pour l'instant.",
    s_pending: "En attente de paiement", s_paid: "Payée", s_preparing: "En préparation", s_shipped: "Envoyée", s_ready: "Prête à être retirée", s_done: "Terminée", s_cancelled: "Annulée",
    waiver: "J'accepte que le téléchargement soit disponible tout de suite et je renonce ainsi à mon droit de rétractation pour ce contenu numérique.", waiverNeeded: "Cochez la case pour pouvoir télécharger tout de suite.",
    all: "Tout", noProducts: "Aucun produit pour l'instant.", back: "Retour à la boutique", backAny: "Retour",
  },
  en: {
    add: "Add to cart", added: "Added to cart", cart: "Cart", seeCart: "View cart", empty: "Your cart is empty", continue: "Continue shopping",
    remove: "Remove", qty: "Quantity", subtotal: "Subtotal", shipping: "Delivery", free: "Free", total: "Total", gift: "Gift card", due: "To pay",
    delivery: "Delivery", pickup: "Pick up on site", ship: "Home delivery", digital: "To download", online: "Online access", address: "Delivery address",
    contact: "Your details", name: "Full name", email: "Email", phone: "Phone (optional)", note: "A note for us (optional)",
    pay: "Pay", order: "Order", required: "Required", badEmail: "Invalid email", error: "Something went wrong, try again.",
    outOfStock: "Not enough stock for: {x}", unavailable: "An item is no longer available: it was removed from the cart.", soldOut: "Sold out", left: "Only {n} left",
    thanks: "Thank you for your order!", thanksText: "A confirmation email has been sent to you.", waiting: "Confirming the payment…",
    unpaid: "This order is not paid yet.", payRest: "Pay {x}", notFound: "Order not found", orderN: "Order #{n}",
    download: "Download", track: "Track {n} of {of}", resumed: "resumed at {at}", next: "Next", about: "Introduction", tracks1: "1 track", tracksN: "{n} tracks", libEmpty: "The videos and sounds you buy will appear here, ready to play.", containsAudio1: "1 audio recording", containsAudioN: "{n} audio recordings", containsVideo1: "1 video", containsVideoN: "{n} videos", containsMixed: "{n} videos and sounds", afterBuy: "Available right after purchase, in « My library » in your account.", extract: "Preview", extractEnd: "End of the preview: the rest is available after purchase.", locked: "After purchase", library: "My library", open: "Open the content", close: "Close", cast: "Play on a screen", expired: "Link expired, reloading…", freeFrom: "Free delivery from {x}", cancelled: "Order cancelled", myOrders: "My orders", noOrders: "No orders yet.",
    s_pending: "Awaiting payment", s_paid: "Paid", s_preparing: "Being prepared", s_shipped: "Shipped", s_ready: "Ready to pick up", s_done: "Completed", s_cancelled: "Cancelled",
    waiver: "I agree that the download is available right away and I therefore give up my right of withdrawal for this digital content.", waiverNeeded: "Tick the box to download right away.",
    all: "All", noProducts: "No products yet.", back: "Back to the shop", backAny: "Back",
  },
  nl: {
    add: "In winkelmand", added: "Toegevoegd aan winkelmand", cart: "Winkelmand", seeCart: "Winkelmand bekijken", empty: "Uw winkelmand is leeg", continue: "Verder winkelen",
    remove: "Verwijderen", qty: "Aantal", subtotal: "Subtotaal", shipping: "Levering", free: "Gratis", total: "Totaal", gift: "Cadeaubon", due: "Te betalen",
    delivery: "Ontvangst", pickup: "Ophalen ter plaatse", ship: "Levering aan huis", digital: "Te downloaden", online: "Online toegang", address: "Leveringsadres",
    contact: "Uw gegevens", name: "Naam en voornaam", email: "E-mail", phone: "Telefoon (optioneel)", note: "Een woordje voor ons (optioneel)",
    pay: "Betalen", order: "Bestellen", required: "Verplicht veld", badEmail: "Ongeldig e-mailadres", error: "Er ging iets mis, probeer opnieuw.",
    outOfStock: "Niet genoeg voorraad voor: {x}", unavailable: "Een artikel is niet meer beschikbaar: het werd uit de winkelmand gehaald.", soldOut: "Uitverkocht", left: "Nog {n} over",
    thanks: "Bedankt voor uw bestelling!", thanksText: "U ontving een bevestiging per e-mail.", waiting: "Betaling wordt bevestigd…",
    unpaid: "Deze bestelling is nog niet betaald.", payRest: "{x} betalen", notFound: "Bestelling niet gevonden", orderN: "Bestelling nr. {n}",
    download: "Downloaden", track: "Track {n} van {of}", resumed: "hervat op {at}", next: "Volgende", about: "Inleiding", tracks1: "1 track", tracksN: "{n} tracks", libEmpty: "De video's en geluiden die u koopt verschijnen hier, klaar om af te spelen.", containsAudio1: "1 audio-opname", containsAudioN: "{n} audio-opnames", containsVideo1: "1 video", containsVideoN: "{n} video's", containsMixed: "{n} video's en geluiden", afterBuy: "Direct na aankoop beschikbaar, in « Mijn bibliotheek » van uw account.", extract: "Fragment", extractEnd: "Einde van het fragment: de rest is beschikbaar na aankoop.", locked: "Na aankoop", library: "Mijn bibliotheek", open: "Inhoud openen", close: "Sluiten", cast: "Afspelen op een scherm", expired: "Link verlopen, herladen…", freeFrom: "Gratis levering vanaf {x}", cancelled: "Bestelling geannuleerd", myOrders: "Mijn bestellingen", noOrders: "Nog geen bestellingen.",
    s_pending: "Wacht op betaling", s_paid: "Betaald", s_preparing: "In voorbereiding", s_shipped: "Verzonden", s_ready: "Klaar om op te halen", s_done: "Afgerond", s_cancelled: "Geannuleerd",
    waiver: "Ik ga ermee akkoord dat de download meteen beschikbaar is en zie daarmee af van mijn herroepingsrecht voor deze digitale inhoud.", waiverNeeded: "Vink het vakje aan om meteen te downloaden.",
    all: "Alles", noProducts: "Nog geen producten.", back: "Terug naar de winkel", backAny: "Terug",
  },
};
function useT() {
  const { lang } = useContent();
  return (k: string, vars: Record<string, string | number> = {}) => Object.entries(vars).reduce((s, [a, b]) => s.replace("{" + a + "}", String(b)), (T[lang] ?? T.en)[k] ?? T.fr[k] ?? k);
}

const money = (cents: number, lang = "fr") => new Intl.NumberFormat(lang, { style: "currency", currency: "EUR", maximumFractionDigits: cents % 100 ? 2 : 0 }).format((cents || 0) / 100);
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export type Product = {
  id: string; slug: string; title: string; summary: string | null; body: string | null; image_url: string | null; category: string | null;
  price_cents: number; compare_cents: number | null; kind: "physical" | "digital"; stock: number | null; is_published: boolean; sort_order: number;
};
export type OrderItem = { product_id: string; title: string; price_cents: number; qty: number; kind: string; image_url: string | null; file_url?: string | null; has_file?: boolean; has_content?: boolean };
export type Order = {
  id: string; number: number; name: string; email: string; status: "pending" | "paid" | "preparing" | "shipped" | "done" | "cancelled"; delivery: "none" | "pickup" | "shipping";
  address: string | null; subtotal_cents: number; shipping_cents: number; total_cents: number; gift_cents: number; due_cents?: number; created_at: string; items: OrderItem[];
};

// ------------------------------------------------------------------ cart (kept in the browser, prices read from the database)

type Line = { id: string; qty: number };
const KEY = "usin:cart";
let lines: Line[] = [];
const subs = new Set<() => void>();
try {
  lines = JSON.parse(localStorage.getItem(KEY) || "[]").filter((l: Line) => l && typeof l.id === "string" && l.qty > 0);
} catch {
  lines = [];
}
function setLines(next: Line[]) {
  lines = next.filter((l) => l.qty > 0).slice(0, 50);
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    /* private mode: the cart lives until the page is closed */
  }
  subs.forEach((f) => f());
}
if (typeof window !== "undefined")
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    try {
      lines = JSON.parse(e.newValue || "[]");
    } catch {
      lines = [];
    }
    subs.forEach((f) => f());
  });

/** Adds a product to the cart (qty added to what is already there). */
export function addToCart(id: string, qty = 1) {
  const cur = lines.find((l) => l.id === id);
  setLines(cur ? lines.map((l) => (l.id === id ? { ...l, qty: Math.min(99, l.qty + qty) } : l)) : [...lines, { id, qty: Math.min(99, qty) }]);
}
/** The cart: lines, number of items, change a quantity, remove, empty. */
export function useCart() {
  const l = useSyncExternalStore(
    (f) => (subs.add(f), () => void subs.delete(f)),
    () => lines,
    () => lines,
  );
  return {
    lines: l,
    count: l.reduce((n, x) => n + x.qty, 0),
    add: addToCart,
    setQty: (id: string, qty: number) => setLines(lines.map((x) => (x.id === id ? { ...x, qty: Math.max(0, Math.min(99, qty)) } : x))),
    remove: (id: string) => setLines(lines.filter((x) => x.id !== id)),
    clear: () => setLines([]),
  };
}

/** Published products (translated automatically), in the manager's order. */
export function useProducts() {
  const { supabase } = useContent();
  return useData<Product[]>("shop:products", async () => {
    if (!supabase) return { data: [], error: null };
    const res = await supabase.from("usin_products").select("id, slug, title, summary, body, image_url, category, price_cents, compare_cents, kind, stock, is_published, sort_order, i18n").eq("is_published", true).order("sort_order").order("title");
    return { data: res.data ?? [], error: res.error };
  });
}

/** Gift cards installed in this app (the gift cards block is used): the « J'ai une carte cadeau » field is offered. */
function useGiftsOn() {
  const { supabase } = useContent();
  return (
    useData<boolean>("shop:gifts-on", async () => {
      if (!supabase) return { data: false, error: null };
      const { error } = await supabase.rpc("usin_gift_check", { p_code: "" });
      return { data: !error, error: null };
    }).data === true
  );
}

function Price({ p, className }: { p: Pick<Product, "price_cents" | "compare_cents">; className?: string }) {
  const { lang } = useContent();
  return (
    <span className={cn("inline-flex flex-wrap items-baseline gap-2", className)}>
      <span className="font-semibold text-neutral-900 dark:text-neutral-100">{money(p.price_cents, lang)}</span>
      {p.compare_cents && p.compare_cents > p.price_cents ? <span className="text-sm text-neutral-500 line-through">{money(p.compare_cents, lang)}</span> : null}
    </span>
  );
}

/** « Ajouter au panier » button of a product (disabled when sold out). */
export function AddToCartButton({ product, qty = 1, cartPath = "/panier", className, size = "md" }: { product: Pick<Product, "id" | "stock" | "kind">; qty?: number; cartPath?: string; className?: string; size?: "sm" | "md" | "lg" }) {
  const t = useT();
  const nav = useNavigate();
  const { lines: l } = useCart();
  const inCart = l.find((x) => x.id === product.id)?.qty ?? 0;
  const soldOut = product.stock !== null && product.stock <= 0;
  const full = product.kind === "digital" ? inCart > 0 : product.stock !== null && inCart + qty > product.stock;
  if (soldOut)
    return (
      <Button size={size} variant="secondary" disabled className={className}>
        {t("soldOut")}
      </Button>
    );
  if (full)
    return (
      <Button size={size} variant="secondary" className={className} onClick={() => nav(cartPath)}>
        <Check className="size-4" /> {t("seeCart")}
      </Button>
    );
  return (
    <Button
      size={size}
      className={className}
      onClick={() => {
        addToCart(product.id, product.kind === "digital" ? 1 : qty);
        toast(t("added"));
      }}
    >
      <ShoppingBag className="size-4" /> {t("add")}
    </Button>
  );
}

/** Cart icon with the number of items, for the header (<CartButton /> in the actions of the shell). */
export function CartButton({ to = "/panier", className }: { to?: string; className?: string }) {
  const t = useT();
  const { count } = useCart();
  return (
    <Link to={to} aria-label={`${t("cart")} (${count})`} className={cn("relative inline-grid size-11 place-items-center rounded-full transition hover:bg-black/5 dark:hover:bg-white/10", className)}>
      <ShoppingBag className="size-5" />
      {count > 0 && <span className="absolute right-1 top-1 grid min-w-5 place-items-center rounded-full bg-[var(--brand)] px-1 text-[11px] font-bold leading-5 text-white">{count > 99 ? "99+" : count}</span>}
    </Link>
  );
}

/**
 * Product grid: photo, name, price, « Ajouter au panier ». Filter chips when there are several categories.
 * <Route path="/boutique" element={<ProductList />} />   category: only that category.
 */
export function ProductList({ category, base = "/boutique", cartPath = "/panier" }: { category?: string; base?: string; cartPath?: string }) {
  const t = useT();
  const { data, loading } = useProducts();
  const [cat, setCat] = useState("");
  const all = (data ?? []).filter((p) => !category || p.category === category);
  const cats = [...new Set(all.map((p) => p.category).filter(Boolean) as string[])];
  const list = all.filter((p) => !cat || p.category === cat);
  if (loading)
    return (
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="aspect-[3/4]" />
        ))}
      </div>
    );
  if (!all.length) return <EmptyState title={t("noProducts")} icon={<Store className="size-8" />} />;
  const chip = (on: boolean) => cn("min-h-10 shrink-0 rounded-full border px-4 text-sm font-medium transition", on ? "border-[var(--brand)] bg-[var(--brand)] text-white" : "border-neutral-200 hover:border-neutral-400 dark:border-neutral-700");
  return (
    <div className="space-y-5">
      {!category && cats.length > 1 && (
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <button type="button" className={chip(!cat)} onClick={() => setCat("")}>
            {t("all")}
          </button>
          {cats.map((c) => (
            <button key={c} type="button" className={chip(cat === c)} onClick={() => setCat(c)}>
              {c}
            </button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
        {list.map((p) => (
          <Card key={p.id} className="flex min-w-0 flex-col overflow-hidden p-0">
            <Link to={`${base}/${p.slug}`} className="group block">
              <div className="aspect-square overflow-hidden bg-neutral-100 dark:bg-neutral-800">
                {p.image_url ? <img src={p.image_url} alt="" loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" /> : <Package className="m-auto h-full w-10 text-neutral-400" />}
              </div>
              <div className="space-y-1 p-3 sm:p-4">
                <h3 className="line-clamp-2 font-semibold text-neutral-900 dark:text-neutral-100">{p.title}</h3>
                <Price p={p} />
                {p.stock !== null && p.stock > 0 && p.stock <= 3 && <p className="text-xs text-amber-700 dark:text-amber-400">{t("left", { n: p.stock })}</p>}
              </div>
            </Link>
            <div className="mt-auto p-3 pt-0 sm:p-4 sm:pt-0">
              <AddToCartButton product={p} cartPath={cartPath} size="sm" className="w-full" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/** A product: photo, text, price, quantity, add to cart. <Route path="/boutique/:slug" element={<ProductPage />} /> */
export function ProductPage({ slug: given, base = "/boutique", cartPath = "/panier" }: { slug?: string; base?: string; cartPath?: string }) {
  const navigate = useNavigate();
  const t = useT();
  const { slug: param = "" } = useParams();
  const slug = given ?? param;
  const { data, loading } = useProducts();
  const p = (data ?? []).find((x) => x.slug === slug);
  const [qty, setQty] = useState(1);
  useSeo({
    title: p?.title,
    description: plainText(p?.summary || p?.body).slice(0, 160) || undefined,
    image: p?.image_url || undefined,
    jsonLd: p
      ? { "@context": "https://schema.org", "@type": "Product", name: p.title, image: p.image_url || undefined, description: p.summary || undefined, offers: { "@type": "Offer", price: (p.price_cents / 100).toFixed(2), priceCurrency: "EUR", availability: p.stock !== null && p.stock <= 0 ? "https://schema.org/OutOfStock" : "https://schema.org/InStock" } }
      : undefined,
  });
  if (loading) return <Skeleton className="h-96" />;
  if (!p) return <EmptyState title={t("noProducts")} action={<ButtonLink to={base}>{t("back")}</ButtonLink>} />;
  const max = p.kind === "digital" ? 1 : Math.min(99, p.stock ?? 99);
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-10">
      <div className="aspect-square overflow-hidden rounded-3xl bg-neutral-100 dark:bg-neutral-800">{p.image_url ? <img src={p.image_url} alt={p.title} className="h-full w-full object-cover" /> : <Package className="m-auto h-full w-16 text-neutral-400" />}</div>
      <div className="min-w-0 space-y-5">
        {/* Back to where the visitor came from (a category page, the home page…), else to the shop. */}
        <Link to={base} className="text-sm text-[var(--brand)]" onClick={(e) => { const idx = (window.history.state as { idx?: number } | null)?.idx; if (idx ? idx > 0 : window.history.length > 1) { e.preventDefault(); navigate(-1); } }}>
          ← {t("backAny")}
        </Link>
        <h1 className="text-3xl font-bold text-neutral-900 dark:text-neutral-100">{p.title}</h1>
        <Price p={p} className="text-xl" />
        {p.summary && <p className="text-lg text-neutral-700 dark:text-neutral-300">{p.summary}</p>}
        {p.kind === "digital" && <DigitalBadge id={p.id} />}
        {p.stock !== null && p.stock > 0 && p.stock <= 3 && <p className="text-sm text-amber-700 dark:text-amber-400">{t("left", { n: p.stock })}</p>}
        <div className="flex flex-wrap items-center gap-3">
          {max > 1 && <Stepper value={qty} max={max} onChange={setQty} />}
          <AddToCartButton product={p} qty={qty} cartPath={cartPath} size="lg" />
        </div>
        {p.body && <div className="whitespace-pre-line leading-relaxed text-neutral-700 dark:text-neutral-300"><RichText text={p.body} /></div>}
        {p.kind === "digital" && <ProductMedia id={p.id} />}
      </div>
    </div>
  );
}

function Stepper({ value, onChange, max = 99 }: { value: number; onChange: (n: number) => void; max?: number }) {
  const t = useT();
  return (
    <div className="inline-flex items-center rounded-full border border-neutral-200 dark:border-neutral-700" role="group" aria-label={t("qty")}>
      <button type="button" className="grid size-11 place-items-center rounded-full disabled:opacity-40" disabled={value <= 1} onClick={() => onChange(value - 1)} aria-label="-1">
        <Minus className="size-4" />
      </button>
      <span className="w-8 text-center font-semibold tabular-nums">{value}</span>
      <button type="button" className="grid size-11 place-items-center rounded-full disabled:opacity-40" disabled={value >= max} onClick={() => onChange(value + 1)} aria-label="+1">
        <Plus className="size-4" />
      </button>
    </div>
  );
}

/**
 * The cart and its payment: items, quantities, delivery (as set in Gestion), contact, gift card (when the gift cards
 * block is used), one payment. <Route path="/panier" element={<CartPage />} />
 */
export function CartPage({ continuePath = "/boutique", orderPath = "/commande" }: { continuePath?: string; orderPath?: string }) {
  const t = useT();
  const nav = useNavigate();
  const { supabase, lang, get, user, session } = useContent();
  const cart = useCart();
  // Private page (Google does not index a cart).
  useSeo({ title: t("cart"), noindex: true });
  const { data: products, loading } = useProducts();
  const giftsOn = useGiftsOn();
  const modes = String(get("shop.delivery") || "pickup");
  const shipFee = Number(get("shop.shipping_cents")) || 0;
  const freeFrom = Number(get("shop.free_from_cents")) || 0;
  const pickupText = String(get("shop.pickup_text") || "");
  const [delivery, setDelivery] = useState<"pickup" | "shipping">(modes === "shipping" ? "shipping" : "pickup");
  const [f, setF] = useState({ name: "", email: "", phone: "", address: "", note: "" });
  const [gift, setGift] = useState({ code: "", balance: 0 });
  const [waiver, setWaiver] = useState(false);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (user?.email) setF((x) => (x.email ? x : { ...x, email: user.email ?? "" }));
  }, [user?.email]);
  const rows = useMemo(() => cart.lines.map((l) => ({ ...l, p: (products ?? []).find((p) => p.id === l.id) })).filter((r) => r.p) as (Line & { p: Product })[], [cart.lines, products]);
  // Lines whose product was removed or unpublished leave the cart.
  useEffect(() => {
    if (!loading && products && cart.lines.some((l) => !products.find((p) => p.id === l.id))) {
      cart.lines.filter((l) => !products.find((p) => p.id === l.id)).forEach((l) => cart.remove(l.id));
      toast(t("unavailable"), "error");
    }
  }, [loading, products]);
  const physical = rows.some((r) => r.p.kind === "physical");
  const digital = rows.some((r) => r.p.kind === "digital");
  const subtotal = rows.reduce((s, r) => s + r.p.price_cents * (r.p.kind === "digital" ? 1 : r.qty), 0);
  const shipping = physical && delivery === "shipping" ? (freeFrom > 0 && subtotal >= freeFrom ? 0 : shipFee) : 0;
  const total = subtotal + shipping;
  const giftUse = gift.code ? Math.min(gift.balance, total) : 0;
  const due = total - giftUse;

  const pay = async () => {
    const e: Record<string, string> = {};
    if (!f.name.trim()) e.name = t("required");
    if (!EMAIL.test(f.email.trim())) e.email = t("badEmail");
    if (physical && delivery === "shipping" && !f.address.trim()) e.address = t("required");
    if (digital && !waiver) e.waiver = t("waiverNeeded");
    setErrs(e);
    if (Object.keys(e).length || !supabase || !rows.length) return;
    setBusy(true);
    const { data, error } = await supabase.rpc("usin_shop_checkout", {
      p_items: rows.map((r) => ({ product_id: r.id, qty: r.qty })), p_name: f.name, p_email: f.email, p_phone: f.phone,
      p_delivery: physical ? delivery : "none", p_address: f.address, p_note: f.note, p_gift: gift.code || null, p_waiver: digital ? waiver : false,
    });
    if (error) {
      setBusy(false);
      const m = /out of stock: (.*)/.exec(error.message);
      if (/unavailable/.test(error.message)) invalidate("shop:products");
      return setErrs({ pay: m ? t("outOfStock", { x: m[1] }) : /unavailable/.test(error.message) ? t("unavailable") : /waiver/.test(error.message) ? t("waiverNeeded") : t("error") });
    }
    const r = data as { id: string; due_cents: number; paid: boolean };
    const summary = rows.map((x) => `${x.qty} × ${x.p.title}`).join(", ");
    cart.clear();
    rememberGuest(f.email);
    invalidate("shop:products");
    if (r.paid) {
      notify("order.new", { name: f.name, email: f.email, phone: f.phone, description: summary, amount: money(total, lang), reference: "shop:" + r.id }, supabase);
      return nav(`${orderPath}/${r.id}`);
    }
    try {
      await startCheckout({ amount: r.due_cents / 100, description: summary.slice(0, 200), reference: "shop:" + r.id, email: f.email, accessToken: session?.access_token, successPath: `${orderPath}/${r.id}` });
    } catch (err) {
      setBusy(false);
      nav(`${orderPath}/${r.id}`);
      toast((err as Error).message || t("error"), "error");
    }
  };

  if (loading && !products) return <Skeleton className="h-80" />;
  if (!rows.length) return <EmptyState title={t("empty")} icon={<ShoppingBag className="size-8" />} action={<ButtonLink to={continuePath}>{t("continue")}</ButtonLink>} />;
  const chip = (on: boolean) => cn("flex min-h-12 items-center gap-3 rounded-2xl border px-4 py-2 text-left font-medium transition", on ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)] ring-1 ring-[var(--brand)]" : "border-neutral-200 dark:border-neutral-800");
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5 lg:gap-8">
      <div className="min-w-0 space-y-6 lg:col-span-3">
        <Card className="divide-y divide-neutral-200 p-0 dark:divide-neutral-800">
          {rows.map((r) => (
            <div key={r.id} className="flex gap-3 p-4 sm:gap-4">
              <div className="size-20 shrink-0 overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-800">{r.p.image_url ? <img src={r.p.image_url} alt="" className="h-full w-full object-cover" /> : <Package className="m-auto h-full w-6 text-neutral-400" />}</div>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 font-semibold">{r.p.title}</p>
                  <p className="shrink-0 font-semibold tabular-nums">{money(r.p.price_cents * (r.p.kind === "digital" ? 1 : r.qty), lang)}</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {r.p.kind === "digital" ? <span className="text-sm text-neutral-600 dark:text-neutral-400">{t("digital")}</span> : <Stepper value={r.qty} max={Math.min(99, r.p.stock ?? 99)} onChange={(n) => cart.setQty(r.id, n)} />}
                  <Button variant="ghost" size="sm" onClick={() => cart.remove(r.id)}>
                    <Trash2 className="size-4" /> {t("remove")}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </Card>
        {physical && modes !== "none" && (
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">{t("delivery")}</h2>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(modes === "pickup" || modes === "both") && (
                <button type="button" className={chip(delivery === "pickup")} onClick={() => setDelivery("pickup")}>
                  <Store className="size-5 shrink-0" />
                  <span>
                    <span className="block">{t("pickup")}</span>
                    <span className="block text-sm font-normal opacity-80">{t("free")}</span>
                  </span>
                </button>
              )}
              {(modes === "shipping" || modes === "both") && (
                <button type="button" className={chip(delivery === "shipping")} onClick={() => setDelivery("shipping")}>
                  <Truck className="size-5 shrink-0" />
                  <span>
                    <span className="block">{t("ship")}</span>
                    <span className="block text-sm font-normal opacity-80">
                      {shipFee ? money(shipFee, lang) : t("free")}
                      {freeFrom > 0 && shipFee > 0 ? ` · ${t("freeFrom", { x: money(freeFrom, lang) })}` : ""}
                    </span>
                  </span>
                </button>
              )}
            </div>
            {delivery === "pickup" && pickupText && <p className="whitespace-pre-line rounded-2xl bg-[var(--brand)]/5 p-4 text-sm">{pickupText}</p>}
          </section>
        )}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">{t("contact")}</h2>
          <FormGrid>
            <Field label={t("name")} error={errs.name}>
              <Input autoComplete="name" value={f.name} maxLength={120} onChange={(e) => setF({ ...f, name: e.target.value })} />
            </Field>
            <Field label={t("email")} error={errs.email}>
              <Input type="email" inputMode="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
            </Field>
            <Field label={t("phone")}>
              <Input type="tel" autoComplete="tel" value={f.phone} maxLength={40} onChange={(e) => setF({ ...f, phone: e.target.value })} />
            </Field>
          </FormGrid>
          {physical && delivery === "shipping" && (
            <Field label={t("address")} error={errs.address}>
              <Textarea autoComplete="street-address" rows={3} maxLength={500} value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} />
            </Field>
          )}
          <Field label={t("note")}>
            <Textarea rows={2} maxLength={1000} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />
          </Field>
        </section>
      </div>
      <aside className="min-w-0 lg:sticky lg:top-24 lg:col-span-2 lg:self-start">
        <Card className="space-y-3 p-5">
          <h2 className="text-lg font-semibold">{t("cart")}</h2>
          <dl className="space-y-1.5 text-sm">
            <div className="flex justify-between gap-2">
              <dt>{t("subtotal")}</dt>
              <dd className="tabular-nums">{money(subtotal, lang)}</dd>
            </div>
            {physical && delivery === "shipping" && (
              <div className="flex justify-between gap-2">
                <dt>{t("shipping")}</dt>
                <dd className="tabular-nums">{shipping ? money(shipping, lang) : t("free")}</dd>
              </div>
            )}
            {giftUse > 0 && (
              <div className="flex justify-between gap-2 text-green-700 dark:text-green-400">
                <dt>{t("gift")}</dt>
                <dd className="tabular-nums">− {money(giftUse, lang)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-2 border-t border-neutral-200 pt-2 text-base font-semibold dark:border-neutral-800">
              <dt>{giftUse > 0 ? t("due") : t("total")}</dt>
              <dd className="tabular-nums">{money(due, lang)}</dd>
            </div>
          </dl>
          {digital && (
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" className="mt-1" checked={waiver} onChange={(e) => setWaiver(e.target.checked)} />
              <span>{t("waiver")}</span>
            </label>
          )}
          {errs.waiver && <p className="text-sm text-red-600">{errs.waiver}</p>}
          {giftsOn && total > 0 && <GiftCodeField value={gift.code} total={total} onChange={(code, balance) => setGift({ code, balance })} />}
          {errs.pay && <p className="text-sm text-red-600">{errs.pay}</p>}
          <Button size="lg" className="w-full" loading={busy} onClick={pay}>
            {due > 0 ? `${t("pay")} ${money(due, lang)}` : t("order")}
          </Button>
          <Link to={continuePath} className="block text-center text-sm text-[var(--brand)]">
            {t("continue")}
          </Link>
        </Card>
      </aside>
    </div>
  );
}

const notifyBase = env.paymentsUrl ? env.paymentsUrl.replace("/api/pay/", "/api/app-notify/") : "";
/** A private file bought: a short-lived link asked to Usin (checked against the paid order), then opened. */
function DownloadButton({ order, product }: { order: string; product: string }) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  return (
    <Button size="sm" variant="secondary" loading={busy} onClick={async () => {
      setBusy(true);
      const res = await fetch(notifyBase + "/shop/file", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ order, product }) }).catch(() => null);
      setBusy(false);
      const j = res?.ok ? ((await res.json()) as { url: string }) : null;
      if (!j?.url) return toast(t("error"), "error");
      window.location.href = j.url;
    }}>
      <Download className="size-4" /> {t("download")}
    </Button>
  );
}

type Track = { title: string; kind: "video" | "audio"; url: string; duration: number | null; text: string; images: string[] };
type Content = { body: string; images: string[]; media: Track[] };
type Summary = { title: string; kind: "video" | "audio"; duration: number | null; preview: boolean; from?: number | null; to?: number | null };

/** 754 s → « 12:34 », 4 800 s → « 1:20:00 ». */
const clock = (s: number | null | undefined) => {
  if (!s || !isFinite(s)) return "";
  const t = Math.round(s), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), sec = String(t % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
};
/** A total for people: « 1 h 20 », « 45 min ». */
const total = (s: number) => {
  const m = Math.round(s / 60);
  return m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? " " + String(m % 60).padStart(2, "0") : ""}` : `${Math.max(1, m)} min`;
};
const store = {
  get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string | null) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* private mode */ } },
};
const contentApi = async (path: string, body: object) => {
  const res = await fetch(notifyBase + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  return res?.ok ? res.json() : null;
};

/** AirPlay (Safari) and Chromecast / screens (Remote Playback, Chrome and Android): the button only shows when a screen is there. */
function useCast(el: HTMLMediaElement | null) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!el) return;
    type Remote = { watchAvailability: (cb: (a: boolean) => void) => Promise<number>; cancelWatchAvailability: (id?: number) => Promise<void> };
    const r = (el as HTMLMediaElement & { remote?: Remote }).remote;
    let id: number | undefined;
    r?.watchAvailability((a) => setOn(a)).then((x) => (id = x)).catch(() => setOn(false));
    const apple = (e: Event) => setOn((e as Event & { availability?: string }).availability === "available");
    el.addEventListener("webkitplaybacktargetavailabilitychanged", apple);
    return () => { r?.cancelWatchAvailability(id).catch(() => {}); el.removeEventListener("webkitplaybacktargetavailabilitychanged", apple); };
  }, [el]);
  const pick = () => {
    const x = el as (HTMLMediaElement & { remote?: { prompt: () => Promise<void> }; webkitShowPlaybackTargetPicker?: () => void }) | null;
    if (x?.webkitShowPlaybackTargetPicker) x.webkitShowPlaybackTargetPicker();
    else x?.remote?.prompt().catch(() => {});
  };
  return { on, pick };
}

/** Images that go with a track or the whole content: tap to see them full size. */
function Gallery({ urls }: { urls: string[] }) {
  if (!urls.length) return null;
  return (
    <div className={cn("grid gap-3", urls.length > 1 && "grid-cols-2 sm:grid-cols-3")}>
      {urls.map((u, i) => (
        <a key={i} href={u} target="_blank" rel="noopener" className="block overflow-hidden rounded-2xl bg-neutral-100 dark:bg-neutral-800">
          <img src={u} alt="" loading="lazy" className={cn("w-full object-cover transition hover:scale-[1.02]", urls.length > 1 && "aspect-square")} onContextMenu={(e) => e.preventDefault()} />
        </a>
      ))}
    </div>
  );
}

/**
 * The player of the content bought: the tracks in order (the next one starts by itself), each with its own text and
 * images; it picks up where the person stopped (per track, on this device), shows what is finished, and works with
 * AirPlay, Chromecast, picture-in-picture, full screen and the lock-screen controls.
 */
function Playlist({ product, title, cover, c, reload }: { product: string; title: string; cover?: string | null; c: Content; reload: () => Promise<void> }) {
  const t = useT();
  const n = c.media.length;
  const doneKey = `usin:done:${product}`;
  const [done, setDone] = useState<number[]>(() => { try { return JSON.parse(store.get(doneKey) || "[]"); } catch { return []; } });
  const [i, setI] = useState(() => {
    const last = Number(store.get(`usin:last:${product}`));
    return last >= 0 && last < n ? last : 0;
  });
  const [el, setEl] = useState<HTMLMediaElement | null>(null);
  const [resumed, setResumed] = useState("");
  const auto = useRef(false);
  const retried = useRef(0);
  const cast = useCast(el);
  const tr = c.media[i];
  const posKey = `usin:pos:${product}:${i}`;
  useEffect(() => { store.set(`usin:last:${product}`, String(i)); setResumed(""); }, [i, product]);
  useEffect(() => {
    if (!el || !tr || !("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: tr.title, album: title, artwork: cover ? [{ src: cover, sizes: "512x512" }] : [] });
    navigator.mediaSession.setActionHandler("previoustrack", i > 0 ? () => { auto.current = true; setI(i - 1); } : null);
    navigator.mediaSession.setActionHandler("nexttrack", i < n - 1 ? () => { auto.current = true; setI(i + 1); } : null);
  }, [el, tr, i, n, title, cover]);
  if (!tr) return <p className="text-neutral-600 dark:text-neutral-400">{c.body}</p>;
  const finish = () => {
    store.set(posKey, null);
    const d = [...new Set([...done, i])];
    setDone(d);
    store.set(doneKey, JSON.stringify(d));
    if (i < n - 1) { auto.current = true; setI(i + 1); }
  };
  const media = {
    ref: setEl, key: tr.url, src: tr.url, controls: true, preload: "metadata", controlsList: "nodownload", "x-webkit-airplay": "allow",
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    onLoadedMetadata: (e: React.SyntheticEvent<HTMLMediaElement>) => {
      const m = e.currentTarget, at = Number(store.get(posKey));
      if (at > 5 && (!m.duration || at < m.duration - 10)) { m.currentTime = at; setResumed(clock(at)); }
      if (auto.current) { auto.current = false; m.play().catch(() => {}); }
    },
    onTimeUpdate: (e: React.SyntheticEvent<HTMLMediaElement>) => {
      const m = e.currentTarget;
      if (Math.floor(m.currentTime) % 5 === 0) store.set(posKey, String(Math.floor(m.currentTime)));
    },
    onPause: (e: React.SyntheticEvent<HTMLMediaElement>) => store.set(posKey, String(Math.floor(e.currentTarget.currentTime))),
    onEnded: finish,
    onError: async (e: React.SyntheticEvent<HTMLMediaElement>) => {
      const at = Math.floor(e.currentTarget.currentTime);
      if (at) store.set(posKey, String(at));
      // An expired link is renewed once; a file that is really missing does not loop.
      if (Date.now() - retried.current < 60_000) return toast(t("error"), "error");
      retried.current = Date.now();
      toast(t("expired"));
      auto.current = true;
      await reload();
    },
  } as const;
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start lg:gap-x-6">
      <div className="min-w-0 space-y-4 lg:col-start-1 lg:row-start-1">
        {tr.kind === "audio" ? (
          <div className="space-y-4 rounded-3xl bg-[var(--brand)]/10 p-4 sm:p-6">
            <div className="mx-auto aspect-square w-full max-w-[11rem] overflow-hidden sm:max-w-[16rem] rounded-3xl bg-[var(--brand)]/15 shadow-lg">
              {cover ? <img src={cover} alt="" className="size-full object-cover" /> : <Music className="m-auto mt-[40%] size-12 text-[var(--brand)]" />}
            </div>
            <audio {...media} className="w-full" />
          </div>
        ) : <video {...media} playsInline poster={cover ?? undefined} className="aspect-video w-full rounded-3xl bg-black" />}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm text-neutral-500">{t("track", { n: i + 1, of: n })}{tr.duration ? " · " + clock(tr.duration) : ""}{resumed && " · " + t("resumed", { at: resumed })}</p>
            <h3 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">{tr.title}</h3>
          </div>
          <div className="flex gap-2">
            {cast.on && <Button size="sm" variant="secondary" onClick={cast.pick}><Cast className="size-4" /> {t("cast")}</Button>}
            {i < n - 1 && <Button size="sm" variant="ghost" onClick={() => { auto.current = true; setI(i + 1); }}>{t("next")} →</Button>}
          </div>
        </div>
      </div>
      {n > 1 && (
        <ol className="space-y-1 rounded-2xl border border-black/5 p-1 lg:sticky lg:top-4 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:border-0 lg:p-0 dark:border-white/10">
          {c.media.map((m, k) => (
            <li key={k}>
              <button type="button" onClick={() => { auto.current = true; setI(k); }} aria-current={k === i}
                className={cn("flex min-h-12 w-full items-center gap-3 rounded-2xl px-3 py-2 text-left transition", k === i ? "bg-[var(--brand)]/10 text-[var(--brand)]" : "hover:bg-black/5 dark:hover:bg-white/5")}>
                <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold", done.includes(k) ? "bg-[var(--brand)] text-white" : "bg-black/5 dark:bg-white/10")}>
                  {done.includes(k) ? <Check className="size-4" /> : k + 1}
                </span>
                <span className="min-w-0 flex-1 truncate">{m.title}</span>
                <span className="shrink-0 text-xs tabular-nums opacity-60">{clock(m.duration)}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
      <div className="min-w-0 space-y-4 lg:col-start-1 lg:row-start-2">
        {tr.text && <div className="whitespace-pre-line leading-relaxed text-neutral-700 dark:text-neutral-300"><RichText text={tr.text} /></div>}
        <Gallery urls={tr.images} />
        {(c.body || c.images.length > 0) && (
          <details open className="group rounded-2xl border border-black/10 p-4 dark:border-white/10">
            <summary className="flex cursor-pointer list-none items-center justify-between font-medium">{t("about")}<Plus className="size-4 transition group-open:rotate-45" /></summary>
            <div className="mt-3 space-y-4">
              {c.body && <div className="whitespace-pre-line leading-relaxed text-neutral-700 dark:text-neutral-300"><RichText text={c.body} /></div>}
              <Gallery urls={c.images} />
            </div>
          </details>
        )}
      </div>
    </div>
  );
}

/** Opens what a paid product gives access to, checked by Usin against the order. */
function ContentDialog({ order, product, title, cover, open, onClose }: { order: string; product: string; title: string; cover?: string | null; open: boolean; onClose: () => void }) {
  const t = useT();
  const [c, setC] = useState<Content | null>(null);
  const [failed, setFailed] = useState(false);
  const load = async () => {
    const j = await contentApi("/shop/content", { order, product });
    if (j) setC(j); else setFailed(true);
  };
  useEffect(() => { if (open && !c) load(); }, [open]);
  return (
    <Dialog open={open} onClose={onClose} title={title} wide>
      {c ? <Playlist product={product} title={title} cover={cover} c={c} reload={load} /> : failed ? <p className="text-neutral-600 dark:text-neutral-400">{t("error")}</p> : <Skeleton className="aspect-video w-full" />}
    </Dialog>
  );
}
function MemberContent({ order, product, title, cover }: { order: string; product: string; title: string; cover?: string | null }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}><Play className="size-4" /> {t("open")}</Button>
      <ContentDialog order={order} product={product} title={title} cover={cover} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

/** « Ma bibliothèque »: every video and sound the signed-in customer bought, ready to play, where they stopped. */
export function MyLibrary() {
  const t = useT();
  const { supabase, user } = useContent();
  const [open, setOpen] = useState<string | null>(null);
  const { data, loading } = useData<{ order_id: string; product_id: string; title: string; image_url: string | null; count: number; duration: number }[]>(user ? "shop:library:" + user.id : null, async () => {
    const res = await supabase!.rpc("usin_my_library");
    return { data: res.data ?? [], error: null };
  });
  if (loading) return <Skeleton className="h-40" />;
  if (!data?.length) return <EmptyState title={t("libEmpty")} icon={<Play className="size-8" />} />;
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {data.map((x) => (
        <div key={x.product_id}>
          <button type="button" onClick={() => setOpen(x.product_id)} className="group block w-full text-left">
            <Card className="overflow-hidden transition group-hover:shadow-lg">
              <div className="relative aspect-video bg-[var(--brand)]/10">
                {x.image_url && <img src={x.image_url} alt="" loading="lazy" className="size-full object-cover" />}
                <span className="absolute inset-0 grid place-items-center"><span className="grid size-14 place-items-center rounded-full bg-white/90 text-[var(--brand)] shadow-lg transition group-hover:scale-110"><Play className="ml-0.5 size-6" /></span></span>
              </div>
              <div className="space-y-1 p-4">
                <p className="font-semibold">{x.title}</p>
                <p className="text-sm text-neutral-600 dark:text-neutral-400">{t(x.count > 1 ? "tracksN" : "tracks1", { n: x.count })}{x.duration ? " · " + total(x.duration) : ""}</p>
              </div>
            </Card>
          </button>
          <ContentDialog order={x.order_id} product={x.product_id} title={x.title} cover={x.image_url} open={open === x.product_id} onClose={() => setOpen(null)} />
        </div>
      ))}
    </div>
  );
}

/** « À télécharger », or « Accès en ligne » for videos and sounds played in the library. */
function DigitalBadge({ id }: { id: string }) {
  const t = useT();
  const { supabase } = useContent();
  const { data } = useData<Summary[]>(supabase ? "shop:media:" + id : null, async () => {
    const res = await supabase!.rpc("usin_product_media", { p_id: id });
    return { data: (res.data as Summary[]) ?? [], error: null };
  });
  const online = !!data?.length;
  return <Badge tone="neutral">{online ? <Play className="mr-1 inline size-3.5" /> : <Download className="mr-1 inline size-3.5" />}{t(online ? "online" : "digital")}</Badge>;
}

/** The free extract of a track: only the part chosen by the manager (from → to), stopped at its end. */
function Extract({ kind, url, from, to, onEnd, shown, elRef }: { kind: "video" | "audio"; url: string; from: number; to: number | null; onEnd: () => void; shown: boolean; elRef: (el: HTMLMediaElement | null) => void }) {
  const t = useT();
  const [ended, setEnded] = useState(false);
  const props = {
    ref: elRef, src: url + (url.includes("#") ? "" : `#t=${from}${to ? "," + to : ""}`), controls: true, playsInline: true, preload: "metadata", controlsList: "nodownload",
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    onLoadedMetadata: (e: React.SyntheticEvent<HTMLMediaElement>) => { if (e.currentTarget.currentTime < from) e.currentTarget.currentTime = from; },
    onTimeUpdate: (e: React.SyntheticEvent<HTMLMediaElement>) => {
      const m = e.currentTarget;
      if (to && m.currentTime >= to) { m.pause(); m.currentTime = from; setEnded(true); onEnd(); }
      else if (m.currentTime < from - 0.5) m.currentTime = from;
    },
    onPlay: () => setEnded(false),
  } as const;
  return (
    <div className={cn("space-y-2", !shown && "hidden")}>
      {kind === "audio" ? <audio {...props} className="w-full" /> : <video {...props} className="aspect-video w-full rounded-2xl bg-black" />}
      {ended && <p className="text-center text-sm text-neutral-600 dark:text-neutral-400">{t("extractEnd")}</p>}
    </div>
  );
}

/** On a product's page: what it contains (titles, durations) and the free extracts, ready to play on the first tap. */
function ProductMedia({ id }: { id: string }) {
  const t = useT();
  const { supabase } = useContent();
  const [playing, setPlaying] = useState<number | null>(null);
  const [urls, setUrls] = useState<Record<number, string>>({});
  const els = useRef<Record<number, HTMLMediaElement | null>>({});
  const { data } = useData<Summary[]>(supabase ? "shop:media:" + id : null, async () => {
    const res = await supabase!.rpc("usin_product_media", { p_id: id });
    return { data: (res.data as Summary[]) ?? [], error: null };
  });
  // The extracts' links are asked in advance: a tap plays at once.
  useEffect(() => {
    (data ?? []).forEach((m, k) => {
      if (m.preview && !urls[k]) contentApi("/shop/preview", { product: id, index: k }).then((j) => j?.url && setUrls((u) => ({ ...u, [k]: j.url })));
    });
  }, [data]);
  if (!data?.length) return null;
  const sum = data.reduce((a, m) => a + (m.duration ?? 0), 0);
  const kinds = new Set(data.map((m) => m.kind));
  return (
    <Card className="space-y-3 p-5">
      <div>
        <p className="font-semibold">{t(kinds.size > 1 ? "containsMixed" : (kinds.has("audio") ? "containsAudio" : "containsVideo") + (data.length > 1 ? "N" : "1"), { n: data.length })}{sum ? " · " + total(sum) : ""}</p>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">{t("afterBuy")}</p>
      </div>
      <ol className="divide-y divide-black/5 dark:divide-white/10">
        {data.map((m, k) => {
          const from = Math.max(0, Number(m.from) || 0);
          const to = m.to ? Number(m.to) : null;
          return (
            <li key={k} className="space-y-2 py-2.5">
              <div className="flex items-center gap-3">
                {m.kind === "audio" ? <Music className="size-4 shrink-0 text-[var(--brand)]" /> : <Film className="size-4 shrink-0 text-[var(--brand)]" />}
                <span className="min-w-0 flex-1 leading-snug">{m.title}</span>
                {m.preview ? (
                  <Button size="sm" variant="secondary" loading={!urls[k] && playing === k} onClick={() => {
                    // Played right inside the tap (every browser allows it then), the player being ready beforehand.
                    Object.entries(els.current).forEach(([i, el]) => Number(i) !== k && el?.pause());
                    if (playing === k) { els.current[k]?.pause(); return setPlaying(null); }
                    setPlaying(k);
                    els.current[k]?.play().catch(() => {});
                  }}>
                    <Play className="size-4" /> {t("extract")}{to ? ` · ${clock(to - from)}` : ""}
                  </Button>
                ) : <Lock className="size-4 shrink-0 opacity-40" aria-label={t("locked")} />}
                <span className="w-14 shrink-0 text-right text-sm tabular-nums opacity-60">{clock(m.duration)}</span>
              </div>
              {urls[k] && <Extract kind={m.kind} url={urls[k]} from={from} to={to} onEnd={() => {}} shown={playing === k} elRef={(el) => { els.current[k] = el; }} />}
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

/**
 * « Fast start » for MP4 / MOV / M4A, in the browser, before sending: when the index (moov) sits after the media
 * (common in downloaded or exported videos), it is moved to the front and its chunk offsets corrected, so the video
 * starts at once and jumps instantly to an extract. Nothing is re-encoded (same picture and sound, about a second).
 * Any doubt (unknown layout, 32-bit offsets that would overflow): the file is sent unchanged.
 */
export async function faststart(file: File): Promise<File> {
  try {
    const head = async (at: number) => new DataView(await file.slice(at, at + 16).arrayBuffer());
    const boxes: { type: string; start: number; size: number }[] = [];
    for (let at = 0; at < file.size && boxes.length < 64; ) {
      const v = await head(at);
      if (v.byteLength < 8) break;
      let size = v.getUint32(0);
      const type = String.fromCharCode(v.getUint8(4), v.getUint8(5), v.getUint8(6), v.getUint8(7));
      if (size === 1) size = Number(v.getBigUint64(8));
      else if (size === 0) size = file.size - at;
      if (size < 8 || !/^[\x20-\x7e]{4}$/.test(type)) return file;
      boxes.push({ type, start: at, size });
      at += size;
    }
    const moov = boxes.find((b) => b.type === "moov");
    const mdat = boxes.find((b) => b.type === "mdat");
    if (!moov || !mdat || moov.start < mdat.start || moov.size > 200 * 1024 * 1024) return file;
    const buf = new Uint8Array(await file.slice(moov.start, moov.start + moov.size).arrayBuffer());
    const view = new DataView(buf.buffer);
    const containers = new Set(["moov", "trak", "mdia", "minf", "stbl", "edts", "mvex", "moof", "traf"]);
    const shift = moov.size;
    const walk = (from: number, to: number): boolean => {
      for (let at = from; at + 8 <= to; ) {
        let size = view.getUint32(at);
        const type = String.fromCharCode(buf[at + 4], buf[at + 5], buf[at + 6], buf[at + 7]);
        let hdr = 8;
        if (size === 1) { size = Number(view.getBigUint64(at + 8)); hdr = 16; }
        if (size < hdr || at + size > to) return false;
        if (containers.has(type)) { if (!walk(at + hdr, at + size)) return false; }
        else if (type === "stco" || type === "co64") {
          const n = view.getUint32(at + hdr + 4);
          for (let i = 0; i < n; i++) {
            if (type === "stco") {
              const o = view.getUint32(at + hdr + 8 + i * 4);
              if (o >= mdat.start && o < moov.start) { if (o + shift > 0xffffffff) return false; view.setUint32(at + hdr + 8 + i * 4, o + shift); }
            } else {
              const o = view.getBigUint64(at + hdr + 8 + i * 8);
              if (o >= BigInt(mdat.start) && o < BigInt(moov.start)) view.setBigUint64(at + hdr + 8 + i * 8, o + BigInt(shift));
            }
          }
        }
        at += size;
      }
      return true;
    };
    if (!walk(8, buf.length)) return file;
    const parts: BlobPart[] = [file.slice(0, mdat.start), buf, file.slice(mdat.start, moov.start), file.slice(moov.start + moov.size)];
    return new File(parts, file.name, { type: file.type, lastModified: file.lastModified });
  } catch {
    return file;
  }
}

type ExtraMedia = { title: string; kind: "video" | "audio"; path: string; duration?: number; preview?: boolean; from?: number; to?: number; text?: string; images?: string[] };
/** A time typed as « 1:30 » (minutes:seconds) or « 90 » (seconds). */
function TimeInput({ value, max, onChange }: { value: number; max?: number; onChange: (v: number) => void }) {
  const [txt, setTxt] = useState(clock(value) || "0:00");
  useEffect(() => setTxt(clock(value) || "0:00"), [value]);
  const commit = () => {
    const p = txt.trim().split(":").map(Number);
    if (p.some((x) => !isFinite(x))) return setTxt(clock(value) || "0:00");
    let v = p.reduce((a, x) => a * 60 + x, 0);
    if (max) v = Math.min(v, Math.floor(max));
    onChange(Math.max(0, Math.round(v)));
  };
  return <input aria-label="Minutes:secondes" inputMode="numeric" className="h-9 w-20 rounded-xl border border-black/10 bg-white px-2 text-center tabular-nums dark:border-white/15 dark:bg-neutral-900" value={txt} onChange={(e) => setTxt(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && commit()} />;
}
type Extras = { body: string; images: string[]; media: ExtraMedia[] };
/** How long a video or sound lasts, read in the browser before sending it. */
const durationOf = (file: File) => new Promise<number | undefined>((done) => {
  const m = document.createElement(file.type.startsWith("audio") ? "audio" : "video");
  const url = URL.createObjectURL(file);
  const end = (v?: number) => { URL.revokeObjectURL(url); done(v && isFinite(v) ? Math.round(v) : undefined); };
  m.preload = "metadata";
  m.onloadedmetadata = () => end(m.duration);
  m.onerror = () => end();
  setTimeout(() => end(), 8000);
  m.src = url;
});
/** Thumbnails of private images, for the manager only (their storage rights). */
function PrivateThumbs({ paths, onRemove }: { paths: string[]; onRemove: (p: string) => void }) {
  const { supabase } = useContent();
  const [urls, setUrls] = useState<Record<string, string>>({});
  useEffect(() => {
    const missing = paths.filter((p) => !urls[p] && p.startsWith("usin-files/"));
    if (!missing.length || !supabase) return;
    supabase.storage.from("usin-files").createSignedUrls(missing.map((p) => p.slice("usin-files/".length)), 3600).then(({ data }) => {
      if (data) setUrls((u) => ({ ...u, ...Object.fromEntries(data.map((d, i) => [missing[i], d.signedUrl ?? ""])) }));
    });
  }, [paths.join("|")]);
  if (!paths.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {paths.map((p) => (
        <span key={p} className="relative size-16 overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-800">
          {urls[p] && <img src={urls[p]} alt="" className="size-full object-cover" />}
          <button type="button" aria-label="Retirer l'image" onClick={() => onRemove(p)} className="absolute right-0.5 top-0.5 grid size-6 place-items-center rounded-full bg-black/60 text-white"><Trash2 className="size-3.5" /></button>
        </span>
      ))}
    </div>
  );
}

/**
 * The manager sets what buyers get after paying: videos or sounds (each with its own text and images, and an optional
 * free extract), plus an introduction for the whole. Every change is kept at once; removed files are really deleted.
 */
export function ProductExtrasButton({ row, autoOpen, onClosed }: { row: { id: string; kind?: string; title?: string }; /** Opens at once (right after a new product is saved), without its own button. */ autoOpen?: boolean; onClosed?: () => void }) {
  const { supabase } = useContent();
  const [open, setOpen] = useState(false);
  const [x, setX] = useState<Extras>({ body: "", images: [], media: [] });
  const [saved, setSaved] = useState<Extras | null>(null);
  const [busy, setBusy] = useState("");
  const [progress, setProgress] = useState(0);
  const [drag, setDrag] = useState(false);
  const [doc, setDoc] = useState<string | null>(null);
  const summary = useData<Summary[]>(supabase && row.kind === "digital" ? "shop:media:" + row.id : null, async () => {
    const res = await supabase!.rpc("usin_product_media", { p_id: row.id });
    return { data: (res.data as Summary[]) ?? [], error: null };
  });
  const has = (summary.data?.length ?? 0) > 0;
  useEffect(() => { if (autoOpen) void start(); }, [autoOpen]);
  if (row.kind !== "digital" || !supabase) return null;
  const token = async () => (await supabase.auth.getSession()).data.session?.access_token ?? "";
  const files = (e: Extras) => [...e.images, ...e.media.flatMap((m) => [m.path, ...(m.images ?? [])])];
  const start = async () => {
    const { data } = await supabase.from("usin_product_extras").select("body, images, media").eq("product_id", row.id).maybeSingle();
    const prod = await supabase.from("usin_products").select("file_path").eq("id", row.id).maybeSingle();
    setDoc((prod.data as { file_path?: string | null } | null)?.file_path ?? null);
    const v = { body: data?.body ?? "", images: data?.images ?? [], media: data?.media ?? [] };
    setX(v); setSaved(v); setOpen(true);
  };
  /** Keeps the content, then deletes the files that are no longer used. */
  const persist = async (v: Extras, quiet = false) => {
    const { error } = await supabase.from("usin_product_extras").upsert({ product_id: row.id, ...v, updated_at: new Date().toISOString() });
    if (error) { toast("Enregistrement impossible, réessayez.", "error"); return false; }
    const gone = saved ? files(saved).filter((p) => !files(v).includes(p)) : [];
    setSaved(v);
    if (gone.some((p) => p.startsWith("r2:"))) fetch(notifyBase + "/media/delete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accessToken: await token(), paths: gone.filter((p) => p.startsWith("r2:")) }) }).catch(() => {});
    const own = gone.filter((p) => p.startsWith("usin-files/")).map((p) => p.slice("usin-files/".length));
    if (own.length) supabase.storage.from("usin-files").remove(own);
    invalidate("shop:media:" + row.id);
    if (!quiet) toast("Contenu enregistré ✓");
    return true;
  };
  const sendImage = async (file: File) => {
    const path = `${row.id}/${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
    const { error } = await supabase.storage.from("usin-files").upload(path, file, { contentType: file.type || "application/octet-stream" });
    if (error) { toast(/size|large|exceed|413/i.test(error.message) ? `« ${file.name} » est trop lourd (${Math.round(file.size / 1048576)} Mo, limite environ 50 Mo).` : `Envoi de « ${file.name} » impossible : ${error.message}`, "error"); return null; }
    return "usin-files/" + path;
  };
  const put = (url: string, blob: Blob, type: string, onBytes: (n: number) => void) => new Promise<boolean>((done) => {
    const r = new XMLHttpRequest();
    r.open("PUT", url);
    if (type) r.setRequestHeader("Content-Type", type);
    r.upload.onprogress = (e) => onBytes(e.loaded);
    r.onload = () => done(r.status >= 200 && r.status < 300);
    r.onerror = () => done(false);
    r.send(blob);
  });
  /** Straight to Usin's video storage; big files in parts that resume after a cut (even after closing the page). */
  const sendMedia = async (file: File): Promise<string | null> => {
    const resumeKey = `usin:upload:${row.id}:${file.name}:${file.size}`;
    type Up = { path: string; uploadId: string; partSize: number; urls: string[] };
    let up: Up | null = null, done: number[] = [];
    try { up = JSON.parse(store.get(resumeKey) || "null"); } catch { up = null; }
    if (up) {
      const j = await contentApi("/media/parts", { accessToken: await token(), path: up.path, uploadId: up.uploadId, parts: up.urls.length });
      if (j) { done = j.done; up.urls = j.urls; } else { store.set(resumeKey, null); up = null; }
    }
    if (!up) {
      const res = await fetch(notifyBase + "/media/upload", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accessToken: await token(), product: row.id, name: file.name, size: file.size }) }).catch(() => null);
      const j = res ? await res.json().catch(() => null) : null;
      if (!res?.ok || !j?.path) { toast(j?.message || "Envoi impossible, réessayez.", "error"); return null; }
      if (j.url) {
        for (let attempt = 0; attempt < 3; attempt++) if (await put(j.url, file, file.type, (b) => setProgress(Math.round((b / file.size) * 100)))) return j.path;
        toast("Envoi interrompu : vérifiez la connexion et réessayez.", "error");
        return null;
      }
      up = j as Up;
      store.set(resumeKey, JSON.stringify(up));
    }
    const u = up!;
    const sent: Record<number, number> = Object.fromEntries(done.map((n) => [n, Math.min(u.partSize, file.size - (n - 1) * u.partSize)]));
    const show = () => setProgress(Math.min(99, Math.round((Object.values(sent).reduce((a, b) => a + b, 0) / file.size) * 100)));
    show();
    const todo = u.urls.map((_, k) => k + 1).filter((n) => !done.includes(n));
    let failed = false;
    const worker = async () => {
      while (todo.length && !failed) {
        const n = todo.shift()!;
        const blob = file.slice((n - 1) * u.partSize, n * u.partSize);
        let ok = false;
        for (let attempt = 0; attempt < 3 && !ok; attempt++) ok = await put(u.urls[n - 1], blob, "", (b) => { sent[n] = b; show(); });
        if (!ok) failed = true;
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    if (failed) { toast("Connexion coupée : relancez le même fichier, l'envoi reprendra où il s'est arrêté.", "error"); return null; }
    const fin = await contentApi("/media/parts", { accessToken: await token(), path: u.path, uploadId: u.uploadId, parts: u.urls.length, complete: true });
    if (!fin?.ok) { toast("Finalisation impossible : relancez le même fichier pour reprendre.", "error"); return null; }
    store.set(resumeKey, null);
    return u.path;
  };
  const addMedia = async (list: FileList | null) => {
    if (!list?.length) return;
    setBusy("media");
    let v = x;
    for (const raw of Array.from(list)) {
      // Index moved to the front first: the video starts at once for buyers and extracts.
      const f = /mp4|quicktime|m4a|x-m4v/i.test(raw.type) || /\.(mp4|m4v|mov|m4a)$/i.test(raw.name) ? await faststart(raw) : raw;
      const duration = await durationOf(f);
      const path = await sendMedia(f);
      setProgress(0);
      if (!path) continue;
      v = { ...v, media: [...v.media, { title: f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim(), kind: f.type.startsWith("audio") ? "audio" : "video", path, duration }] };
      setX(v);
      await persist(v, true);
    }
    setBusy("");
  };
  const addImages = async (list: FileList | null, to: number | null) => {
    if (!list?.length) return;
    setBusy(to === null ? "images" : "img" + to);
    const paths: string[] = [];
    for (const f of Array.from(list)) { const p = await sendImage(f); if (p) paths.push(p); }
    setX((v) => to === null ? { ...v, images: [...v.images, ...paths] } : { ...v, media: v.media.map((m, k) => k === to ? { ...m, images: [...(m.images ?? []), ...paths] } : m) });
    setBusy("");
  };
  /** The one way in: any file, put in the right place by its kind (video or sound, image, document to download). */
  const addAny = async (list: FileList | null) => {
    if (!list?.length) return;
    const all = Array.from(list);
    const media = all.filter((f) => /^(video|audio)\//.test(f.type));
    const images = all.filter((f) => f.type.startsWith("image/"));
    const docs = all.filter((f) => !media.includes(f) && !images.includes(f));
    if (media.length) { const dt = new DataTransfer(); media.forEach((f) => dt.items.add(f)); await addMedia(dt.files); }
    if (images.length) { const dt = new DataTransfer(); images.forEach((f) => dt.items.add(f)); await addImages(dt.files, null); }
    for (const f of docs.slice(0, 1)) {
      setBusy("doc");
      const path = await sendImage(f);
      if (path) {
        const up = await supabase.from("usin_products").update({ file_path: path }).eq("id", row.id);
        if (up.error) toast("Fichier envoyé, mais pas relié au produit : " + up.error.message, "error");
        else { if (doc && doc !== path && doc.startsWith("usin-files/")) supabase.storage.from("usin-files").remove([doc.slice("usin-files/".length)]); setDoc(path); toast("Fichier à télécharger enregistré ✓"); }
      }
      setBusy("");
    }
    if (docs.length > 1) toast("Un seul fichier à télécharger par produit : le premier a été gardé.", "error");
  };
  const removeDoc = async () => {
    if (!doc || !(await confirmAction("Retirer le fichier à télécharger ?"))) return;
    await supabase.from("usin_products").update({ file_path: null }).eq("id", row.id);
    if (doc.startsWith("usin-files/")) supabase.storage.from("usin-files").remove([doc.slice("usin-files/".length)]);
    setDoc(null);
  };
  const edit = (k: number, patch: Partial<ExtraMedia>) => setX((v) => ({ ...v, media: v.media.map((m, j) => j === k ? { ...m, ...patch } : m) }));
  const move = (k: number, d: number) => setX((v) => { const a = [...v.media]; [a[k], a[k + d]] = [a[k + d], a[k]]; return { ...v, media: a }; });
  const pick = "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-dashed border-black/20 px-4 text-sm font-medium transition hover:border-[var(--brand)] hover:text-[var(--brand)] dark:border-white/20";
  const dirty = JSON.stringify(x) !== JSON.stringify(saved);
  const sum = x.media.reduce((a, m) => a + (m.duration ?? 0), 0);
  return (
    <>
      {!autoOpen && <Button size="sm" variant={has ? "secondary" : undefined} onClick={start}>{has ? <><Pencil className="size-4" /> Modifier le contenu</> : <><Plus className="size-4" /> Ajouter le contenu</>}</Button>}
      <Dialog open={open} onClose={async () => { if (!dirty || (await confirmAction("Enregistrer les changements avant de fermer ?"))) { if (dirty) await persist(x); } setOpen(false); onClosed?.(); }} title={`Contenu de l'achat · ${row.title ?? ""}`} wide
        footer={<Button loading={busy === "save"} disabled={!!busy && busy !== "save"} onClick={async () => { setBusy("save"); if (await persist(x)) { setOpen(false); onClosed?.(); } setBusy(""); }}>Enregistrer</Button>}>
        <div className="space-y-6">
          <label className={cn(pick, "min-h-36 w-full flex-col justify-center gap-1 text-center text-base", drag && "border-[var(--brand)] bg-[var(--brand)]/5 text-[var(--brand)]")}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); if (!busy) void addAny(e.dataTransfer.files); }}>
            <input type="file" multiple className="sr-only" disabled={!!busy} onChange={(e) => { const f = e.target.files; void addAny(f).then(() => { e.target.value = ""; }); }} />
            <span className="flex items-center gap-2 font-semibold"><Plus className="size-5" /> {busy === "media" ? `Envoi… ${progress} %` : busy ? "Envoi…" : "Glissez vos fichiers ici, ou cliquez"}</span>
            {!busy && <span className="text-sm font-normal text-neutral-500">Vidéos, sons, PDF ou images : chacun est rangé au bon endroit</span>}
            {busy === "media" && <span className="mt-2 block h-2 w-full max-w-sm overflow-hidden rounded-full bg-black/5 dark:bg-white/10"><span className="block h-full rounded-full bg-[var(--brand)] transition-all" style={{ width: progress + "%" }} /></span>}
          </label>
          <p className="rounded-2xl bg-[var(--brand)]/5 p-3 text-sm text-neutral-700 dark:text-neutral-300">
            <Lock className="mr-1 inline size-4 text-[var(--brand)]" /> Visible uniquement par les acheteurs, dans « Ma bibliothèque ». Les fichiers restent privés : aucun lien public, et les liens d'écoute expirent.
          </p>
          <section className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-semibold">Vidéos et sons</h3>
              {x.media.length > 0 && <span className="text-sm text-neutral-500">{x.media.length} piste{x.media.length > 1 ? "s" : ""}{sum ? " · " + total(sum) : ""}</span>}
            </div>
            {x.media.map((m, k) => (
              <Card key={m.path} className="space-y-3 p-3 sm:p-4">
                <div className="flex items-center gap-2">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--brand)]/10 text-[var(--brand)]">{m.kind === "audio" ? <Music className="size-4" /> : <Film className="size-4" />}</span>
                  <Input aria-label="Titre" value={m.title} maxLength={200} onChange={(e) => edit(k, { title: e.target.value })} />
                  <span className="hidden w-14 shrink-0 text-right text-sm tabular-nums text-neutral-500 sm:block">{clock(m.duration)}</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-[var(--brand)]" checked={!!m.preview} onChange={(e) => edit(k, e.target.checked ? { preview: true, from: m.from ?? 0, to: m.to ?? Math.min(60, m.duration ?? 60) } : { preview: false })} /> Extrait gratuit, avant l'achat</label>
                  <span className="flex gap-1">
                    <Button size="sm" variant="ghost" aria-label="Monter" disabled={!k} onClick={() => move(k, -1)}>↑</Button>
                    <Button size="sm" variant="ghost" aria-label="Descendre" disabled={k === x.media.length - 1} onClick={() => move(k, 1)}>↓</Button>
                    <Button size="sm" variant="ghost" aria-label="Retirer" onClick={async () => { if (await confirmAction(`Retirer « ${m.title} » ? Le fichier sera supprimé.`)) setX((v) => ({ ...v, media: v.media.filter((_, j) => j !== k) })); }}><Trash2 className="size-4" /></Button>
                  </span>
                </div>
                {m.preview && (
                  <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-[var(--brand)]/5 p-3 text-sm">
                    <span>Extrait de</span>
                    <TimeInput value={m.from ?? 0} max={m.duration} onChange={(v) => edit(k, { from: v })} />
                    <span>à</span>
                    <TimeInput value={m.to ?? Math.min(60, m.duration ?? 60)} max={m.duration} onChange={(v) => edit(k, { to: v })} />
                    <span className="text-neutral-500">({clock(Math.max(0, (m.to ?? 60) - (m.from ?? 0))) || "0:00"})</span>
                  </div>
                )}
                <details className="group" open={!!(m.text || m.images?.length)}>
                  <summary className="flex min-h-9 cursor-pointer list-none items-center gap-2 text-sm font-medium text-[var(--brand)]"><Plus className="size-4 transition group-open:rotate-45" /> Texte et images de cette piste</summary>
                  <div className="mt-2 space-y-3">
                    <RichTextarea label="Texte de la piste" rows={4} placeholder="Ce que la personne lit pendant ou après l'écoute : intention, exercice, paroles…" value={m.text ?? ""} maxLength={20000} onChange={(v) => edit(k, { text: v })} />
                    <PrivateThumbs paths={m.images ?? []} onRemove={(p) => edit(k, { images: (m.images ?? []).filter((y) => y !== p) })} />
                    <label className={pick}><input type="file" multiple accept="image/*" className="sr-only" disabled={!!busy} onChange={(e) => addImages(e.target.files, k)} /><ImagePlus className="size-4" /> {busy === "img" + k ? "Envoi…" : "Ajouter des images"}</label>
                  </div>
                </details>
              </Card>
            ))}

            <p className="text-xs text-neutral-500">Jusqu'à 5 Go par fichier. Si la connexion coupe, relancez le même fichier : l'envoi reprend où il s'était arrêté.</p>
          </section>
          {doc && (
            <section className="flex items-center gap-3 rounded-2xl border border-black/10 p-3 dark:border-white/10">
              <Download className="size-5 shrink-0 text-[var(--brand)]" />
              <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">Fichier à télécharger</span><span className="block truncate text-sm text-neutral-500">{doc.split("/").pop()?.replace(/^\d+-/, "")}</span></span>
              <Button size="sm" variant="ghost" aria-label="Retirer le fichier" onClick={removeDoc}><Trash2 className="size-4" /></Button>
            </section>
          )}
          <section className="space-y-3">
            <h3 className="font-semibold">Texte d'accueil pour les acheteurs</h3>
            <p className="-mt-2 text-sm text-neutral-500">Visible après l'achat, en haut du lecteur. Pour la page de vente, utilisez le Résumé et la Description du produit.</p>
            <RichTextarea label="Introduction" rows={4} placeholder="Comment profiter de ces méditations, dans quel ordre, à quel moment de la journée…" value={x.body} maxLength={20000} onChange={(v) => setX({ ...x, body: v })} />
            <PrivateThumbs paths={x.images} onRemove={(p) => setX({ ...x, images: x.images.filter((y) => y !== p) })} />
            <label className={pick}><input type="file" multiple accept="image/*" className="sr-only" disabled={!!busy} onChange={(e) => addImages(e.target.files, null)} /><ImagePlus className="size-4" /> {busy === "images" ? "Envoi…" : "Ajouter des images"}</label>
          </section>
        </div>
      </Dialog>
    </>
  );
}

/**
 * The file of a product « à télécharger » (PDF, e-book, archive) to the app's private storage, with the progress shown.
 * Videos and sounds are refused here with a clear pointer: they go in « Contenu réservé » (made for them, no size limit).
 */
export function ProductFileButton({ row, reload }: { row: { id: string; file_path?: string | null; kind?: string }; reload: () => void }) {
  const { supabase } = useContent();
  const [pct, setPct] = useState<number | null>(null);
  if (row.kind !== "digital" || !supabase) return null;
  const send = async (file: File) => {
    if (/^(video|audio)\//.test(file.type)) return toast("Ceci est une vidéo ou un son : ajoutez-le avec « Contenu réservé » (Vidéos et sons). Ce bouton sert aux fichiers à télécharger (PDF, e-book…).", "error");
    const path = `${row.id}/${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
    setPct(0);
    const { data, error } = await supabase.storage.from("usin-files").createSignedUploadUrl(path);
    let status = 0;
    if (!error && data?.signedUrl) {
      status = await new Promise<number>((done) => {
        const x = new XMLHttpRequest();
        x.open("PUT", data.signedUrl);
        x.setRequestHeader("Content-Type", file.type || "application/octet-stream");
        x.upload.onprogress = (e) => e.lengthComputable && setPct(Math.round((e.loaded / e.total) * 100));
        x.onload = () => done(x.status);
        x.onerror = () => done(-1);
        x.send(file);
      });
    }
    setPct(null);
    if (status === 413 || (status >= 400 && file.size > 50 * 1024 * 1024)) return toast(`Fichier trop lourd (${Math.round(file.size / 1048576)} Mo) : la limite des fichiers à télécharger est d'environ 50 Mo. Compressez-le, ou pour une vidéo ou un son, utilisez « Contenu réservé ».`, "error");
    if (error || status < 200 || status >= 300) return toast(status === -1 ? "Envoi interrompu : vérifiez la connexion et réessayez." : `Envoi impossible${error ? " : " + error.message : ` (code ${status})`}. Réessayez.`, "error");
    const up = await supabase.from("usin_products").update({ file_path: "usin-files/" + path }).eq("id", row.id);
    if (up.error) return toast("Fichier envoyé, mais pas relié au produit : " + up.error.message, "error");
    toast("Fichier enregistré ✓");
    reload();
  };
  return (
    <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-black/10 px-3 text-sm dark:border-white/15">
      <input type="file" className="sr-only" accept=".pdf,.epub,.mobi,.zip,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.jpg,.jpeg,.png" disabled={pct !== null} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void send(f); }} />
      <Download className="size-4 rotate-180" /> {pct !== null ? `Envoi… ${pct} %` : row.file_path ? "Remplacer le fichier à télécharger" : "Fichier à télécharger (PDF, e-book…)"}
    </label>
  );
}

function OrderSummary({ o }: { o: Order }) {
  const t = useT();
  const { lang } = useContent();
  return (
    <div className="space-y-3">
      <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
        {o.items.map((i, k) => (
          <li key={k} className="flex flex-wrap items-center justify-between gap-2 py-2">
            <span className="min-w-0">
              {i.qty} × {i.title}
            </span>
            <span className="flex items-center gap-2">
              {i.has_content && <MemberContent order={o.id} product={i.product_id} title={i.title} cover={i.image_url} />}
              {i.has_file ? <DownloadButton order={o.id} product={i.product_id} /> : i.file_url && (
                <ButtonLink to={i.file_url} size="sm" variant="secondary" target="_blank" rel="noopener">
                  <Download className="size-4" /> {t("download")}
                </ButtonLink>
              )}
              <span className="tabular-nums">{money(i.price_cents * i.qty, lang)}</span>
            </span>
          </li>
        ))}
      </ul>
      <dl className="space-y-1 text-sm">
        {o.shipping_cents > 0 && (
          <div className="flex justify-between">
            <dt>{t("shipping")}</dt>
            <dd>{money(o.shipping_cents, lang)}</dd>
          </div>
        )}
        {o.gift_cents > 0 && (
          <div className="flex justify-between text-green-700 dark:text-green-400">
            <dt>{t("gift")}</dt>
            <dd>− {money(o.gift_cents, lang)}</dd>
          </div>
        )}
        <div className="flex justify-between font-semibold">
          <dt>{t("total")}</dt>
          <dd>{money(o.total_cents, lang)}</dd>
        </div>
      </dl>
      {o.delivery !== "none" && (
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {o.delivery === "pickup" ? t("pickup") : `${t("ship")} : ${o.address ?? ""}`}
        </p>
      )}
    </div>
  );
}

/** After paying (and from the confirmation link): status, items, downloads, pay what is left. <Route path="/commande/:id" element={<OrderPage />} /> */
export function OrderPage() {
  const t = useT();
  const { id = "" } = useParams();
  const { supabase, lang, session } = useContent();
  const [o, setO] = useState<Order | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  useSeo({ title: t("cart"), noindex: true });
  useEffect(() => {
    if (!supabase || !/^[0-9a-f-]{36}$/i.test(id)) return setO(null);
    let live = true;
    (async () => {
      await confirmPayment().catch(() => null);
      for (let i = 0; i < 6 && live; i++) {
        const { data } = await supabase.rpc("usin_shop_order", { p_id: id });
        const c = (data as Order | null) ?? null;
        if (live) setO(c);
        if (!c || c.status !== "pending" || !new URLSearchParams(location.search).has("session_id")) return;
        await new Promise((r) => setTimeout(r, 1500));
      }
    })();
    return () => {
      live = false;
    };
  }, [id, supabase]);
  if (o === undefined) return <Skeleton className="mx-auto h-72 max-w-2xl" />;
  if (o === null) return <EmptyState title={t("notFound")} />;
  const payRest = async () => {
    setBusy(true);
    try {
      await startCheckout({ amount: (o.due_cents ?? 0) / 100, description: o.items.map((x) => `${x.qty} × ${x.title}`).join(", ").slice(0, 200), reference: "shop:" + o.id, email: o.email, accessToken: session?.access_token, successPath: "/commande/" + o.id });
    } catch (e) {
      setBusy(false);
      toast((e as Error).message || t("error"), "error");
    }
  };
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {o.status === "cancelled" ? (
        <h1 className="text-2xl font-bold">{t("cancelled")}</h1>
      ) : o.status === "pending" ? (
        <Card className="space-y-3 p-5 text-center">
          <p>{t("unpaid")}</p>
          {(o.due_cents ?? 0) > 0 && (
            <Button loading={busy} onClick={payRest}>
              {t("payRest", { x: money(o.due_cents ?? 0, lang) })}
            </Button>
          )}
        </Card>
      ) : (
        <div className="space-y-1 text-center">
          <Check className="mx-auto size-10 rounded-full bg-green-600 p-2 text-white" />
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">{t("thanks")}</h1>
          <p className="text-neutral-600 dark:text-neutral-400">{t("thanksText")}</p>
        </div>
      )}
      <Card className="space-y-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">{t("orderN", { n: o.number })}</h2>
          <Badge tone={o.status === "cancelled" ? "danger" : o.status === "pending" ? "warning" : "success"}>{t(customerStatus(o))}</Badge>
        </div>
        <OrderSummary o={o} />
      </Card>
      {o.status !== "pending" && o.status !== "cancelled" && <AccountInvite onlyKnown />}
    </div>
  );
}

/** What the customer reads: a downloaded order is simply « Payée » ; one to collect is « Prête à être retirée ». */
const customerStatus = (o: Pick<Order, "status" | "delivery">) =>
  o.status === "pending" || o.status === "cancelled" ? "s_" + o.status : o.delivery === "none" ? "s_paid" : o.status === "shipped" && o.delivery === "pickup" ? "s_ready" : "s_" + o.status;

/** The customer's orders (account page). */
export function MyOrders({ orderPath = "/commande" }: { orderPath?: string }) {
  const t = useT();
  const { supabase, lang, user } = useContent();
  const { data, loading } = useData<Order[]>(user ? "shop:my-orders:" + user.id : null, async () => {
    const res = await supabase!.from("usin_orders").select("id, number, status, delivery, total_cents, created_at, items").neq("status", "pending").order("created_at", { ascending: false }).limit(100);
    return { data: res.data ?? [], error: res.error };
  });
  if (loading) return <Skeleton className="h-40" />;
  if (!data?.length) return <EmptyState title={t("noOrders")} icon={<ShoppingBag className="size-8" />} />;
  return (
    <div className="space-y-3">
      {data.map((o) => (
        <Link key={o.id} to={`${orderPath}/${o.id}`} className="block">
          <Card className="flex flex-wrap items-center justify-between gap-3 p-4 transition hover:shadow-md">
            <span className="min-w-0">
              <span className="block font-semibold">{t("orderN", { n: o.number })}</span>
              <span className="block truncate text-sm text-neutral-600 dark:text-neutral-400">
                {new Date(o.created_at).toLocaleDateString(lang)} · {o.items.map((i) => i.title).join(", ")}
              </span>
            </span>
            <span className="flex items-center gap-3">
              <Badge tone={o.status === "cancelled" ? "danger" : "success"}>{t(customerStatus(o))}</Badge>
              <span className="font-semibold tabular-nums">{money(o.total_cents, lang)}</span>
            </span>
          </Card>
        </Link>
      ))}
    </div>
  );
}

// ------------------------------------------------------------------ management

/** Three steps for something to hand over; an order only made of files or videos is already delivered: nothing to follow. */
const orderState = (o: Pick<Order, "status" | "delivery">): [string, "brand" | "success" | "warning" | "danger"] =>
  o.status === "cancelled" ? ["Annulée", "danger"]
    : o.delivery === "none" ? ["Payée · déjà livrée", "success"]
    : o.status === "shipped" ? [o.delivery === "shipping" ? "Envoyée" : "Prête", "brand"]
    : o.status === "done" ? ["Remise au client", "success"]
    : ["À préparer", "warning"];

/** Products: photo, price, old price, stock, physical or to download, category, order. */
export function ShopProducts() {
  return (
    <CrudTable
      table="usin_products"
      title="Produits"
      hint="Stock vide = illimité. « À télécharger » : le lien du fichier n'est donné qu'une fois la commande payée."
      orderBy="sort_order"
      ascending
      defaults={{ is_published: true, kind: "physical" }}
      columns={[
        { key: "image_url", label: "Photo", type: "image", list: true },
        { key: "title", label: "Nom", required: true, list: true },
        { key: "price_cents", label: "Prix", type: "money", required: true, list: true },
        { key: "stock", label: "Stock", type: "number", list: true, hint: "Vide = illimité" },
        { key: "is_published", label: "En vente", type: "boolean", list: true },
        { key: "slug", label: "Adresse de la page", type: "slug" },
        { key: "summary", label: "Résumé", type: "textarea" },
        { key: "body", label: "Description", type: "textarea", rich: true },
        { key: "category", label: "Catégorie", hint: "Ex. Bougies, Livres… (filtres de la boutique)" },
        { key: "compare_cents", label: "Ancien prix (barré)", type: "money" },
        { key: "kind", label: "Type", type: "select", options: [{ value: "physical", label: "Objet (envoi ou retrait)" }, { value: "digital", label: "Numérique (fichier, vidéo ou son)" }] },
        { key: "file_url", label: "Lien public du fichier (facultatif)", type: "url", hint: "Mieux : « Envoyer le fichier » sur la ligne du produit, il reste privé et n'est donné qu'aux acheteurs." },
        { key: "sort_order", label: "Ordre", type: "number" },
      ]}
      actions={(r) => <ProductExtrasButton row={r as never} />}
    />
  );
}

/** Where the order is: shown on its line, changed in one tap. « Prête / envoyée » asks whether the customer is told. */
function OrderStep({ row, reload }: { row: Order; reload: () => void }) {
  const { supabase } = useContent();
  const [asking, setAsking] = useState(false);
  const [tell, setTell] = useState(true);
  const [busy, setBusy] = useState(false);
  const ship = row.delivery === "shipping";
  const value = row.status === "preparing" ? "paid" : row.status;
  const go = async (status: string, mail = false) => {
    setBusy(true);
    const { error } = await supabase!.from("usin_orders").update({ status }).eq("id", row.id);
    let told = false;
    if (!error && mail) told = await token(supabase).then((accessToken) => post<{ sent: boolean }>("/shop/ready", { accessToken, order: row.id })).then((r) => r.sent, () => false);
    setBusy(false);
    setAsking(false);
    if (error) return toast(error.message, "error");
    toast(!mail ? "Enregistré" : told ? "Enregistré, email envoyé à " + row.email : "Enregistré, mais l'email n'est pas parti.", mail && !told ? "error" : "success");
    invalidate("shop:");
    reload();
    window.dispatchEvent(new Event("usin:orders"));
  };
  return (
    <>
      <Select aria-label={`Étape de la commande n° ${row.number}`} value={value} disabled={busy} className="w-auto min-w-40" onChange={(e) => (e.target.value === "shipped" ? (setTell(true), setAsking(true)) : void go(e.target.value))}>
        <option value="paid">À préparer</option>
        <option value="shipped">{ship ? "Envoyée" : "Prête"}</option>
        <option value="done">Remise au client</option>
      </Select>
      {asking && (
        <Dialog open onClose={() => setAsking(false)} title={ship ? `La commande n° ${row.number} est envoyée` : `La commande n° ${row.number} est prête`} footer={<><Button variant="ghost" onClick={() => setAsking(false)}>Annuler</Button><Button loading={busy} onClick={() => void go("shipped", tell)}>Valider</Button></>}>
          <Switch checked={tell} onChange={setTell} label={`Prévenir ${row.name} par email`} />
          <p className="text-sm text-neutral-600 dark:text-neutral-400">{ship ? "« Votre commande est en route. »" : "« Votre commande est prête, vous pouvez venir la chercher », avec vos informations de retrait."}</p>
        </Dialog>
      )}
    </>
  );
}

/** Orders: what was bought, its step when there is something to hand over, contact; cancel (gift card and stock given back). */
export function ShopOrders() {
  const { supabase, lang } = useContent();
  return (
    <CrudTable
      table="usin_orders"
      title="Commandes"
      hint="Vidéos, sons et fichiers : le client les a dès qu'il a payé, vous n'avez rien à faire. Pour un objet, avancez la commande : à préparer, prête ou envoyée, remise au client."
      noCreate
      noDelete
      orderBy="created_at"
      filter={(q) => q.neq("status", "pending")}
      label={(r) => {
        const [text, tone] = orderState(r as Order);
        return (
          <span className="block min-w-0 space-y-1">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-medium">n° {r.number} · {r.name} · {money(r.total_cents, lang)}</span>
              {/* A step that can change is read in its own list, on the same line. */}
              {(r.delivery === "none" || r.status === "cancelled") && <Badge tone={tone}>{text}</Badge>}
            </span>
            <span className="block text-sm text-neutral-600 dark:text-neutral-400">
              {(r.items as OrderItem[]).map((i) => `${i.qty} × ${i.title}`).join(", ")}{r.delivery === "shipping" ? " · à envoyer" : r.delivery === "pickup" ? " · retrait sur place" : ""}
            </span>
          </span>
        );
      }}
      columns={[
        { key: "created_at", label: "Date", type: "datetime", list: true, readOnly: true },
        { key: "status", label: "Statut", readOnly: true },
        { key: "name", label: "Client" },
        { key: "email", label: "Email", type: "email" },
        { key: "phone", label: "Téléphone" },
        { key: "address", label: "Adresse de livraison", type: "textarea", showIf: (r) => r.delivery === "shipping" },
        { key: "note", label: "Mot du client", type: "textarea", readOnly: true },
        { key: "staff_note", label: "Note interne", type: "textarea" },
      ]}
      actions={(r, reload) =>
        r.status === "cancelled" ? null : (
          <>
            {r.delivery !== "none" && <OrderStep row={r as Order} reload={reload} />}
            <Button
              variant="ghost"
              size="sm"
              onClick={async () => {
                if (!(await confirmAction(`Annuler la commande n° ${r.number} ? Le stock et la carte cadeau éventuelle sont rendus${r.delivery === "none" ? ", et le client n'a plus accès à ses fichiers" : ""}. Le remboursement par carte bancaire se fait depuis votre compte de paiement.`))) return;
                const { error } = await supabase!.rpc("usin_shop_cancel", { p_id: r.id });
                if (error) return toast(error.message, "error");
                toast("Commande annulée");
                invalidate("shop:");
                reload();
                window.dispatchEvent(new Event("usin:orders"));
              }}
            >
              Annuler
            </Button>
          </>
        )
      }
    />
  );
}

/** Delivery choices, shipping price, free delivery threshold, pickup information. */
export function ShopSettings() {
  const { get, save } = useContent();
  const [v, setV] = useState({
    delivery: String(get("shop.delivery") || "pickup"),
    ship: String((Number(get("shop.shipping_cents")) || 0) / 100),
    free: String((Number(get("shop.free_from_cents")) || 0) / 100),
    pickup: String(get("shop.pickup_text") || ""),
  });
  const [busy, setBusy] = useState(false);
  const cents = (s: string) => Math.max(0, Math.round(Number(s.replace(",", ".")) * 100) || 0);
  const submit = async () => {
    setBusy(true);
    try {
      await save("shop.delivery", v.delivery);
      await save("shop.shipping_cents", cents(v.ship));
      await save("shop.free_from_cents", cents(v.free));
      await save("shop.pickup_text", v.pickup.trim());
      toast("Enregistré ✓");
    } catch (e) {
      toast((e as Error).message, "error");
    }
    setBusy(false);
  };
  return (
    <Card className="space-y-5 p-5 sm:p-6">
      <SectionTitle title="Réglages de la boutique" hint="Les produits à télécharger n'ont jamais de frais de livraison." />
      <FormGrid>
        <Field label="Réception des objets">
          <Select value={v.delivery} onChange={(e) => setV({ ...v, delivery: e.target.value })}>
            <option value="pickup">Retrait sur place uniquement</option>
            <option value="shipping">Livraison uniquement</option>
            <option value="both">Retrait ou livraison, au choix du client</option>
          </Select>
        </Field>
        {v.delivery !== "pickup" && (
          <Field label="Frais de livraison (€)">
            <Input inputMode="decimal" value={v.ship} onChange={(e) => setV({ ...v, ship: e.target.value })} />
          </Field>
        )}
        {v.delivery !== "pickup" && (
          <Field label="Livraison offerte dès (€)" hint="0 = jamais">
            <Input inputMode="decimal" value={v.free} onChange={(e) => setV({ ...v, free: e.target.value })} />
          </Field>
        )}
      </FormGrid>
      {v.delivery !== "shipping" && (
        <Field label="Infos de retrait" hint="Adresse, jours et heures : montrées au client qui choisit le retrait.">
          <Textarea rows={3} value={v.pickup} onChange={(e) => setV({ ...v, pickup: e.target.value })} />
        </Field>
      )}
      <Button loading={busy} onClick={submit}>
        Enregistrer
      </Button>
    </Card>
  );
}

/** The management sections, ready for <AdminConsole sections={[…, ...shopSections()]} />. */
export function shopSections(group = "Boutique"): AdminSection[] {
  return [
    { id: "commandes", label: "Commandes", icon: <ShoppingBag className="size-4" />, element: <ShopOrders />, group },
    { id: "produits", label: "Produits", icon: <Package className="size-4" />, element: <ShopProducts />, group },
    { id: "reglages-boutique", label: "Réglages", icon: <Settings2 className="size-4" />, element: <ShopSettings />, group },
  ];
}

export const shopMoney = money;
