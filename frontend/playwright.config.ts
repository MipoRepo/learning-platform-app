import { existsSync } from "node:fs";
import path from "node:path";

import { defineConfig, devices } from "@playwright/test";

// Valitaan Python-tulkki. Paikallisesti käytetään projektin venv-kansiota,
// CI:ssä järjestelmän Pythonia. Ympäristömuuttujalla voi ohittaa valinnan.
const isWindows = process.platform === "win32";
const venvPython = path.resolve(
    __dirname,
    isWindows ? "../venv/Scripts/python.exe" : "../venv/bin/python",
);
const pythonCommand =
    process.env.PYTHON_BIN ??
    (existsSync(venvPython)
        ? venvPython
        : isWindows
          ? "python"
          : "python3");

// E2E-testit käyttävät omaa datahakemistoa, jotta oikea progress.json
// ei muutu testiajon aikana.
const e2eDataDir = path.resolve(__dirname, "../.e2e-data");

export default defineConfig({
    testDir: "./tests",
    // Testit jakavat saman backend-instanssin ja datahakemiston.
    fullyParallel: false,
    forbidOnly: !!process.env.CI,
    // Paikallisesti epävakaa testi pitää nähdä heti, ei peittää uudelleenyrityksellä.
    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? 1 : undefined,
    reporter: [["html", { open: "never" }], ["list"]],
    timeout: 30_000,
    use: {
        baseURL: "http://localhost:3000",
        trace: "on-first-retry",
        screenshot: "only-on-failure",
        video: "retain-on-failure",
    },
    projects: [
        {
            name: "chromium",
            use: { ...devices["Desktop Chrome"] },
        },
    ],
    // Playwright käynnistää molemmat palvelimet ja sammuttaa ne ajon jälkeen.
    webServer: [
        {
            command: `"${pythonCommand}" -m uvicorn main:app --host localhost --port 8100`,
            cwd: path.resolve(__dirname, "../backend"),
            url: "http://localhost:8100/api/health",
            reuseExistingServer: !process.env.CI,
            timeout: 60_000,
            env: {
                LEARNING_PLATFORM_DATA_DIR: e2eDataDir,
            },
        },
        {
            command: "npm run dev",
            url: "http://localhost:3000",
            reuseExistingServer: !process.env.CI,
            timeout: 120_000,
            env: {
                NEXT_PUBLIC_API_BASE_URL: "http://localhost:8100",
            },
        },
    ],
});
