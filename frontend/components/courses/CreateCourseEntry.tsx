"use client";

// Etusivun "Luo kurssi" -moduuli. Moduulista aukeaa demo-kirjautumisikkuna,
// jossa käyttäjätunnus ja salasana ovat valmiina täytettyinä. Varsinaista
// tunnistautumista ei tapahdu: Kirjaudu vie suoraan kurssin luonnin
// pääsivulle (/luo-kurssi), jossa on luonnin esittely ja hallintademo.
import { useState } from "react";
import { useRouter } from "next/navigation";

import { useLanguage } from "@/contexts/LanguageProvider";
import { Button } from "@/components/ui/Button";

export function CreateCourseEntry() {
    const { t } = useLanguage();
    const router = useRouter();
    const [loginOpen, setLoginOpen] = useState(false);

    return (
        <section
            className="mt-14 rounded-2xl border border-border bg-surface p-8 shadow-sm"
            aria-labelledby="create-course-heading"
        >
            <div className="flex flex-col gap-6 md:flex-row md:items-center">
                <div className="flex h-14 w-14 flex-none items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                    <svg
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.8}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-7 w-7"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                    >
                        <path d="M12 5v14M5 12h14" />
                    </svg>
                </div>
                <div className="flex-1">
                    <h2
                        id="create-course-heading"
                        className="text-2xl font-bold tracking-tight text-foreground"
                    >
                        {t("createCourseTitle")}
                    </h2>
                    <p className="mt-2 max-w-2xl leading-relaxed text-muted">
                        {t("createCourseText")}
                    </p>
                </div>
                <Button onClick={() => setLoginOpen(true)}>
                    {t("createCourseOpenButton")}
                </Button>
            </div>

            {loginOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    role="presentation"
                    onClick={() => setLoginOpen(false)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="login-heading"
                        className="w-full max-w-sm rounded-2xl bg-background p-6 shadow-lg"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="mb-1 flex items-start justify-between">
                            <h3
                                id="login-heading"
                                className="text-xl font-bold text-foreground"
                            >
                                {t("loginTitle")}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setLoginOpen(false)}
                                className="rounded-md px-2 py-1 text-muted hover:bg-surface hover:text-foreground"
                                aria-label={t("loginCancel")}
                            >
                                ✕
                            </button>
                        </div>
                        <p className="mb-4 text-sm leading-relaxed text-muted">
                            {t("loginDemoNote")}
                        </p>
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                router.push("/luo-kurssi");
                            }}
                        >
                            <label
                                htmlFor="demo-username"
                                className="mb-1 block text-sm font-medium text-foreground"
                            >
                                {t("loginUsername")}
                            </label>
                            <input
                                id="demo-username"
                                type="text"
                                defaultValue="demo@knowvera.com"
                                autoComplete="username"
                                className="mb-4 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
                            />
                            <label
                                htmlFor="demo-password"
                                className="mb-1 block text-sm font-medium text-foreground"
                            >
                                {t("loginPassword")}
                            </label>
                            {/* Salasana näkyy demoarvona peitettynä tähtinä: ********* */}
                            <input
                                id="demo-password"
                                type="password"
                                defaultValue="demodemo1"
                                autoComplete="current-password"
                                className="mb-5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
                            />
                            <div className="flex justify-end gap-2">
                                <Button
                                    variant="secondary"
                                    onClick={() => setLoginOpen(false)}
                                >
                                    {t("loginCancel")}
                                </Button>
                                <Button type="submit">{t("loginButton")}</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    );
}
