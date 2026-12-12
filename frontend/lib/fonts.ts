// Fonttien hallinta editoreille:
// - paikallisesti asennetut fontit tunnistetaan automaattisesti (Local Font Access API, joissa tuettu)
// - fallbackina kuratoitu lista yleisistä järjestelmäfonteista
// - Google Fonts -lisäys: fontti ladataan fonts.googleapis.comista ja muistetaan paikallisesti

const CUSTOM_FONTS_KEY = "knowvera-custom-fonts";

export const CURATED_SYSTEM_FONTS = [
    "Arial",
    "Calibri",
    "Cambria",
    "Consolas",
    "Courier New",
    "Georgia",
    "Impact",
    "Lucida Console",
    "Palatino Linotype",
    "Segoe UI",
    "Tahoma",
    "Times New Roman",
    "Trebuchet MS",
    "Verdana",
    "Helvetica",
    "Garamond",
    "Comic Sans MS",
    "Meiryo",
    "Malgun Gothic",
    "SimSun",
    "PMingLiU",
    "MS Gothic",
];

export function getCustomFonts(): string[] {
    try {
        const raw = localStorage.getItem(CUSTOM_FONTS_KEY);
        const parsed = raw ? (JSON.parse(raw) as unknown) : [];
        return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
    } catch {
        return [];
    }
}

export function rememberCustomFont(family: string): string[] {
    const list = [...new Set([...getCustomFonts(), family])];
    try {
        localStorage.setItem(CUSTOM_FONTS_KEY, JSON.stringify(list));
    } catch {
        // Selain voi estää localStorage-tallennuksen (yksityinen tila) — lista toimii silti istunnon ajan.
    }
    return list;
}

// Lataa Google Fontin perheen (esim. "Roboto" tai "Open Sans") ja palauttaa onnistuiko lataus.
export async function loadGoogleFont(family: string): Promise<boolean> {
    const name = family.trim();
    if (!name || !/^[\p{L}\p{N} _-]+$/u.test(name)) return false;
    const href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(name).replace(/%20/g, "+")}&display=swap`;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
    try {
        await document.fonts.load(`16px "${name}"`);
        return document.fonts.check(`16px "${name}"`);
    } catch {
        return false;
    }
}

// Lataa aiemmin lisätyt Google-fontit uudelleen käyttöön.
export async function preloadCustomFonts(): Promise<string[]> {
    const customs = getCustomFonts();
    for (const family of customs) {
        try {
            await loadGoogleFont(family);
        } catch {
            // Yksittäisen fontin latausvirhe ei estä muita.
        }
    }
    return customs;
}

// Tunnistaa koneelle paikallisesti asennetut fontit Local Font Access API:lla (Chrome/Edge).
// Palauttaa tyhjän listan, jos API ei ole tuettu tai käyttöoikeutta ei myönnetä.
export async function loadLocalSystemFonts(): Promise<string[]> {
    try {
        const w = window as unknown as {
            queryLocalFonts?: () => Promise<Array<{ family: string }>>;
        };
        if (typeof w.queryLocalFonts !== "function") return [];
        const fonts = await w.queryLocalFonts();
        return [...new Set(fonts.map((f) => f.family))].sort((a, b) => a.localeCompare(b));
    } catch {
        return [];
    }
}
