"use client";

// Jatkamispainike on linkki seuraavaan oppituntiin. Se käyttää samoja
// luokkia kuin Button-komponentti, jotta ulkoasu pysyy yhtenäisenä.

import Link from "next/link";

import { useLanguage } from "@/contexts/LanguageProvider";
import { buttonClassName } from "@/components/ui/Button";

type ContinueButtonProps = {
    href: string | null;
    hasStarted: boolean;
};

export function ContinueButton({ href, hasStarted }: ContinueButtonProps) {
    const { t } = useLanguage();

    if (!href) {
        return null;
    }

    return (
        <Link href={href} className={buttonClassName("primary", "w-full")}>
            {hasStarted ? t("continueLearning") : t("startCourse")}
            <span aria-hidden="true">→</span>
        </Link>
    );
}
