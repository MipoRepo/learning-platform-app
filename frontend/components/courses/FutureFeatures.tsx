"use client";

// Tulevaisuuden ominaisuuksien esittely kurssikirjaston alla. Ominaisuudet
// ovat suunnitelmavaiheessa (vaatimusmäärittelyn versiot 2.0–3.0), joten
// kortit esittävät ne havainnollistuksena ilman toiminnallisuutta.

import type { ReactNode } from "react";

import { useLanguage } from "@/contexts/LanguageProvider";
import type { TranslationKey } from "@/lib/i18n";

type Feature = {
    icon: ReactNode;
    titleKey: TranslationKey;
    textKey: TranslationKey;
};

const iconProps = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-6 w-6",
    viewBox: "0 0 24 24",
    "aria-hidden": true,
};

const FEATURES: Feature[] = [
    {
        icon: (
            <svg {...iconProps}>
                <path d="M12 3l1.7 4.3L18 9l-4.3 1.7L12 15l-1.7-4.3L6 9l4.3-1.7L12 3z" />
                <path d="M19 14l.8 2 2 .8-2 .8L19 19.6l-.8-2-2-.8 2-.8.8-2z" />
            </svg>
        ),
        titleKey: "featureAiCreationTitle",
        textKey: "featureAiCreationText",
    },
    {
        icon: (
            <svg {...iconProps}>
                <circle cx="9" cy="8" r="3.5" />
                <path d="M3.5 20c.6-3.3 2.8-5 5.5-5s4.9 1.7 5.5 5" />
                <circle cx="17" cy="9" r="2.5" />
                <path d="M16.5 15.2c2.3.3 4 1.9 4.5 4.8" />
            </svg>
        ),
        titleKey: "featureCourseManagementTitle",
        textKey: "featureCourseManagementText",
    },
    {
        icon: (
            <svg {...iconProps}>
                <rect x="3" y="3" width="7" height="10" rx="1" />
                <rect x="14" y="3" width="7" height="6" rx="1" />
                <rect x="14" y="13" width="7" height="8" rx="1" />
                <rect x="3" y="17" width="7" height="4" rx="1" />
            </svg>
        ),
        titleKey: "featureDashboardTitle",
        textKey: "featureDashboardText",
    },
    {
        icon: (
            <svg {...iconProps}>
                <circle cx="10" cy="8" r="3.5" />
                <path d="M4 20c.6-3.3 2.8-5 6-5 1.1 0 2.1.2 3 .7" />
                <path d="M18 13v6M15 16h6" />
            </svg>
        ),
        titleKey: "featureAuthTitle",
        textKey: "featureAuthText",
    },
    {
        icon: (
            <svg {...iconProps}>
                <circle cx="12" cy="9" r="5" />
                <path d="M8.8 13.2L7 21l5-2.6L17 21l-1.8-7.8" />
            </svg>
        ),
        titleKey: "featureCertificatesTitle",
        textKey: "featureCertificatesText",
    },
    {
        icon: (
            <svg {...iconProps}>
                <path d="M9 2v6" />
                <path d="M15 2v6" />
                <path d="M6 8h12v3a6 6 0 0 1-12 0V8z" />
                <path d="M12 17v5" />
            </svg>
        ),
        titleKey: "featureIntegrationTitle",
        textKey: "featureIntegrationText",
    },
    {
        icon: (
            <svg {...iconProps}>
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
                <circle cx="12" cy="12" r="3" />
            </svg>
        ),
        titleKey: "featureVisibilityTitle",
        textKey: "featureVisibilityText",
    },
    {
        icon: (
            <svg {...iconProps}>
                <rect x="6" y="4" width="12" height="18" rx="2" />
                <path d="M9 4a3 3 0 0 1 6 0" />
                <path d="m9 13 2 2 4-4" />
            </svg>
        ),
        titleKey: "featureExercisesTitle",
        textKey: "featureExercisesText",
    },
    {
        icon: (
            <svg {...iconProps}>
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
        ),
        titleKey: "featureCategoriesTitle",
        textKey: "featureCategoriesText",
    },
    {
        icon: (
            <svg {...iconProps}>
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="m21 15-5-5L5 21" />
            </svg>
        ),
        titleKey: "featureMediaTitle",
        textKey: "featureMediaText",
    },
    {
        icon: (
            <svg {...iconProps}>
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <path d="M12 19v3" />
                <path d="M8 22h8" />
            </svg>
        ),
        titleKey: "featureSpeechTitle",
        textKey: "featureSpeechText",
    },
    {
        icon: (
            <svg {...iconProps}>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6" />
                <path d="M16 13H8M16 17H8" />
            </svg>
        ),
        titleKey: "featureTranscriptsTitle",
        textKey: "featureTranscriptsText",
    },
];

export function FutureFeatures() {
    const { t } = useLanguage();

    return (
        <section
            className="mt-16 rounded-3xl bg-blue-100 px-6 py-10 dark:bg-blue-950/40 sm:px-10"
            aria-labelledby="future-features-heading"
        >
            <div className="max-w-2xl">
                <h2
                    id="future-features-heading"
                    className="text-2xl font-bold tracking-tight text-foreground"
                >
                    {t("futureFeaturesHeading")}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-muted">
                    {t("futureFeaturesDescription")}
                </p>
            </div>

            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {FEATURES.map((feature) => (
                    <li
                        key={feature.titleKey}
                        className="flex flex-col rounded-xl border border-border bg-surface p-6"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <span className="rounded-lg bg-accent/10 p-2 text-accent">
                                {feature.icon}
                            </span>
                            <span className="rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
                                {t("comingSoon")}
                            </span>
                        </div>
                        <h3 className="mt-4 text-base font-semibold text-foreground">
                            {t(feature.titleKey)}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-muted">
                            {t(feature.textKey)}
                        </p>
                    </li>
                ))}
            </ul>
        </section>
    );
}
