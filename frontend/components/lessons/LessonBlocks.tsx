// Lohkorenderöijä. Backend palauttaa lohkot valmiiksi järjestettynä,
// joten komponentti käy listan läpi ja valitsee jokaiselle tyypille
// oman renderöintitavan. Tuntematon tyyppi ohitetaan tuotannossa.

import { Callout } from "@/components/ui/Callout";
import { TranslatedText } from "@/components/ui/TranslatedText";
import type { ContentBlock } from "@/lib/types";

type LessonBlocksProps = {
    blocks: ContentBlock[];
};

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
    switch (block.type) {
        case "heading": {
            // Oppitunnin otsikko on h1, joten lohkoissa käytetään
            // turvallisesti h2- tai h3-tasoa.
            const Heading = block.level === 3 ? "h3" : "h2";

            return (
                <Heading
                    className={
                        block.level === 3
                            ? "mt-6 text-lg font-semibold text-foreground"
                            : "mt-8 text-2xl font-bold tracking-tight text-foreground"
                    }
                >
                    {block.text}
                </Heading>
            );
        }

        case "paragraph":
            return (
                <p className="whitespace-pre-line text-base leading-relaxed text-foreground">
                    {block.text}
                </p>
            );

        case "table": {
            // Taulukko vaatii sekä otsikot että rivit. Puutteellinen
            // lohko ohitetaan, jotta sivu ei kaadu.
            if (!block.headers || !block.rows) {
                return null;
            }

            return (
                <div className="overflow-x-auto rounded-lg border border-border">
                    <table className="min-w-full divide-y divide-border text-sm">
                        <thead className="bg-surface">
                            <tr>
                                {block.headers.map((header, index) => (
                                    <th
                                        key={index}
                                        scope="col"
                                        className="px-3 py-2 text-left font-semibold text-foreground"
                                    >
                                        {header}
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
                                            {cell}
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
                <Callout variant={variant} title={block.title}>
                    {block.text}
                </Callout>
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
