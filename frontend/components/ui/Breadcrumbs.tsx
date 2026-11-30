"use client";

// Murupolku näyttää käyttäjän sijainnin kurssirakenteessa. Viimeinen
// taso on nykyinen sivu ja se merkitään aria-current="page"-attribuutilla.
// Murupolku on asiakaskomponentti, koska sen otsikko ja kotilinkki
// tarvitsevat käyttöliittymän kielikontekstin.

import Link from "next/link";

import { useLanguage } from "@/contexts/LanguageProvider";
import { cn } from "@/lib/cn";

export type BreadcrumbItem = {
    label: string;
    // Viimeiseltä tasolta href jätetään pois, koska se on nykyinen sivu.
    href?: string;
};

type BreadcrumbsProps = {
    items: BreadcrumbItem[];
};

export function Breadcrumbs({ items }: BreadcrumbsProps) {
    const { t } = useLanguage();

    return (
        <nav aria-label={t("breadcrumbLabel")}>
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
                <li>
                    <Link
                        href="/"
                        className="rounded-sm transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                        {t("courseLibrary")}
                    </Link>
                </li>

                {items.map((item, index) => {
                    const isLast = index === items.length - 1;

                    return (
                        <li
                            key={`${item.label}-${index}`}
                            className="flex items-center gap-x-2"
                        >
                            <span aria-hidden="true" className="text-muted/60">
                                /
                            </span>
                            {item.href && !isLast ? (
                                <Link
                                    href={item.href}
                                    className="rounded-sm transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                                >
                                    {item.label}
                                </Link>
                            ) : (
                                <span
                                    aria-current={isLast ? "page" : undefined}
                                    className={cn(
                                        isLast &&
                                            "font-medium text-foreground",
                                    )}
                                >
                                    {item.label}
                                </span>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}
