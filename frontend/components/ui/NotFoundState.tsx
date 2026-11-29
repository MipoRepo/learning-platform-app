"use client";

// Yhteinen 404-näkymä sekä yleiselle että kurssikohtaiselle
// "ei löytynyt" -sivulle. Otsikko ja teksti valitaan käännösavaimilla.

import Link from "next/link";

import { useLanguage } from "@/contexts/LanguageProvider";
import type { TranslationKey } from "@/lib/i18n";
import { buttonClassName } from "./Button";

type NotFoundStateProps = {
    titleKey: TranslationKey;
    textKey: TranslationKey;
};

export function NotFoundState({ titleKey, textKey }: NotFoundStateProps) {
    const { t } = useLanguage();

    return (
        <div className="mx-auto max-w-2xl py-12 text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-accent">
                404
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
                {t(titleKey)}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-muted">
                {t(textKey)}
            </p>
            <Link
                href="/"
                className={buttonClassName("primary", "mt-6")}
            >
                {t("backToCourseLibrary")}
            </Link>
        </div>
    );
}
