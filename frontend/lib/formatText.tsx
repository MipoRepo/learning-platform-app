// Markdown-lite inline-muotoilu: **lihavointi**, *kursivointi*, ~~yliviivaus~~, `koodi`, [teksti](url).
// Renderöinti rakentaa React-elementtejä — raakaa HTML:ää ei koskaan sallita syötteestä.

import type { ReactNode } from "react";

const TOKEN_PATTERN =
    /(\*\*[^*]+\*\*|\*[^*\n]+\*|~~[^~]+\~~|`[^`]+`|\[[^\]]+\]\((?:https?:\/\/[^\s)]+|mailto:[^\s)]+|\/[^\s)]*|#[^\s)]*)\))/g;

function renderToken(part: string, key: number): ReactNode {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
        return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
        return <em key={key}>{part.slice(1, -1)}</em>;
    }
    if (part.startsWith("~~") && part.endsWith("~~") && part.length > 4) {
        return <s key={key}>{part.slice(2, -2)}</s>;
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
        return <code key={key}>{part.slice(1, -1)}</code>;
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
        return (
            <a key={key} href={link[2]} target="_blank" rel="noreferrer" className="underline">
                {link[1]}
            </a>
        );
    }
    return part;
}

export function FormattedText({ text }: { text?: string | null }) {
    if (!text) return null;
    const parts = text.split(TOKEN_PATTERN).filter((part) => part !== "");
    return <>{parts.map((part, index) => renderToken(part, index))}</>;
}

// Käärii valitun tekstijakson muotoilumerkeillä (työkalupainikkeet tekstialueelle).
export function wrapInlineSelection(
    value: string,
    start: number,
    end: number,
    before: string,
    after: string,
): { text: string; selStart: number; selEnd: number } {
    const selected = value.slice(start, end) || "teksti";
    const inserted = before + selected + after;
    return {
        text: value.slice(0, start) + inserted + value.slice(end),
        selStart: start + before.length,
        selEnd: start + before.length + selected.length,
    };
}
