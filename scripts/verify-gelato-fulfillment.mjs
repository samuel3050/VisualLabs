// Automated verification: every GELATO_SKU in constants.ts must be a valid,
// fulfillable Gelato catalog product. Submits one DRAFT order (no charge) with
// all 20 variants and reports the resolved product name + price for each.
//
// Usage: node scripts/verify-gelato-fulfillment.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Load env
const env = Object.fromEntries(
  readFileSync(join(root, ".env.local"), "utf8")
    .split("\n")
    .filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    })
);
const KEY = env.GELATO_API_KEY;

// Extract all productUid string literals from GELATO_SKUS in constants.ts
const constants = readFileSync(join(root, "src/lib/constants.ts"), "utf8");
const skusBlock = constants.slice(
  constants.indexOf("GELATO_SKUS"),
  constants.indexOf("VARIANT_PRICES")
);
const uids = [...skusBlock.matchAll(/"((?:flat|framed)_[^"]+)"/g)].map((m) => m[1]);

console.log(`Found ${uids.length} product UIDs in constants.ts`);
if (uids.length !== 20) {
  console.error(`EXPECTED 20 UIDs, got ${uids.length} — aborting.`);
  process.exit(1);
}

const TEST_FILE =
  "https://cdn.shopify.com/s/files/1/0942/4443/8396/files/06518cac-230a-49d5-adfa-5f4765ca790d.jpg?v=1779440663";

const body = {
  orderType: "draft",
  orderReferenceId: `visuallabs-verify-all-${Date.now()}`,
  customerReferenceId: "verify@visuallabs.test",
  currency: "EUR",
  items: uids.map((productUid, idx) => ({
    itemReferenceId: `item-${idx}`,
    productUid,
    quantity: 1,
    files: [{ type: "default", url: TEST_FILE }],
  })),
  shippingAddress: {
    firstName: "Test",
    lastName: "Kunde",
    addressLine1: "Teststrasse 1",
    city: "Wien",
    postCode: "1010",
    country: "AT",
    email: "verify@visuallabs.test",
  },
};

const res = await fetch("https://order.gelatoapis.com/v4/orders", {
  method: "POST",
  headers: { "Content-Type": "application/json", "X-API-KEY": KEY },
  body: JSON.stringify(body),
});

const text = await res.text();
if (!res.ok) {
  console.error(`HTTP ${res.status}\n${text.slice(0, 1500)}`);
  process.exit(1);
}

const data = JSON.parse(text);
console.log(`\nDraft order ${data.id} — status: ${data.fulfillmentStatus}\n`);
let ok = 0;
for (const item of data.items) {
  const priced = item.price != null;
  if (priced) ok++;
  console.log(
    `${priced ? "OK " : "ERR"}  €${String(item.price ?? "—").padStart(6)}  ${item.productName ?? "?"}  [${item.productUid.slice(0, 50)}…]`
  );
}
console.log(`\n${ok}/${data.items.length} variants priced & fulfillable.`);

// Clean up the draft
await fetch(`https://order.gelatoapis.com/v4/orders/${data.id}`, {
  method: "DELETE",
  headers: { "X-API-KEY": KEY },
}).then((r) => console.log(`Draft cleanup: HTTP ${r.status}`));

process.exit(ok === 20 ? 0 : 1);
