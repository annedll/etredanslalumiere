import React from "react";
import { ArrowUp, ArrowDown, Plus, Trash2 } from "lucide-react";
import { supabase, isConfigured } from "./supabase";
import { brand } from "./brand";
import { DEFAULT_SETTINGS, DEFAULT_OFFERINGS, DEFAULT_SESSIONS, type Offering } from "./defaults";
import { useI18n } from "./i18n";
import { useContent, useData, Paragraphs, Editable as CEditable, EditableLink, KeyStyle, EditableImage as CEditableImage, EditableList as CEditableList } from "./content";
import { Button, Input } from "../components/ui";

const HEX = /^#[0-9a-fA-F]{6}$/;
export function applyBrandColor(c?: any) {
  const r = document.documentElement;
  if (typeof c === "string" && HEX.test(c)) r.style.setProperty("--brand", c);
  else r.style.removeProperty("--brand");
}

export { imgProps, withTimeout, getConsent, setConsent, type Consent } from "./content";

/** Coordonnées issues du kit de marque (informations légales) : elles priment toujours. */
const LEGAL: any = (brand as any).legal || {};
const LEGAL_KEYS: Record<string, string> = { "biz.name": LEGAL.company || "", "biz.email": LEGAL.email || "", "biz.phone": LEGAL.phone || "" };

/** Adresse complète : kit de marque > réglage admin > valeur de secours. */
export function addressLine(settings: Record<string, any>, get: (k: string) => any) {
  if (LEGAL.address) return String(LEGAL.address);
  if (settings["biz.address"]) return `${get("biz.address")}, ${get("biz.postal")} ${get("biz.city")}, ${get("biz.country")}`;
  return `${DEFAULT_SETTINGS["biz.address"]}, ${DEFAULT_SETTINGS["biz.postal"]} ${DEFAULT_SETTINGS["biz.city"]}, ${DEFAULT_SETTINGS["biz.country"]}`;
}

/**
 * Accès à l'app (réglages, session, rôle, mode édition) : fourni par le moteur de contenu d'Usin (./content), qui suit la
 * langue du visiteur et garde les données en mémoire. Les coordonnées viennent de Marque → Informations légales.
 */
export function useApp() {
  const c = useContent();
  const get = (k: string) => (k in LEGAL_KEYS && LEGAL_KEYS[k] ? LEGAL_KEYS[k] : c.get(k));
  return { ...c, settings: c.settings as Record<string, any>, get, flag: (k: string) => String(get(k)) === "true", demo: !c.supabase, setDemo: (_b: boolean) => {} };
}

export { Paragraphs, EditableLink, KeyStyle };

/** Texte du site modifiable au crayon (moteur Usin). */
export function Editable({ settingKey, as, className, multiline, fallback, before, after, quoted }: { settingKey: string; as?: any; className?: string; multiline?: boolean; fallback?: string; before?: React.ReactNode; after?: React.ReactNode; quoted?: boolean }) {
  return <CEditable k={settingKey} as={as} className={className} multiline={multiline} fallback={fallback} before={before} after={after} quoted={quoted} />;
}

/** Image du site modifiable au crayon (moteur Usin). */
export function EditableImage({ settingKey, alt, aspect = 4 / 3, className, eager }: { settingKey: string; alt: string; aspect?: number; className?: string; eager?: boolean }) {
  return <CEditableImage k={settingKey} alt={alt} aspect={aspect} className={className} priority={eager} />;
}

/** Liste de textes modifiable au crayon (moteur Usin). */
export function EditableList({ settingKey, render }: { settingKey: string; render: (items: string[]) => React.ReactNode }) {
  return <CEditableList k={settingKey} render={render} styled />;
}

export function ListEditor({ items, onChange }: { items: string[]; onChange: (v: string[]) => void }) {
  const { t } = useI18n();
  const move = (i: number, d: number) => { const n = [...items]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; onChange(n); };
  return (
    <div className="space-y-2">
      {items.map((it, i) => (
        <div key={i} className="flex items-center gap-1">
          <Input value={it} onChange={(e) => { const n = [...items]; n[i] = e.target.value; onChange(n); }} className="min-w-0" />
          <Button size="sm" variant="ghost" aria-label="↑" onClick={() => move(i, -1)}><ArrowUp className="h-4 w-4" /></Button>
          <Button size="sm" variant="ghost" aria-label="↓" onClick={() => move(i, 1)}><ArrowDown className="h-4 w-4" /></Button>
          <Button size="sm" variant="ghost" aria-label={t("common.delete")} onClick={() => onChange(items.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4 text-red-600" /></Button>
        </div>
      ))}
      <Button size="sm" variant="outline" onClick={() => onChange([...items, ""])}><Plus className="h-4 w-4" />{t("edit.add")}</Button>
    </div>
  );
}


/**
 * Données lues dans la base et gardées en mémoire (une page déjà vue s'affiche aussitôt). Le repli ne sert que sans base ou
 * en cas d'erreur : une table vide reste vide.
 */
export function useQuery<T>(fn: () => PromiseLike<{ data: any; error: any }>, fallback: T, deps: any[] = []) {
  const key = "q:" + fn.toString() + JSON.stringify(deps);
  const q = useData<T>(key, fn, { fallback });
  const empty = (Array.isArray(fallback) ? [] : fallback) as T;
  return { data: (q.data ?? (q.loading ? empty : fallback)) as T, loading: q.loading, demo: !isConfigured, reload: q.reload };
}

const sortPrices = (o: any) => ({ ...o, prices: [...(o.prices || [])].sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0)) });
// Les offres et les dates viennent du bloc Réservation d'Usin (tables usin_*), présentées comme avant pour les pages du site.
const MODE_BACK: Record<string, string> = { onsite: "cabinet", online: "visio", distance: "distance", home: "domicile" };
const toOffering = (s: any) =>
  s && "duration_min" in s
    ? { ...s, kind: s.category || (s.kind === "session" ? "atelier" : "soin"), base: s.cat ? s.cat.path || "/prestations/" + s.cat.slug : undefined, modes: (s.modes || []).map((m: string) => MODE_BACK[m] || m), is_bookable_slot: s.kind === "appointment" }
    : s;
export function useOfferings() {
  const q = useQuery<Offering[]>(() => supabase.from("usin_services").select("*, prices:usin_service_prices(*), cat:usin_service_categories(path,slug)").eq("is_published", true).order("sort_order"), DEFAULT_OFFERINGS);
  return { ...q, data: q.data.map(toOffering).map(sortPrices) as Offering[] };
}
export function useSessions() {
  return useQuery<any[]>(
    async () => {
      const now = new Date().toISOString();
      const [rows, open] = await Promise.all([
        supabase
          .from("usin_slots")
          .select("*, offering:usin_services(id,title,slug,category,kind,deposit_cents,i18n,duration_min,modes,cat:usin_service_categories(path,slug),prices:usin_service_prices(id,label,amount_cents,i18n,sort_order,deposit_cents,installments)), price:usin_service_prices(*)")
          .not("service_id", "is", null)
          .gte("starts_at", now)
          .neq("status", "cancelled")
          .order("starts_at"),
        supabase.rpc("usin_open_slots", { p_from: now, p_to: new Date(Date.now() + 400 * 864e5).toISOString(), p_service: null }),
      ]);
      if (rows.error) return { data: null, error: rows.error };
      const left = new Map(((open.data as any[]) || []).map((o) => [o.id, o.places_left]));
      // Une date écrite pour un pack entier attend son niveau : elle n'est pas proposée.
      const data = ((rows.data as any[]) || []).filter((r) => !r.price?.includes?.length).map((r) => {
        const placesLeft = left.has(r.id) ? Number(left.get(r.id)) : 0;
        return { ...r, offering_id: r.service_id, offering: toOffering(r.offering), seats_taken: Math.max(0, r.capacity - placesLeft), status: r.status === "open" && placesLeft <= 0 ? "full" : r.status };
      });
      return { data, error: null };
    },
    DEFAULT_SESSIONS,
  );
}

export const KIND_BASE: Record<string, string> = { soin: "/soins", numerologie: "/soins", formation: "/formations", atelier: "/ateliers", meditation: "/ateliers" };
// Adresse d'une offre : sous la page de sa catégorie (une catégorie ajoutée a sa page automatique /prestations/…).
export const offerPath = (o: { kind: string; slug: string; base?: string }) => `${o.base || KIND_BASE[o.kind] || "/soins"}/${o.slug}`;

export const money = (cents: number, lang = "fr") => new Intl.NumberFormat(lang || "fr", { style: "currency", currency: "EUR" }).format((cents || 0) / 100);
export const fmtDate = (iso: string, lang = "fr", opts: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) =>
  new Intl.DateTimeFormat(lang || "fr", opts).format(new Date(iso));

export const isDemoId = (id?: string) => !id || id.startsWith("d-");
