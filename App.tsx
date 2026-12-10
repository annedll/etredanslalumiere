import React, { lazy, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Home, Sparkles, CalendarDays, CalendarPlus, User, LayoutDashboard, ShoppingBag, ShoppingCart } from "lucide-react";
import { registerMessages, useI18n } from "./lib/i18n";
import { messages } from "./lib/messages";
import { contentMessages } from "./lib/messages-content";
import { LegalPage, LEGAL_PAGES } from "./lib/legal";
import { brand } from "./lib/brand";
import { useSeo } from "./lib/seo";
import { supabase, isConfigured } from "./lib/supabase";
import { ContentProvider } from "./lib/content";
import { SiteShell, NotFound } from "./lib/shell";
import { AuthPage, ResetPasswordPage, RequireAuth } from "./lib/auth";
import { ReviewForm, Reviews } from "./lib/engage";
import { GiftPage, GiftCardPage } from "./lib/gift";
import { ProductList, ProductPage, CartPage, OrderPage } from "./lib/shop";
import { CategoryPage, useCategories, categoryUrl } from "./lib/booking";
import { Editable as TextBlock } from "./lib/content";
import { useOfferings, useApp } from "./lib/data";
import { DEFAULT_SETTINGS } from "./lib/defaults";
import { Footer, Logo, TopBanners, MAIN, EXTRA, manageLabel } from "./components/Layout";
import { HomeModern } from "./pages/Home";
import { Container } from "./components/ui";

const merged: Record<string, Record<string, string>> = {};
for (const l of Object.keys(messages as any)) merged[l] = { ...(messages as any)[l], ...(contentMessages[l] || {}) };
registerMessages(merged as any);

const chunks = {
  pub: () => import("./pages/Public"),
  book: () => import("./pages/Book"),
  account: () => import("./pages/Account"),
  admin: () => import("./pages/Admin"),
  gestion: () => import("./pages/Gestion"),
  sw: () => import("./pages/SwPage"),
};
const L = (f: () => Promise<any>, name: string) => lazy(() => f().then((m: any) => ({ default: m[name] })));
const AboutPage = L(chunks.pub, "AboutPage");
const SoinsPage = L(chunks.pub, "SoinsPage");
const FormationsPage = L(chunks.pub, "FormationsPage");
const AteliersPage = L(chunks.pub, "AteliersPage");
const OfferDetailPage = L(chunks.pub, "OfferDetailPage");
const AgendaPage = L(chunks.pub, "AgendaPage");
const BlogPage = L(chunks.pub, "BlogPage");
const PostPage = L(chunks.pub, "PostPage");
const EbooksPage = L(chunks.pub, "EbooksPage");
const EbookPage = L(chunks.pub, "EbookPage");
const ContactPage = L(chunks.pub, "ContactPage");
const BookPage = L(chunks.book, "BookPage");
const RegisterPage = L(chunks.book, "RegisterPage");
const ThanksPage = L(chunks.book, "ThanksPage");
const AccountPage = L(chunks.account, "AccountPage");
const AdminPage = L(chunks.admin, "AdminPage");
const GestionPage = L(chunks.gestion, "GestionPage");
const SwPage = L(chunks.sw, "SwPage");

// Styles propres à l'ambiance de l'app (aquarelle, police script). Le défilement et les apparitions sont gérés par Usin.
const CSS = `
html,body{overflow-x:clip}
body{background:var(--brand-bg,#fffdf6);-webkit-tap-highlight-color:transparent}
.dark body{background:#0a0a0a}
.aquarelle{background:
 radial-gradient(60rem 40rem at 0% 0%, color-mix(in srgb, var(--brand) 9%, transparent), transparent 60%),
 radial-gradient(50rem 36rem at 100% 20%, color-mix(in srgb, var(--brand-accent) 35%, transparent), transparent 60%),
 radial-gradient(50rem 40rem at 30% 100%, rgba(253,240,180,.45), transparent 60%),
 radial-gradient(40rem 30rem at 85% 85%, rgba(160,220,215,.22), transparent 60%),
 var(--brand-bg,#fffdf6)}
.dark .aquarelle{background:#0a0a0a}
.font-script{font-family:var(--font-title,'Great Vibes',cursive);font-weight:400;letter-spacing:0}
button,nav,a{-webkit-user-select:none;user-select:none}
@keyframes drift{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(18px,-14px) scale(1.06)}}
@keyframes floatSoft{0%,100%{transform:translate(-50%,0)}50%{transform:translate(-50%,6px)}}
.blob{animation:drift 18s ease-in-out infinite}
.float-soft{animation:floatSoft 3s ease-in-out infinite}
details summary::-webkit-details-marker{display:none}
@media (prefers-reduced-motion:reduce){.blob,.float-soft{animation:none}}
`;

function ReviewsPage() {
  const { t } = useI18n();
  useSeo({ title: "Avis et témoignages sur les séances d'Anne Kételair", description: "Avis et témoignages de personnes accompagnées par Anne Kételair à Bailleul (Estaimpuis) : soins énergétiques, Reiki, numérologie, ateliers et méditations. Partagez aussi votre expérience." });
  return (
    <Container className="py-10 sm:py-14 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-3">
          <img src={brand.logo} alt={brand.name} width={40} height={40} className="h-10 w-10 rounded-full shrink-0" />
          <h1 className="text-3xl font-bold tracking-tight text-[var(--brand)]">{t("nav.reviews")}</h1>
        </div>
        <a href="#laisser-un-avis" className="inline-flex min-h-11 items-center rounded-full bg-[var(--brand)] px-5 font-medium text-white">{t("rev.title")}</a>
      </div>
      {isConfigured && <Reviews supabase={supabase} title="" limit={200} />}
      <section id="laisser-un-avis" className="mx-auto max-w-xl scroll-mt-24 space-y-4 rounded-3xl border border-neutral-200 p-6 dark:border-neutral-800">
        <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">{t("rev.title")}</h2>
        {isConfigured && <ReviewForm supabase={supabase} />}
      </section>
    </Container>
  );
}
function GiftOfferPage() {
  useSeo({ title: "Offrir un soin énergétique ou une carte cadeau · Bailleul", description: "Offrez un soin énergétique, une séance de Reiki ou une carte cadeau du montant de votre choix, à imprimer ou envoyée par email le jour de votre choix." });
  const offers = useOfferings();
  // Ce qu'on peut offrir en plus d'un montant : les soins, à leur prix.
  const items = offers.data
    .filter((o: any) => o.kind === "soin" || o.kind === "numerologie")
    .flatMap((o: any) => (o.prices || []).filter((p: any) => p.amount_cents > 0).map((p: any) => ({ label: o.prices.length > 1 ? `${o.title} – ${p.label}` : o.title, amount_cents: p.amount_cents })))
    .slice(0, 8);
  return (
    <Container className="py-10 sm:py-14 space-y-8">
      <div className="space-y-3">
        <TextBlock k="gift.title" as="h1" fallback="Offrir un moment de lumière" className="font-script text-4xl sm:text-5xl text-[var(--brand)]" />
        <TextBlock k="gift.intro" as="p" fallback="Une carte cadeau pour un soin ou du montant de votre choix, à imprimer ou envoyée par email le jour que vous choisissez. Valable un an, utilisable en ligne ou au cabinet." className="max-w-3xl text-lg text-neutral-600 dark:text-neutral-400" />
      </div>
      <GiftPage items={items} />
    </Container>
  );
}
function GiftCard() {
  useSeo({ title: "Votre carte cadeau", noindex: true } as any);
  return <Container className="py-10 sm:py-14"><GiftCardPage bookPath="/rendez-vous" /></Container>;
}
function ShopPage() {
  useSeo({ title: "Boutique : guides et fichiers à télécharger à Bailleul", description: "Guides, fichiers à télécharger et ressources à emporter chez soi, proposés par Anne Kételair à Bailleul (Estaimpuis). Paiement sécurisé en ligne." });
  return (
    <Container className="py-10 sm:py-14 space-y-8">
      <TextBlock k="shop.title" as="h1" fallback="Boutique" className="font-script text-4xl sm:text-5xl text-[var(--brand)]" />
      <ProductList />
    </Container>
  );
}
function CartRoute() {
  useSeo({ title: "Votre panier", noindex: true } as any);
  return <Container className="py-10 sm:py-14"><CartPage /></Container>;
}
function OrderRoute() {
  useSeo({ title: "Votre commande", noindex: true } as any);
  return <Container className="py-10 sm:py-14"><OrderPage /></Container>;
}
function Legal({ kind }: { kind: "mentions" | "confidentialite" | "cgv" | "cgu" }) {
  const { settings } = useApp();
  return <LegalPage kind={kind} custom={(settings["legal_" + kind] as string) || null} />;
}

function Site() {
  const { t, lang } = useI18n() as any;
  const app = useApp();
  useEffect(() => {
    if (document.getElementById("gf-script")) return;
    const l = document.createElement("link");
    l.id = "gf-script";
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap";
    document.head.appendChild(l);
  }, []);
  // Les catégories (Réglages → Catégories) décident du menu : un nom changé y suit, une catégorie masquée en sort,
  // une nouvelle catégorie y apparaît avec sa page.
  const cats = useCategories().data ?? [];
  const catOf = (to: string) => cats.filter((c) => c.path === to);
  const shown = (to: string) => !catOf(to).length || catOf(to).some((c) => c.is_published);
  const labelOf = (to: string, k: string) => catOf(to).find((c) => c.is_published)?.label ?? t(k);
  const extraCats = cats.filter((c) => c.is_published && !c.path).map((c) => ({ to: categoryUrl(c), label: c.label, icon: <Sparkles /> }));
  const nav = [
    ...MAIN.filter(([to]) => shown(to)).map(([to, k]) => ({ to, label: labelOf(to, k) })),
    ...extraCats,
    { to: "/boutique", label: t("nav.shop"), icon: <ShoppingBag />, description: t("nav.desc.shop") },
    { to: "/panier", label: t("nav.cart"), icon: <ShoppingCart />, description: t("nav.desc.cart") },
    ...EXTRA.filter(([to]) => !MAIN.some(([m]) => m === to)).map(([to, k, d, Icon]) => ({ to, label: t(k), description: t(d), icon: <Icon /> })),
  ];
  const tabs = [
    { to: "/", label: t("nav.home"), icon: <Home />, end: true },
    { to: "/soins", label: t("nav.offers"), icon: <Sparkles /> },
    { to: "/agenda", label: t("nav.agenda"), icon: <CalendarDays /> },
    { to: "/reserver", label: t("nav.bookShort"), icon: <CalendarPlus /> },
    app.isAdmin ? { to: "/gestion", label: manageLabel(lang), icon: <LayoutDashboard /> } : { to: "/compte", label: app.user ? t("nav.account") : t("nav.login"), icon: <User /> },
  ];
  return (
    <div className="aquarelle text-neutral-900 dark:text-neutral-100">
      <style>{CSS}</style>
      <SiteShell
        nav={nav}
        maxInBar={6}
        primary={{ to: "/reserver", label: t("nav.book") }}
        tabs={tabs}
        logo={<Logo />}
        logoCompact={<Logo compact />}
        footer={<Footer />}
        banner={<TopBanners />}
        overlayHero
        preload={Object.values(chunks)}
      >
        <Routes>
          <Route path="/" element={<HomeModern />} />
          <Route path="/soins-energetiques" element={<SwPage />} />
          <Route path="/qui-suis-je" element={<AboutPage />} />
          <Route path="/soins" element={<SoinsPage />} />
          <Route path="/soins/:slug" element={<OfferDetailPage />} />
          <Route path="/formations" element={<FormationsPage />} />
          <Route path="/formations/:slug" element={<OfferDetailPage />} />
          <Route path="/ateliers" element={<AteliersPage />} />
          <Route path="/ateliers/:slug" element={<OfferDetailPage />} />
          <Route path="/prestations/:category" element={<Container className="py-10 sm:py-14"><CategoryPage /></Container>} />
          <Route path="/prestations/:category/:slug" element={<OfferDetailPage />} />
          <Route path="/agenda" element={<AgendaPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<PostPage />} />
          <Route path="/temoignages" element={<Navigate to="/avis" replace />} />
          <Route path="/e-books" element={<EbooksPage />} />
          <Route path="/e-books/:slug" element={<EbookPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/rendez-vous" element={<BookPage />} />
          <Route path="/reserver" element={<BookPage />} />
          <Route path="/inscription/:id" element={<RegisterPage />} />
          <Route path="/paiement/merci" element={<ThanksPage />} />
          <Route path="/connexion" element={<AuthPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/compte" element={<RequireAuth><AccountPage /></RequireAuth>} />
          <Route path="/avis" element={<ReviewsPage />} />
          <Route path="/offrir" element={<GiftOfferPage />} />
          <Route path="/boutique" element={<ShopPage />} />
          <Route path="/boutique/:slug" element={<Container className="py-10 sm:py-14"><ProductPage /></Container>} />
          <Route path="/panier" element={<CartRoute />} />
          <Route path="/commande/:id" element={<OrderRoute />} />
          <Route path="/carte-cadeau/:code" element={<GiftCard />} />
          <Route path="/gestion" element={<RequireAuth admin><GestionPage /></RequireAuth>} />
          <Route path="/admin" element={<RequireAuth admin><AdminPage /></RequireAuth>} />
          <Route path={LEGAL_PAGES.mentions.path} element={<Legal kind="mentions" />} />
          <Route path={LEGAL_PAGES.confidentialite.path} element={<Legal kind="confidentialite" />} />
          <Route path={LEGAL_PAGES.cgv.path} element={<Legal kind="cgv" />} />
          <Route path={LEGAL_PAGES.cgu.path} element={<Legal kind="cgu" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </SiteShell>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ContentProvider supabase={isConfigured ? supabase : null} defaults={DEFAULT_SETTINGS}>
        <Site />
      </ContentProvider>
    </BrowserRouter>
  );
}
