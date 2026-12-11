// Järjestelmän pitch-viesti herokuvan ja kurssikirjaston välissä.
// Palvelinkomponentti: tekstit tulevat TranslatedTextin kautta
// valitulla käyttöliittymän kielellä.

import Link from "next/link";
import type { ReactNode } from "react";

import { TranslatedText } from "@/components/ui/TranslatedText";
import type { TranslationKey } from "@/lib/i18n";

type Audience = {
    icon: ReactNode;
    titleKey: TranslationKey;
    subtitleKey: TranslationKey;
    textKey: TranslationKey;
    ctaKey: TranslationKey;
    href: string;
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

const AUDIENCES: Audience[] = [
    {
        icon: (
            <svg {...iconProps}>
                <path d="M12 4L2 9l10 5 10-5-10-5z" />
                <path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5" />
                <path d="M22 9v5" />
            </svg>
        ),
        titleKey: "audienceLearnersTitle",
        subtitleKey: "audienceLearnersSubtitle",
        textKey: "audienceLearnersText",
        ctaKey: "audienceLearnersCta",
        href: "/courses/fast-english-b1-c2",
    },
    {
        icon: (
            <svg {...iconProps}>
                <rect x="3" y="4" width="18" height="12" rx="1" />
                <path d="M12 16v3" />
                <path d="M8 21l4-2 4 2" />
            </svg>
        ),
        titleKey: "audienceTrainersTitle",
        subtitleKey: "audienceTrainersSubtitle",
        textKey: "audienceTrainersText",
        ctaKey: "audienceTrainersCta",
        href: "#future-features-heading",
    },
    {
        icon: (
            <svg {...iconProps}>
                <rect x="5" y="3" width="14" height="18" rx="1" />
                <path d="M9 21v-4h6v4" />
                <path d="M9 7h2M13 7h2M9 11h2M13 11h2" />
            </svg>
        ),
        titleKey: "audienceOrganizationsTitle",
        subtitleKey: "audienceOrganizationsSubtitle",
        textKey: "audienceOrganizationsText",
        ctaKey: "audienceOrganizationsCta",
        href: "#future-features-heading",
    },
];

export function SystemPitch() {
    return (
        <section
            className="mt-10 w-full"
            aria-labelledby="system-pitch-heading"
        >
            <h2
                id="system-pitch-heading"
                className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
            >
                <TranslatedText translationKey="systemPitchTitle" />
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
                <TranslatedText translationKey="systemPitchText" />
            </p>

            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {AUDIENCES.map((audience) => (
                    <li
                        key={audience.titleKey}
                        className="flex flex-col items-center rounded-xl border border-accent/30 bg-gradient-to-br from-accent/20 via-accent/5 to-transparent p-6 text-center shadow-sm"
                    >
                        <span className="w-fit rounded-lg bg-accent/10 p-2 text-accent">
                            {audience.icon}
                        </span>
                        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-accent">
                            <TranslatedText translationKey={audience.titleKey} />
                        </p>
                        <h3 className="mt-2 text-base font-semibold text-foreground">
                            <TranslatedText translationKey={audience.subtitleKey} />
                        </h3>
                        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                            <TranslatedText translationKey={audience.textKey} />
                        </p>
                        <Link
                            href={audience.href}
                            className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                        >
                            <TranslatedText translationKey={audience.ctaKey} />
                            <span aria-hidden="true">→</span>
                        </Link>
                    </li>
                ))}
            </ul>

            <p className="mt-8 text-center text-lg font-bold italic text-foreground">
                <TranslatedText translationKey="audienceSlogan" />
            </p>

            {/* Jakoviiva erottaa slogan-osuuden seuraavasta osiosta (Knowvera-esittely). */}
            <hr className="mt-10 border-border" aria-hidden="true" />
        </section>
    );
}
