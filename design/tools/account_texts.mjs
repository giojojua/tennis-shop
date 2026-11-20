// Prints the account texts of src/lib/i18n.ts as JSON for auth_boards.py; "{{x}}" stands in for a name or a date.
// Run: node design/tools/account_texts.mjs > account.json   (Node 22.18+ reads the TypeScript file directly)
import { dict } from "../../src/lib/i18n.ts";

const out = {};
for (const lang of ["en", "ka"]) {
  out[lang] = Object.fromEntries(Object.entries(dict[lang].account).map(([k, v]) => [k, typeof v === "function" ? v("{{x}}") : v]));
  out[lang].startShopping = dict[lang].cart.start; // the Orders screen's button
}
console.log(JSON.stringify(out, null, 1));
