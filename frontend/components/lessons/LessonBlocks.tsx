// Lohkorenderöijä. Backend palauttaa lohkot valmiiksi järjestettynä,
// joten komponentti käy listan läpi ja valitsee jokaiselle tyypille
// oman renderöintitavan. Tuntematon tyyppi ohitetaan tuotannossa.
// Muotoilukentät (värit, fontti, kohdistus, tehosteet) tulevat editorista.

import type { CSSProperties } from "react";

import { Callout } from "@/components/ui/Callout";
import { TranslatedText } from "@/components/ui/TranslatedText";
import { FormattedText } from "@/lib/formatText";
import type { ContentBlock } from "@/lib/types";

type LessonBlocksProps = {
    blocks: ContentBlock[];
};

const FONT_SIZES: Record<string, string> = { s: "0.875em", m: "1em", l: "1.2em" };

function blockStyle(block: ContentBlock): CSSProperties {
    const decorations = [block.underline ? "underline" : "", block.strike ? "line-through" : ""]
        .filter(Boolean)
        .join(" ");
    return {
        color: block.color,
        backgroundColor: block.bg,
        fontFamily: block.font_family,
        fontSize: block.font_size ? FONT_SIZES[block.font_size] : undefined,
        textAlign: block.align as CSSProperties["textAlign"],
        fontWeight: block.bold ? 700 : undefined,
        fontStyle: block.italic ? "italic" : undefined,
        textDecoration: decorations || undefined,
        marginLeft: block.indent ? block.indent * 28 : undefined,
    };
}

function videoEmbedUrl(url: string): string {
    const yt = url.match(/[?&]v=([\w-]{6,})/) || url.match(/youtu\.be\/([\w-]{6,})/) || url.match(/youtube\.com\/shorts\/([\w-]{6,})/);
    if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
    const vm = url.match(/vimeo\.com\/(\d+)/);
    if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
    return url;
}

export function LessonBlocks({ blocks }: LessonBlocksProps) {
    return (
        <div className="space-y-5">
            {blocks.map((block) => (
                <LessonBlock key={block.id} block={block} />
            ))}
        </div>
    );
}

function LessonBlock({ block }: { block: ContentBlock }) {
    const style = blockStyle(block);

    switch (block.type) {
        case "heading": {
            // Oppitunnin otsikko on h1, joten lohkoissa käytetään turvallisesti h2–h4-tasoa.
            const level = Math.min(4, Math.max(1, block.level ?? 2));
            const Heading = (`h${level}`) as "h2" | "h3" | "h4";
            const headingClass =
                level <= 2
                    ? "mt-8 text-2xl font-bold tracking-tight text-foreground"
                    : level === 3
                      ? "mt-6 text-lg font-semibold text-foreground"
                      : "mt-5 text-base font-semibold text-foreground";

            return (
                <Heading className={headingClass} style={style}>
                    <FormattedText text={block.text} />
                </Heading>
            );
        }

        case "paragraph":
            return (
                <p className="whitespace-pre-line text-base leading-relaxed text-foreground" style={style}>
                    <FormattedText text={block.text} />
                </p>
            );

        case "table": {
            // Taulukko vaatii sekä otsikot että rivit. Puutteellinen
            // lohko ohitetaan, jotta sivu ei kaadu.
            if (!block.headers || !block.rows) {
                return null;
            }

            return (
                <div className="overflow-x-auto rounded-lg border border-border" style={style}>
                    <table className="min-w-full divide-y divide-border text-sm">
                        <thead className="bg-surface">
                            <tr>
                                {block.headers.map((header, index) => (
                                    <th
                                        key={index}
                                        scope="col"
                                        className="px-3 py-2 text-left font-semibold text-foreground"
                                    >
                                        <FormattedText text={header} />
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {block.rows.map((row, rowIndex) => (
                                <tr key={rowIndex}>
                                    {row.map((cell, cellIndex) => (
                                        <td
                                            key={cellIndex}
                                            className="px-3 py-2 align-top text-foreground"
                                        >
                                            <FormattedText text={cell} />
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            );
        }

        case "callout": {
            if (!block.text) {
                return null;
            }

            // Myös tuntematon variantti pudotetaan turvallisesti info-tyyliin.
            const variant =
                block.variant === "tip" || block.variant === "warning"
                    ? block.variant
                    : "info";

            return (
                <div style={style}>
                    <Callout variant={variant} title={block.title}>
                        <FormattedText text={block.text} />
                    </Callout>
                </div>
            );
        }

        case "bulletList":
        case "numberedList": {
            if (!block.items || block.items.length === 0) {
                return null;
            }
            const items = block.items.map((item, index) => (
                <li key={index}>
                    <FormattedText text={item} />
                </li>
            ));
            return block.type === "bulletList" ? (
                <ul className="list-disc space-y-1 pl-6 leading-relaxed" style={style}>
                    {items}
                </ul>
            ) : (
                <ol className="list-decimal space-y-1 pl-6 leading-relaxed" style={style}>
                    {items}
                </ol>
            );
        }

        case "image": {
            if (!block.url) {
                return null;
            }
            return (
                <figure style={style}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- kurssisisällön kuva URL-osoitteesta */}
                    <img src={block.url} alt={block.alt ?? ""} className="w-full rounded-lg" />
                    {block.text && (
                        <figcaption className="mt-1 text-center text-sm text-muted">
                            <FormattedText text={block.text} />
                        </figcaption>
                    )}
                </figure>
            );
        }

        case "video": {
            if (!block.url) {
                return null;
            }
            return (
                <figure style={style}>
                    <iframe
                        title={block.alt || "Video"}
                        src={videoEmbedUrl(block.url)}
                        className="aspect-video w-full rounded-lg"
                        allowFullScreen
                    />
                    {block.text && (
                        <figcaption className="mt-1 text-center text-sm text-muted">
                            <FormattedText text={block.text} />
                        </figcaption>
                    )}
                </figure>
            );
        }

        case "link": {
            if (!block.url && !block.text) {
                return null;
            }
            return (
                <p style={style}>
                    <a href={block.url || "#"} className="text-blue-700 underline dark:text-blue-400">
                        <FormattedText text={block.text || block.url} />
                    </a>
                </p>
            );
        }

        default:
            // Tuotannossa tuntematon lohko ohitetaan. Kehityksessä siitä
            // näytetään pieni huomautus, jotta uusi lohkotyyppi huomataan.
            if (process.env.NODE_ENV === "production") {
                return null;
            }

            return (
                <p className="rounded-md border border-dashed border-border px-3 py-2 text-xs text-muted">
                    <TranslatedText translationKey="unknownBlockNotice" />:{" "}
                    {String(block.type)}
                </p>
            );
    }
}
