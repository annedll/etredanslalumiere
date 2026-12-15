// Injected by Usin (shop block: products, cart, one payment for several items, orders, management). Do not edit.
// Its tables (usin_products, usin_orders) are installed by Usin. Prices always come from the database.
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Cast, Check, Download, Film, ImagePlus, Lock, Minus, Music, Package, Plus, Settings2, ShoppingBag, Store, Trash2, Truck } from "lucide-react";
import { useContent, useData, invalidate } from "./content";
import { CrudTable, SectionTitle, type AdminSection } from "./admin";
import { Badge, Button, ButtonLink, Card, EmptyState, Field, FormGrid, Input, Select, Skeleton, Textarea, cn, confirmAction, toast, Dialog } from "./ui";
import { startCheckout, confirmPayment } from "./payments";
import { notify } from "./notify";
import { useSeo } from "./seo";
import { env } from "./env";
import { GiftCodeField } from "./gift";

const T: Record<string, Record<string, string>> = {
  fr: {
    add: "Ajouter au panier", added: "Ajouté au panier", cart: "Panier", seeCart: "Voir le panier", empty: "Votre panier est vide", continue: "Continuer mes achats",
    remove: "Retirer", qty: "Quantité", subtotal: "Sous-total", shipping: "Livraison", free: "Offerte", total: "Total", gift: "Carte cadeau", due: "À payer",
    delivery: "Réception", pickup: "Retrait sur place", ship: "Livraison à domicile", digital: "À télécharger", address: "Adresse de livraison",
    contact: "Vos coordonnées", name: "Nom et prénom", email: "Email", phone: "Téléphone (facultatif)", note: "Un mot pour nous (facultatif)",
    pay: "Payer", order: "Commander", required: "Champ obligatoire", badEmail: "Email invalide", error: "Une erreur est survenue, réessayez.",
    outOfStock: "Plus assez de stock pour : {x}", unavailable: "Un article n'est plus disponible : il a été retiré du panier.", soldOut: "Épuisé", left: "Plus que {n}",
    thanks: "Merci pour votre commande !", thanksText: "Un email de confirmation vous a été envoyé.", waiting: "Paiement en cours de confirmation…",
    unpaid: "Cette commande n'est pas encore payée.", payRest: "Payer {x}", notFound: "Commande introuvable", orderN: "Commande n° {n}",
    download: "Télécharger", open: "Accéder au contenu", close: "Fermer", cast: "Diffuser sur un écran", expired: "Lien expiré, rechargement…", freeFrom: "Livraison offerte dès {x}", cancelled: "Commande annulée", myOrders: "Mes commandes", noOrders: "Aucune commande pour l'instant.",
    s_pending: "En attente de paiement", s_paid: "Payée", s_preparing: "En préparation", s_shipped: "Envoyée", s_done: "Terminée", s_cancelled: "Annulée",
    waiver: "J'accepte que le téléchargement soit disponible tout de suite et je renonce ainsi à mon droit de rétractation pour ce contenu numérique.", waiverNeeded: "Cochez la case pour pouvoir télécharger tout de suite.",
    all: "Tout", noProducts: "Aucun produit pour l'instant.", back: "Retour à la boutique",
  },
  en: {
    add: "Add to cart", added: "Added to cart", cart: "Cart", seeCart: "View cart", empty: "Your cart is empty", continue: "Continue shopping",
    remove: "Remove", qty: "Quantity", subtotal: "Subtotal", shipping: "Delivery", free: "Free", total: "Total", gift: "Gift card", due: "To pay",
    delivery: "Delivery", pickup: "Pick up on site", ship: "Home delivery", digital: "To download", address: "Delivery address",
    contact: "Your details", name: "Full name", email: "Email", phone: "Phone (optional)", note: "A note for us (optional)",
    pay: "Pay", order: "Order", required: "Required", badEmail: "Invalid email", error: "Something went wrong, try again.",
    outOfStock: "Not enough stock for: {x}", unavailable: "An item is no longer available: it was removed from the cart.", soldOut: "Sold out", left: "Only {n} left",
    thanks: "Thank you for your order!", thanksText: "A confirmation email has been sent to you.", waiting: "Confirming the payment…",
    unpaid: "This order is not paid yet.", payRest: "Pay {x}", notFound: "Order not found", orderN: "Order #{n}",
    download: "Download", open: "Open the content", close: "Close", cast: "Play on a screen", expired: "Link expired, reloading…", freeFrom: "Free delivery from {x}", cancelled: "Order cancelled", myOrders: "My orders", noOrders: "No orders yet.",
    s_pending: "Awaiting payment", s_paid: "Paid", s_preparing: "Being prepared", s_shipped: "Shipped", s_done: "Completed", s_cancelled: "Cancelled",
    waiver: "I agree that the download is available right away and I therefore give up my right of withdrawal for this digital content.", waiverNeeded: "Tick the box to download right away.",
    all: "All", noProducts: "No products yet.", back: "Back to the shop",
  },
  nl: {
    add: "In winkelmand", added: "Toegevoegd aan winkelmand", cart: "Winkelmand", seeCart: "Winkelmand bekijken", empty: "Uw winkelmand is leeg", continue: "Verder winkelen",
    remove: "Verwijderen", qty: "Aantal", subtotal: "Subtotaal", shipping: "Levering", free: "Gratis", total: "Totaal", gift: "Cadeaubon", due: "Te betalen",
    delivery: "Ontvangst", pickup: "Ophalen ter plaatse", ship: "Levering aan huis", digital: "Te downloaden", address: "Leveringsadres",
    contact: "Uw gegevens", name: "Naam en voornaam", email: "E-mail", phone: "Telefoon (optioneel)", note: "Een woordje voor ons (optioneel)",
    pay: "Betalen", order: "Bestellen", required: "Verplicht veld", badEmail: "Ongeldig e-mailadres", error: "Er ging iets mis, probeer opnieuw.",
    outOfStock: "Niet genoeg voorraad voor: {x}", unavailable: "Een artikel is niet meer beschikbaar: het werd uit de winkelmand gehaald.", soldOut: "Uitverkocht", left: "Nog {n} over",
    thanks: "Bedankt voor uw bestelling!", thanksText: "U ontving een bevestiging per e-mail.", waiting: "Betaling wordt bevestigd…",
    unpaid: "Deze bestelling is nog niet betaald.", payRest: "{x} betalen", notFound: "Bestelling niet gevonden", orderN: "Bestelling nr. {n}",
    download: "Downloaden", open: "Inhoud openen", close: "Sluiten", cast: "Afspelen op een scherm", expired: "Link verlopen, herladen…", freeFrom: "Gratis levering vanaf {x}", cancelled: "Bestelling geannuleerd", myOrders: "Mijn bestellingen", noOrders: "Nog geen bestellingen.",
    s_pending: "Wacht op betaling", s_paid: "Betaald", s_preparing: "In voorbereiding", s_shipped: "Verzonden", s_done: "Afgerond", s_cancelled: "Geannuleerd",
    waiver: "Ik ga ermee akkoord dat de download meteen beschikbaar is en zie daarmee af van mijn herroepingsrecht voor deze digitale inhoud.", waiverNeeded: "Vink het vakje aan om meteen te downloaden.",
    all: "Alles", noProducts: "Nog geen producten.", back: "Terug naar de winkel",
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
  const t = useT();
  const { slug: param = "" } = useParams();
  const slug = given ?? param;
  const { data, loading } = useProducts();
  const p = (data ?? []).find((x) => x.slug === slug);
  const [qty, setQty] = useState(1);
  useSeo({
    title: p?.title,
    description: (p?.summary || p?.body || "").replace(/\s+/g, " ").slice(0, 160) || undefined,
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
        <Link to={base} className="text-sm text-[var(--brand)]">
          ← {t("back")}
        </Link>
        <h1 className="text-3xl font-bold text-neutral-900 dark:text-neutral-100">{p.title}</h1>
        <Price p={p} className="text-xl" />
        {p.summary && <p className="text-lg text-neutral-700 dark:text-neutral-300">{p.summary}</p>}
        {p.kind === "digital" && (
          <Badge tone="neutral">
            <Download className="mr-1 inline size-3.5" />
            {t("digital")}
          </Badge>
        )}
        {p.stock !== null && p.stock > 0 && p.stock <= 3 && <p className="text-sm text-amber-700 dark:text-amber-400">{t("left", { n: p.stock })}</p>}
        <div className="flex flex-wrap items-center gap-3">
          {max > 1 && <Stepper value={qty} max={max} onChange={setQty} />}
          <AddToCartButton product={p} qty={qty} cartPath={cartPath} size="lg" />
        </div>
        {p.body && <div className="whitespace-pre-line leading-relaxed text-neutral-700 dark:text-neutral-300">{p.body}</div>}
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

type Media = { title: string; kind: "video" | "audio"; url: string };
/**
 * A video or a sound bought: the browser's own player (full screen, speed, picture-in-picture), AirPlay on Apple
 * devices and Chromecast / screens on Android and Chrome (Remote Playback), lock-screen controls (Media Session).
 * Links last 4 hours: an expired one is asked again without losing the position.
 */
function MediaPlayer({ m, cover, refresh }: { m: Media; cover?: string; refresh: () => Promise<void> }) {
  const t = useT();
  const [el, setEl] = useState<HTMLMediaElement | null>(null);
  const [cast, setCast] = useState(false);
  useEffect(() => {
    if (!el) return;
    const r = (el as HTMLMediaElement & { remote?: { watchAvailability: (cb: (a: boolean) => void) => Promise<number>; cancelWatchAvailability: (id?: number) => Promise<void> } }).remote;
    let id: number | undefined;
    r?.watchAvailability((a) => setCast(a)).then((x) => (id = x)).catch(() => setCast(false));
    const apple = (e: Event) => setCast((e as Event & { availability?: string }).availability === "available");
    el.addEventListener("webkitplaybacktargetavailabilitychanged", apple);
    return () => { r?.cancelWatchAvailability(id).catch(() => {}); el.removeEventListener("webkitplaybacktargetavailabilitychanged", apple); };
  }, [el]);
  const onPlay = () => {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: m.title, artwork: cover ? [{ src: cover }] : [] });
  };
  const onError = async () => {
    if (!el) return;
    const at = el.currentTime;
    toast(t("expired"));
    await refresh();
    el.currentTime = at;
  };
  const pick = () => {
    const x = el as (HTMLMediaElement & { remote?: { prompt: () => Promise<void> }; webkitShowPlaybackTargetPicker?: () => void }) | null;
    if (x?.webkitShowPlaybackTargetPicker) x.webkitShowPlaybackTargetPicker();
    else x?.remote?.prompt().catch(() => {});
  };
  const common = { ref: setEl, src: m.url, controls: true, preload: "metadata", controlsList: "nodownload", onPlay, onError, onContextMenu: (e: React.MouseEvent) => e.preventDefault(), "x-webkit-airplay": "allow" } as const;
  return (
    <figure className="space-y-2">
      <figcaption className="flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2 font-medium">{m.kind === "audio" ? <Music className="size-4 shrink-0 text-[var(--brand)]" /> : <Film className="size-4 shrink-0 text-[var(--brand)]" />}<span className="truncate">{m.title}</span></span>
        {cast && <Button size="sm" variant="ghost" onClick={pick} aria-label={t("cast")}><Cast className="size-4" /><span className="hidden sm:inline">{t("cast")}</span></Button>}
      </figcaption>
      {m.kind === "audio"
        ? <audio {...common} className="w-full" />
        : <video {...common} playsInline poster={cover} className="aspect-video w-full rounded-2xl bg-black" />}
    </figure>
  );
}

/** What a paid product gives access to (text, images, videos, sounds): checked by Usin against the paid order. */
function MemberContent({ order, product, title, cover }: { order: string; product: string; title: string; cover?: string | null }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [c, setC] = useState<{ body: string; images: string[]; media: Media[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const load = async () => {
    setBusy(true);
    const res = await fetch(notifyBase + "/shop/content", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ order, product }) }).catch(() => null);
    setBusy(false);
    const j = res?.ok ? await res.json() : null;
    if (!j) { toast(t("error"), "error"); return; }
    setC(j);
  };
  return (
    <>
      <Button size="sm" loading={busy} onClick={async () => { if (!c) await load(); setOpen(true); }}><Lock className="size-4" /> {t("open")}</Button>
      <Dialog open={open && !!c} onClose={() => setOpen(false)} title={title} wide>
        {c && (
          <div className="space-y-6">
            {c.media.map((m, i) => <MediaPlayer key={i} m={m} cover={cover ?? undefined} refresh={load} />)}
            {c.body && <div className="space-y-3 whitespace-pre-line leading-relaxed text-neutral-700 dark:text-neutral-300">{c.body}</div>}
            {c.images.length > 0 && <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{c.images.map((u, i) => <img key={i} src={u} alt="" loading="lazy" className="w-full rounded-2xl" onContextMenu={(e) => e.preventDefault()} />)}</div>}
          </div>
        )}
      </Dialog>
    </>
  );
}

type Extras = { body: string; images: string[]; media: { title: string; kind: "video" | "audio"; path: string }[] };
/** The manager sets what buyers get after paying: videos or sounds, a text and images, all in the private storage. */
export function ProductExtrasButton({ row }: { row: { id: string; kind?: string } }) {
  const { supabase } = useContent();
  const [open, setOpen] = useState(false);
  const [x, setX] = useState<Extras>({ body: "", images: [], media: [] });
  const [busy, setBusy] = useState("");
  const [progress, setProgress] = useState(0);
  if (row.kind !== "digital" || !supabase) return null;
  const start = async () => {
    const { data } = await supabase.from("usin_product_extras").select("body, images, media").eq("product_id", row.id).maybeSingle();
    setX({ body: data?.body ?? "", images: data?.images ?? [], media: data?.media ?? [] });
    setOpen(true);
  };
  const upload = async (file: File) => {
    const path = `${row.id}/${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
    const { error } = await supabase.storage.from("usin-files").upload(path, file, { contentType: file.type || "application/octet-stream" });
    if (error) { toast(/size|large|exceed/i.test(error.message) ? "Fichier trop lourd pour votre stockage : compressez-le ou passez à une offre Supabase supérieure." : "Envoi impossible, réessayez.", "error"); return null; }
    return "usin-files/" + path;
  };
  /** Videos and sounds go straight from the browser to Usin's video storage (R2), with the progress shown. */
  const sendMedia = async (file: File): Promise<string | null> => {
    const { data } = await supabase.auth.getSession();
    const res = await fetch(notifyBase + "/media/upload", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accessToken: data.session?.access_token ?? "", product: row.id, name: file.name, size: file.size }) }).catch(() => null);
    const j = res ? await res.json().catch(() => null) : null;
    if (!res?.ok || !j?.url) { toast(j?.message || "Envoi impossible, réessayez.", "error"); return null; }
    const ok = await new Promise<boolean>((done) => {
      const x = new XMLHttpRequest();
      x.open("PUT", j.url);
      x.setRequestHeader("Content-Type", file.type || "application/octet-stream");
      x.upload.onprogress = (e) => e.lengthComputable && setProgress(Math.round((e.loaded / e.total) * 100));
      x.onload = () => done(x.status >= 200 && x.status < 300);
      x.onerror = () => done(false);
      x.send(file);
    });
    setProgress(0);
    if (!ok) toast("Envoi interrompu : vérifiez la connexion et réessayez.", "error");
    return ok ? j.path : null;
  };
  const add = async (files: FileList | null, as: "media" | "images") => {
    if (!files?.length) return;
    setBusy(as);
    for (const f of Array.from(files)) {
      const path = as === "media" ? await sendMedia(f) : await upload(f);
      if (!path) continue;
      setX((v) => as === "images" ? { ...v, images: [...v.images, path] } : { ...v, media: [...v.media, { title: f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "), kind: f.type.startsWith("audio") ? "audio" : "video", path }] });
    }
    setBusy("");
  };
  const save = async () => {
    setBusy("save");
    const { error } = await supabase.from("usin_product_extras").upsert({ product_id: row.id, ...x, updated_at: new Date().toISOString() });
    setBusy("");
    if (error) return toast("Enregistrement impossible, réessayez.", "error");
    toast("Contenu enregistré ✓");
    setOpen(false);
  };
  const pick = "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-black/10 px-4 text-sm font-medium dark:border-white/15";
  return (
    <>
      <Button size="sm" variant="secondary" onClick={start}><Lock className="size-4" /> Contenu réservé</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Contenu réservé aux acheteurs" wide footer={<Button loading={busy === "save"} onClick={save}>Enregistrer</Button>}>
        <div className="space-y-5">
          <p className="text-sm text-neutral-600 dark:text-neutral-400">Visible uniquement après paiement, depuis la commande ou « Mes achats ». Les fichiers restent privés et ne peuvent pas être partagés par un lien public.</p>
          <div className="space-y-2">
            <p className="font-semibold">Vidéos et sons</p>
            {x.media.map((m, i) => (
              <div key={i} className="flex items-center gap-2">
                {m.kind === "audio" ? <Music className="size-4 shrink-0" /> : <Film className="size-4 shrink-0" />}
                <Input aria-label="Titre" value={m.title} onChange={(e) => setX({ ...x, media: x.media.map((y, k) => k === i ? { ...y, title: e.target.value } : y) })} />
                <Button size="sm" variant="ghost" aria-label="Monter" disabled={!i} onClick={() => { const a = [...x.media]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; setX({ ...x, media: a }); }}>↑</Button>
                <Button size="sm" variant="ghost" aria-label="Retirer" onClick={() => setX({ ...x, media: x.media.filter((_, k) => k !== i) })}><Trash2 className="size-4" /></Button>
              </div>
            ))}
            <label className={pick}><input type="file" multiple accept="video/*,audio/*" className="sr-only" disabled={!!busy} onChange={(e) => add(e.target.files, "media")} /><Plus className="size-4" /> {busy === "media" ? `Envoi… ${progress} %` : "Ajouter une vidéo ou un son"}</label>
          </div>
          <Field label="Texte d'accompagnement"><Textarea value={x.body} maxLength={20000} onChange={(e) => setX({ ...x, body: e.target.value })} /></Field>
          <div className="space-y-2">
            <p className="font-semibold">Images</p>
            {x.images.length > 0 && <p className="text-sm text-neutral-600 dark:text-neutral-400">{x.images.length} image(s) <button type="button" className="underline" onClick={() => setX({ ...x, images: [] })}>tout retirer</button></p>}
            <label className={pick}><input type="file" multiple accept="image/*" className="sr-only" disabled={!!busy} onChange={(e) => add(e.target.files, "images")} /><ImagePlus className="size-4" /> {busy === "images" ? "Envoi…" : "Ajouter des images"}</label>
          </div>
        </div>
      </Dialog>
    </>
  );
}

/** Sends the file of a product « à télécharger » to the app's private storage (sold, never public). */
export function ProductFileButton({ row, reload }: { row: { id: string; file_path?: string | null; kind?: string }; reload: () => void }) {
  const { supabase } = useContent();
  const [busy, setBusy] = useState(false);
  if (row.kind !== "digital" || !supabase) return null;
  return (
    <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-black/10 px-3 text-sm dark:border-white/15">
      <input type="file" className="sr-only" disabled={busy} onChange={async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setBusy(true);
        const path = `${row.id}/${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
        const { error } = await supabase.storage.from("usin-files").upload(path, file, { contentType: file.type || "application/octet-stream" });
        if (!error) await supabase.from("usin_products").update({ file_path: "usin-files/" + path }).eq("id", row.id);
        setBusy(false);
        if (error) return toast("Envoi du fichier impossible, réessayez.", "error");
        toast("Fichier enregistré ✓");
        reload();
      }} />
      <Download className="size-4 rotate-180" /> {busy ? "…" : row.file_path ? "Remplacer le fichier" : "Envoyer le fichier"}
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
          <Badge tone={o.status === "cancelled" ? "danger" : o.status === "pending" ? "warning" : "success"}>{t("s_" + o.status)}</Badge>
        </div>
        <OrderSummary o={o} />
      </Card>
    </div>
  );
}

/** The customer's orders (account page). */
export function MyOrders({ orderPath = "/commande" }: { orderPath?: string }) {
  const t = useT();
  const { supabase, lang, user } = useContent();
  const { data, loading } = useData<Order[]>(user ? "shop:my-orders:" + user.id : null, async () => {
    const res = await supabase!.from("usin_orders").select("id, number, status, total_cents, created_at, items").neq("status", "pending").order("created_at", { ascending: false }).limit(100);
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
              <Badge tone={o.status === "cancelled" ? "danger" : "success"}>{t("s_" + o.status)}</Badge>
              <span className="font-semibold tabular-nums">{money(o.total_cents, lang)}</span>
            </span>
          </Card>
        </Link>
      ))}
    </div>
  );
}

// ------------------------------------------------------------------ management

const STATUS: Record<string, [string, "brand" | "neutral" | "success" | "warning" | "danger"]> = {
  paid: ["Payée — à préparer", "warning"], preparing: ["En préparation", "brand"], shipped: ["Envoyée", "success"], done: ["Terminée / retirée", "success"], cancelled: ["Annulée", "danger"], pending: ["Paiement non terminé", "neutral"],
};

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
        { key: "body", label: "Description", type: "textarea" },
        { key: "category", label: "Catégorie", hint: "Ex. Bougies, Livres… (filtres de la boutique)" },
        { key: "compare_cents", label: "Ancien prix (barré)", type: "money" },
        { key: "kind", label: "Type", type: "select", options: [{ value: "physical", label: "Objet (envoi ou retrait)" }, { value: "digital", label: "À télécharger" }] },
        { key: "file_url", label: "Lien public du fichier (facultatif)", type: "url", hint: "Mieux : « Envoyer le fichier » sur la ligne du produit, il reste privé et n'est donné qu'aux acheteurs." },
        { key: "sort_order", label: "Ordre", type: "number" },
      ]}
      actions={(r, reload) => <><ProductFileButton row={r as never} reload={reload} /><ProductExtrasButton row={r as never} /></>}
    />
  );
}

/** Orders: status (to prepare, sent, done), items, contact, delivery; cancel (gift card and stock given back). */
export function ShopOrders() {
  const { supabase, lang } = useContent();
  return (
    <CrudTable
      table="usin_orders"
      title="Commandes"
      hint="Une commande payée apparaît ici « à préparer ». Changez son statut quand elle part ou est retirée. Une commande ne se supprime pas : annulez-la (la carte cadeau utilisée et le stock sont rendus)."
      noCreate
      noDelete
      orderBy="created_at"
      filter={(q) => q.neq("status", "pending")}
      label={(r) => (
        <span className="block min-w-0">
          <span className="block font-medium">
            n° {r.number} · {r.name} · {money(r.total_cents, lang)}
          </span>
          <span className="block truncate text-sm text-neutral-600 dark:text-neutral-400">
            {(r.items as OrderItem[]).map((i) => `${i.qty} × ${i.title}`).join(", ")} · {r.delivery === "shipping" ? "Livraison" : r.delivery === "pickup" ? "Retrait" : "Téléchargement"}
          </span>
        </span>
      )}
      columns={[
        { key: "status", label: "Statut", type: "select", list: true, options: Object.entries(STATUS).filter(([k]) => k !== "cancelled" && k !== "pending").map(([value, [label]]) => ({ value, label })) },
        { key: "created_at", label: "Date", type: "datetime", list: true, readOnly: true },
        { key: "name", label: "Client" },
        { key: "email", label: "Email", type: "email" },
        { key: "phone", label: "Téléphone" },
        { key: "address", label: "Adresse de livraison", type: "textarea" },
        { key: "note", label: "Mot du client", type: "textarea", readOnly: true },
        { key: "staff_note", label: "Note interne", type: "textarea" },
      ]}
      actions={(r, reload) =>
        r.status !== "cancelled" ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={async () => {
              if (!(await confirmAction(`Annuler la commande n° ${r.number} ? Le stock et la carte cadeau éventuelle sont rendus. Le remboursement par carte bancaire se fait depuis votre compte de paiement.`))) return;
              const { error } = await supabase!.rpc("usin_shop_cancel", { p_id: r.id });
              if (error) return toast(error.message, "error");
              toast("Commande annulée");
              invalidate("shop:");
              reload();
            }}
          >
            Annuler
          </Button>
        ) : (
          <Badge tone="danger">Annulée</Badge>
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
