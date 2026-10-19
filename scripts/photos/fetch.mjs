// Saves each brand site's product catalogue to scripts/photos/cache/<source>.json.
// Runs in GitHub Actions (brand sites are reachable there). Usage: node scripts/photos/fetch.mjs [source…]
import { writeJson } from "./lib.mjs";

const all = ["wilson"];
for (const name of process.argv.slice(2).length ? process.argv.slice(2) : all) {
  const { fetchCatalogue } = await import(`./sources/${name}.mjs`);
  try {
    const items = await fetchCatalogue();
    writeJson(`scripts/photos/cache/${name}.json`, items);
    console.log(`${name}: ${items.length} products`);
  } catch (e) {
    console.log(`${name}: failed: ${e.message}`);
    process.exitCode = 1;
  }
}
