import fs from "node:fs/promises";
import fsSync from "node:fs";
import links from "../json/links.json" with { type: "json" };
import path from "node:path";

const OUTPUT_DIRECTORY = "./dist";
const OUTPUT_PATH = path.join(OUTPUT_DIRECTORY, "_redirects");

const modifiedLinks: Array<(typeof links)[number]> = [];

for (const link of links) {
    // oxlint-disable-next-line no-continue
    if (link.source === "/") continue;

    if (link.source.endsWith("/")) {
        modifiedLinks.push({
            code: link.code,
            destination: link.destination,
            // oxlint-disable-next-line no-magic-numbers
            source: link.source.slice(0, -1)
        });
    } else {
        modifiedLinks.push({
            code: link.code,
            destination: link.destination,
            source: `${link.source}/`
        });
    }
}

links.push(...modifiedLinks);

const main = async (): Promise<void> => {
    const redirects = links.map((link) => `${link.source} ${link.destination} ${String(link.code)}`);
    const redirectsString = `${redirects.join("\n")}\n`;

    if (!fsSync.existsSync(OUTPUT_DIRECTORY)) {
        await fs.mkdir(OUTPUT_DIRECTORY);
    }

    await fs.writeFile(OUTPUT_PATH, redirectsString);
};

void main();
