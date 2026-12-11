"use client";

// Yläpalkki sisältää sovelluksen nimen, päänavigaation, kielivalitsimen,
// teemakytkimen ja mobiilivalikon. Komponentti on asiakaskomponentti,
// koska se käyttää kielikontekstia.

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useLanguage } from "@/contexts/LanguageProvider";
import { LanguageToggle } from "./LanguageToggle";
import { MobileMenu } from "./MobileMenu";
import { ThemeToggle } from "./ThemeToggle";

type AuthMode = "login" | "signup";

export function AppHeader() {
    const { t } = useLanguage();
    const router = useRouter();
    const [authMode, setAuthMode] = useState<AuthMode | null>(null);

    return (
        <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
            <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
                <Link
                    href="/"
                    aria-label={t("appName")}
                    className="flex min-w-0 items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                    <Image
                        src="/images/logo.png"
                        alt=""
                        width={628}
                        height={382}
                        className="h-10 w-auto object-contain"
                    />
                </Link>

                <div className="flex items-center gap-1">
                    <LanguageToggle />
                    <ThemeToggle />
                    <div className="hidden items-center gap-1 md:flex">
                        <button
                            type="button"
                            onClick={() => setAuthMode("login")}
                            className="rounded-md px-2 py-1 text-xs font-semibold text-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                            {t("signIn")}
                        </button>
                        <button
                            type="button"
                            onClick={() => setAuthMode("signup")}
                            className="rounded-md bg-accent px-2 py-1 text-xs font-semibold text-accent-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                            {t("createAccount")}
                        </button>
                    </div>
                    <MobileMenu onAuthSelect={(mode) => setAuthMode(mode)} />
                </div>
            </div>

            {authMode && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    role="presentation"
                    onClick={() => setAuthMode(null)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="header-auth-heading"
                        className="w-full max-w-sm rounded-2xl border border-border bg-background p-6 shadow-lg"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="mb-1 flex items-start justify-between">
                            <h2 id="header-auth-heading" className="text-xl font-bold text-foreground">
                                {authMode === "login" ? t("loginTitle") : t("createAccount")}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setAuthMode(null)}
                                className="rounded-md px-2 py-1 text-muted hover:bg-surface hover:text-foreground"
                                aria-label={t("loginCancel")}
                            >
                                ✕
                            </button>
                        </div>
                        <p className="mb-4 text-sm leading-relaxed text-muted">{t("loginDemoNote")}</p>
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                router.push("/luo-kurssi");
                            }}
                        >
                            {authMode === "signup" && (
                                <>
                                    <label htmlFor="header-auth-name" className="mb-1 block text-sm font-medium text-foreground">
                                        {t("demoName")}
                                    </label>
                                    <input
                                        id="header-auth-name"
                                        type="text"
                                        defaultValue="Demo Käyttäjä"
                                        autoComplete="name"
                                        className="mb-4 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
                                    />
                                </>
                            )}
                            <label htmlFor="header-auth-username" className="mb-1 block text-sm font-medium text-foreground">
                                {t("loginUsername")}
                            </label>
                            <input
                                id="header-auth-username"
                                type="text"
                                defaultValue="demo@knowvera.com"
                                autoComplete="username"
                                className="mb-4 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
                            />
                            <label htmlFor="header-auth-password" className="mb-1 block text-sm font-medium text-foreground">
                                {t("loginPassword")}
                            </label>
                            <input
                                id="header-auth-password"
                                type="password"
                                defaultValue="demodemo1"
                                autoComplete="current-password"
                                className="mb-5 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
                            />
                            <div className="flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setAuthMode(null)}
                                    className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-surface"
                                >
                                    {t("loginCancel")}
                                </button>
                                <button
                                    type="submit"
                                    className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:opacity-90"
                                >
                                    {authMode === "login" ? t("loginButton") : t("createAccount")}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </header>
    );
}
