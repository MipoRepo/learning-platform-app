"use client";

// Pieni asiakaskomponentti yksittäisen käännöksen näyttämiseen.
// Sen avulla palvelinkomponentti voi näyttää käyttöliittymän kielellä
// vaihtuvan tekstin ilman, että koko komponentista tulee asiakaskomponentti.

import { useLanguage } from "@/contexts/LanguageProvider";
import type { TranslationKey } from "@/lib/i18n";

type TranslatedTextProps = {
    translationKey: TranslationKey;
};

export function TranslatedText({ translationKey }: TranslatedTextProps) {
    const { t } = useLanguage();

    return <>{t(translationKey)}</>;
}
