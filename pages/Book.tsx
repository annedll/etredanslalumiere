import { AccountInvite } from "../lib/auth";
import React, { useEffect, useState } from "react";
import { useParams, useSearchParams, Navigate } from "react-router-dom";
import { Phone, CheckCircle2, Loader2 } from "lucide-react";
import { useSeo } from "../lib/seo";
import { useI18n } from "../lib/i18n";
import { confirmPayment } from "../lib/payments";
import { BookingPage } from "../lib/booking";
import { useApp, Editable, useSessions, money } from "../lib/data";
import { ButtonLink, Card, Container, Skeleton, H1 } from "../components/ui";
import { PayTerms } from "../components/Offers";
import { phoneHref } from "../components/Layout";

/** Prise de rendez-vous : le bloc Réservation d'Usin (soins sur place, demande de rappel), dans la page d'Anne. */
export function BookPage() {
  useSeo({ title: "Prendre rendez-vous pour un soin énergétique à Bailleul", description: "Réservez un soin énergétique ou une consultation à Bailleul (Estaimpuis) avec Anne Kételair, en ligne ou à distance. Paiement sur place ou par virement." });
  const { t } = useI18n() as any;
  const app = useApp();
  const [sp] = useSearchParams();
  // Une date de formation ou d'atelier choisie ailleurs (?prestation=…) : toutes les prestations ; sinon les soins.
  const category = sp.get("prestation") ? undefined : ["soin", "numerologie"];
  return (
    <Container className="pb-28 md:pb-0">
      <div className="py-10 sm:py-14 space-y-3"><Editable settingKey="book.title" as={H1} className="font-script text-4xl sm:text-5xl text-[var(--brand)]" /><Editable settingKey="book.intro" as="p" className="text-lg text-neutral-600 dark:text-neutral-400 max-w-3xl" /></div>
      <BookingPage
        category={category}
        aside={
          <>
            <Card className="p-6 space-y-3">
              <p className="text-neutral-700 dark:text-neutral-300">{app.get("cancel.policy")}</p>
              <ButtonLink to={phoneHref(app.get("biz.phone"))} variant="outline" className="w-full"><Phone className="h-4 w-4" />{t("nav.call")}</ButtonLink>
            </Card>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">{app.get("health.warning")}</p>
            <PayTerms />
          </>
        }
      />
    </Container>
  );
}

/** Ancienne adresse d'inscription (/inscription/:id) : la date est ouverte dans la réservation. */
export function RegisterPage() {
  const { id } = useParams();
  const sessions = useSessions();
  const s = sessions.data.find((x: any) => x.id === id);
  if (sessions.loading) return <Container className="py-14"><Skeleton className="h-64" /></Container>;
  return <Navigate to={s ? `/rendez-vous?prestation=${encodeURIComponent(s.offering?.slug || "")}&creneau=${s.id}` : "/agenda"} replace />;
}

export function ThanksPage() {
  useSeo({ title: "Confirmation de paiement", noindex: true } as any);
  const { t, lang } = useI18n() as any;
  const [res, setRes] = useState<any>(undefined);
  useEffect(() => { confirmPayment().then(setRes, () => setRes(null)); }, []);
  return (
    <Container className="py-16 max-w-xl text-center space-y-5">
      {res === undefined ? <><Loader2 className="h-10 w-10 mx-auto animate-spin text-[var(--brand)]" /><p>{t("pay.loading")}</p></> : res?.paid ? <>
        <CheckCircle2 className="h-14 w-14 mx-auto text-[var(--brand)]" />
        <H1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">{t("pay.ok")}</H1>
        <p className="text-neutral-700 dark:text-neutral-300">{res.description} · {money(res.amount, lang)}</p>
      </> : <H1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">{t("pay.ko")}</H1>}
      {res?.paid && <AccountInvite onlyKnown />}
      <ButtonLink to="/compte">{t("pay.account")}</ButtonLink>
    </Container>
  );
}
