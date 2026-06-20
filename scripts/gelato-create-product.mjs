// VISUALLABS — Gelato "create product from template" automation.
//
// Creates a complete Gelato store product (ALL template variants: framed +
// unframed, every size, with mockups + prices) from a single design, via the
// Ecommerce API "create from template" endpoint, and publishes it to the
// connected store (e.g. Shopify). No per-size or "Expand" handling needed —
// the master template already defines every variant; this script only maps the
// design onto each variant's image placeholder.
//
// Flow per design:
//   1. Upload the local design to Supabase Storage (public bucket) → public URL.
//      (The repo already hosts print files this way; Gelato downloads the file
//      from that URL. If --design is already an https URL it is passed through.)
//   2. GET /templates/{templateId}        → variants + image-placeholder names.
//   3. POST /stores/{storeId}/products:create-from-template
//        { templateId, title, description, isVisibleInTheOnlineStore,
//          variants:[ { templateVariantId, imagePlaceholders:[{name,fileUrl}] } ] }
//   4. (optional) Poll the product until it finished publishing.
//
// API: https://ecommerce.gelatoapis.com/v1 — auth via "X-API-KEY" header.
//
// ── Usage ──────────────────────────────────────────────────────────────────
//   Single:
//     node scripts/gelato-create-product.mjs \
//       --design ./designs/sunset.png --title "Sunset" --description "..."
//
//   Batch (one product per file in the folder):
//     node scripts/gelato-create-product.mjs --batch ./designs
//
//   Preview the exact request body without sending (still reads the template):
//     node scripts/gelato-create-product.mjs --design ./x.png --title "X" --dry-run
//
//   Offline self-test of the body builder (no env, no network):
//     node scripts/gelato-create-product.mjs --self-test
//
// Flags: --description <t> --draft (create hidden) --wait (poll until published)
//        --tags a,b,c --template <id> --bucket <name> --prefix <path>
//        --fit <slice|meet> --delay <ms> (between batch items) --help
//
// Env (.env.local): GELATO_API_KEY, GELATO_STORE_ID, GELATO_TEMPLATE_ID,
//        NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
//        (optional) GELATO_DESIGNS_BUCKET=posters, GELATO_DESIGNS_PREFIX=designs

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, extname, basename } from "node:path";

const ECOMMERCE_API = "https://ecommerce.gelatoapis.com/v1";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const MIME = {
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".tif": "image/tiff",
  ".tiff": "image/tiff",
  ".webp": "image/webp",
};
const DESIGN_EXTENSIONS = Object.keys(MIME);

// ── small helpers ────────────────────────────────────────────────────────────

/** Structured, greppable log line — matches src/lib/gelato.ts gelatoLog(). */
function log(step, data = {}) {
  console.log(`[gelato] ${step} ${JSON.stringify(data)}`);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function isHttpUrl(s) {
  return typeof s === "string" && /^https?:\/\//i.test(s);
}

function mimeForExt(ext) {
  return MIME[ext.toLowerCase()] ?? "application/octet-stream";
}

/** Mirror of src/lib/utils.ts slugify(). */
function slugify(text) {
  return String(text)
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-")
    .replace(/^-+|-+$/g, "")
    .trim();
}

/** "sunset-city_02" → "Sunset City 02" (fallback title for batch files). */
function prettifyTitle(name) {
  return name
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Deterministic Supabase public URL — used for --dry-run (no upload). */
function publicUrl(env, bucket, key) {
  const base = (env.NEXT_PUBLIC_SUPABASE_URL || "https://YOUR-PROJECT.supabase.co").replace(/\/+$/, "");
  return `${base}/storage/v1/object/public/${bucket}/${key}`;
}

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("--")) args[key] = true;
      else { args[key] = next; i++; }
    } else {
      args._.push(a);
    }
  }
  return args;
}

// ── env ──────────────────────────────────────────────────────────────────────

const ENV_KEYS = [
  "GELATO_API_KEY",
  "GELATO_STORE_ID",
  "GELATO_TEMPLATE_ID",
  "NEXT_PUBLIC_SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "GELATO_DESIGNS_BUCKET",
  "GELATO_DESIGNS_PREFIX",
];

/** Read .env.local (gitignored) and overlay real process.env (process wins). */
function loadEnv() {
  const fileEnv = {};
  const path = join(ROOT, ".env.local");
  if (existsSync(path)) {
    for (const line of readFileSync(path, "utf8").split("\n")) {
      const t = line.trim();
      if (!t || t.startsWith("#") || !t.includes("=")) continue;
      const i = t.indexOf("=");
      let val = t.slice(i + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      fileEnv[t.slice(0, i).trim()] = val;
    }
  }
  const env = {};
  for (const k of ENV_KEYS) env[k] = process.env[k] ?? fileEnv[k];
  return env;
}

function requireEnv(env, keys) {
  const missing = keys.filter((k) => !env[k]);
  if (missing.length) {
    throw new Error(`Fehlende Umgebungsvariablen in .env.local: ${missing.join(", ")}`);
  }
}

// ── core: pure request-body builder (unit-testable, no I/O) ──────────────────

/**
 * Build the create-from-template request body by mapping ONE design URL onto
 * every image placeholder of every template variant (framed + unframed).
 *
 * Reads variant ids and placeholder names from the live template response, so
 * it adapts to whatever the template actually contains instead of hardcoding.
 *
 * @returns {{ body: object, summary: object }}
 */
export function buildCreateBody(template, opts) {
  const { title, description, fileUrl, isVisible = true, salesChannels, tags, fitMethod } = opts;

  if (!template || !template.id) {
    throw new Error("Template-Antwort ohne 'id' — unerwartetes Schema von GET /templates/{id}.");
  }
  if (!title) throw new Error("title fehlt.");
  if (!fileUrl) throw new Error("Keine Druckdatei-URL (fileUrl) zum Mappen vorhanden.");

  const templateVariants = Array.isArray(template.variants) ? template.variants : [];
  const placeholderNames = new Set();
  let skipped = 0;

  const variants = [];
  for (const v of templateVariants) {
    const templateVariantId = v.id ?? v.templateVariantId;
    const placeholders = Array.isArray(v.imagePlaceholders) ? v.imagePlaceholders : [];
    if (!templateVariantId || placeholders.length === 0) {
      skipped++;
      continue;
    }
    variants.push({
      templateVariantId,
      imagePlaceholders: placeholders.map((p) => {
        placeholderNames.add(p.name);
        const ph = { name: p.name, fileUrl };
        if (fitMethod) ph.fitMethod = fitMethod;
        return ph;
      }),
    });
  }

  if (variants.length === 0) {
    throw new Error(
      "Im Template wurden keine Varianten mit Bild-Platzhaltern gefunden — Design kann nicht gemappt werden."
    );
  }

  const body = {
    templateId: template.id,
    title,
    variants,
    isVisibleInTheOnlineStore: isVisible,
  };
  if (description) body.description = description;
  if (salesChannels && salesChannels.length) body.salesChannels = salesChannels;
  if (tags && tags.length) body.tags = tags;

  return {
    body,
    summary: {
      totalVariants: templateVariants.length,
      variantsWithArtwork: variants.length,
      variantsSkipped: skipped,
      placeholderNames: [...placeholderNames],
    },
  };
}

// ── Gelato / Supabase I/O ────────────────────────────────────────────────────

async function getTemplate(env, templateId) {
  const res = await fetch(`${ECOMMERCE_API}/templates/${templateId}`, {
    headers: { "X-API-KEY": env.GELATO_API_KEY },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`GET /templates/${templateId} → HTTP ${res.status}: ${text.slice(0, 400)}`);
  return JSON.parse(text);
}

async function createFromTemplate(env, body) {
  const res = await fetch(`${ECOMMERCE_API}/stores/${env.GELATO_STORE_ID}/products:create-from-template`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-API-KEY": env.GELATO_API_KEY },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`create-from-template → HTTP ${res.status}: ${text.slice(0, 500)}`);
  return JSON.parse(text);
}

/** Poll the product until it is no longer in a transient publishing state. */
async function pollProduct(env, productId, { tries = 12, delayMs = 5000 } = {}) {
  const PENDING = new Set(["created", "uploading", "publishing", "pending", undefined, null]);
  let status;
  for (let i = 0; i < tries; i++) {
    const res = await fetch(`${ECOMMERCE_API}/stores/${env.GELATO_STORE_ID}/products/${productId}`, {
      headers: { "X-API-KEY": env.GELATO_API_KEY },
    });
    if (res.ok) {
      const data = await res.json();
      status = data.status;
      log("product_status", { productId, status, attempt: i + 1 });
      if (!PENDING.has(status)) return status;
    }
    if (i < tries - 1) await sleep(delayMs);
  }
  return status;
}

async function uploadDesign(env, localPath, bucket, key) {
  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });
  const buffer = readFileSync(localPath);
  const contentType = mimeForExt(extname(localPath));
  const { error } = await supabase.storage.from(bucket).upload(key, buffer, { contentType, upsert: false });
  if (error) throw new Error(`Supabase-Upload (${key}): ${error.message}`);
  return supabase.storage.from(bucket).getPublicUrl(key).data.publicUrl;
}

// ── orchestration (one design → one product) ─────────────────────────────────

async function createProductForDesign(ctx, item) {
  const { env, template, opts } = ctx;
  log("product_start", { title: item.title, design: item.design });

  // 1. Resolve a public print-file URL.
  let fileUrl;
  if (isHttpUrl(item.design)) {
    fileUrl = item.design; // already public — pass through
    log("design_url_passthrough", { title: item.title, fileUrl });
  } else {
    if (!existsSync(item.design)) throw new Error(`Datei nicht gefunden: ${item.design}`);
    const ext = extname(item.design) || ".png";
    const key = `${opts.prefix}/${Date.now()}-${slugify(item.title) || "design"}${ext}`;
    if (opts.dryRun) {
      fileUrl = publicUrl(env, opts.bucket, key);
      log("design_upload_skipped_dry_run", { title: item.title, fileUrl });
    } else {
      fileUrl = await uploadDesign(env, item.design, opts.bucket, key);
      log("design_uploaded", { title: item.title, key, fileUrl });
    }
  }

  // 2. Build the exact request body from the live template.
  const { body, summary } = buildCreateBody(template, {
    title: item.title,
    description: item.description,
    fileUrl,
    isVisible: opts.isVisible,
    salesChannels: opts.salesChannels,
    tags: item.tags,
    fitMethod: opts.fitMethod,
  });
  log("body_built", { title: item.title, ...summary });

  // 3. Dry-run: show the body, don't send.
  if (opts.dryRun) {
    console.log(JSON.stringify(body, null, 2));
    return { design: item.design, title: item.title, ok: true, dryRun: true };
  }

  // 4. Create the product (all variants), published unless --draft.
  const product = await createFromTemplate(env, body);
  const productId = product.id ?? product.productId;
  log("product_created", { title: item.title, productId, status: product.status ?? "created" });

  // 5. Optionally wait for background publishing to finish.
  let status = product.status ?? "created";
  if (opts.wait) status = await pollProduct(env, productId);

  return { design: item.design, title: item.title, ok: true, productId, status };
}

// ── modes ────────────────────────────────────────────────────────────────────

function buildOpts(args, env) {
  return {
    dryRun: !!args["dry-run"],
    wait: !!args.wait,
    isVisible: !args.draft, // published by default; --draft creates it hidden
    salesChannels: args["sales-channels"] ? String(args["sales-channels"]).split(",").map((s) => s.trim()) : undefined,
    fitMethod: typeof args.fit === "string" ? args.fit : undefined,
    bucket: args.bucket || env.GELATO_DESIGNS_BUCKET || "posters",
    prefix: args.prefix || env.GELATO_DESIGNS_PREFIX || "designs",
    delayMs: args.delay ? Number(args.delay) : 1000,
  };
}

async function loadTemplate(env, args, opts) {
  const templateId = args.template || env.GELATO_TEMPLATE_ID;
  // Template read + create both need the key; create + poll also need the store.
  requireEnv(env, ["GELATO_API_KEY"]);
  if (!templateId) throw new Error("Keine templateId (GELATO_TEMPLATE_ID oder --template).");
  if (!opts.dryRun) requireEnv(env, ["GELATO_STORE_ID"]);

  const template = await getTemplate(env, templateId);
  const variantCount = Array.isArray(template.variants) ? template.variants.length : 0;
  const placeholderNames = [
    ...new Set((template.variants ?? []).flatMap((v) => (v.imagePlaceholders ?? []).map((p) => p.name))),
  ];
  log("template_loaded", {
    templateId: template.id,
    name: template.templateName ?? template.title,
    variantCount,
    placeholderNames,
  });
  if (placeholderNames.length === 0) {
    throw new Error("Template hat keine Bild-Platzhalter — es kann kein Design gemappt werden.");
  }
  return template;
}

/** Supabase creds are only needed when a local (non-URL) design must be uploaded. */
function ensureUploadEnv(env, opts, designs) {
  const needsUpload = !opts.dryRun && designs.some((d) => !isHttpUrl(d));
  if (needsUpload) requireEnv(env, ["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"]);
}

async function runSingle(env, args, opts) {
  const design = args.design;
  const title = args.title;
  if (!design || design === true) throw new Error("--design <pfad|url> fehlt.");
  if (!title || title === true) throw new Error("--title <text> fehlt.");

  ensureUploadEnv(env, opts, [design]);
  const template = await loadTemplate(env, args, opts);

  const item = {
    design,
    title,
    description: typeof args.description === "string" ? args.description : undefined,
    tags: args.tags ? String(args.tags).split(",").map((s) => s.trim()) : undefined,
  };
  const result = await createProductForDesign({ env, template, opts }, item);

  if (result.dryRun) log("done", { mode: "single", dryRun: true });
  else log("done", { mode: "single", productId: result.productId, status: result.status });
  return [result];
}

async function runBatch(env, args, opts) {
  const dir = args.batch;
  if (!dir || dir === true) throw new Error("--batch <ordner> fehlt.");
  if (!existsSync(dir)) throw new Error(`Ordner nicht gefunden: ${dir}`);

  const files = readdirSync(dir)
    .filter((f) => DESIGN_EXTENSIONS.includes(extname(f).toLowerCase()))
    .sort();
  if (files.length === 0) {
    throw new Error(`Keine Designs (${DESIGN_EXTENSIONS.join(", ")}) in ${dir}.`);
  }

  // Optional manifest.json: { "file.png": { title, description, tags:[] } }
  let manifest = {};
  const manifestPath = join(dir, "manifest.json");
  if (existsSync(manifestPath)) {
    manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    log("manifest_loaded", { entries: Object.keys(manifest).length });
  }

  ensureUploadEnv(env, opts, files.map((f) => join(dir, f)));
  const template = await loadTemplate(env, args, opts);

  log("batch_start", { dir, count: files.length });
  const results = [];
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const meta = manifest[file] ?? {};
    const item = {
      design: join(dir, file),
      title: meta.title || prettifyTitle(basename(file, extname(file))),
      description: meta.description ?? (typeof args.description === "string" ? args.description : undefined),
      tags: meta.tags ?? (args.tags ? String(args.tags).split(",").map((s) => s.trim()) : undefined),
    };
    try {
      results.push(await createProductForDesign({ env, template, opts }, item));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      log("product_error", { title: item.title, design: item.design, error: msg });
      results.push({ design: item.design, title: item.title, ok: false, error: msg });
    }
    if (i < files.length - 1 && !opts.dryRun) await sleep(opts.delayMs);
  }

  const ok = results.filter((r) => r.ok).length;
  const failed = results.filter((r) => !r.ok);
  log("batch_done", { total: results.length, ok, failed: failed.length });
  for (const r of results) {
    if (r.ok) console.log(`  OK   ${r.productId ?? "(dry-run)"}  ${r.title}`);
    else console.log(`  FAIL ${r.title} — ${r.error}`);
  }
  return results;
}

// ── offline self-test (no env, no network) ───────────────────────────────────

function selfTest() {
  // Sample mimicking GET /templates/{id} for a poster master template:
  // 4 sizes × {no-frame + 4 framed} plus edge cases (multi-placeholder, none).
  const sizes = ["A4", "A3", "A2", "A1"];
  const frames = ["no-frame", "white", "black", "wood", "dark-wood"];
  const variants = [];
  for (const size of sizes) {
    for (const frame of frames) {
      variants.push({
        id: `tv-${size}-${frame}`,
        title: `${size} / ${frame}`,
        productUid: `${frame === "no-frame" ? "flat" : "framed"}_${size}_...`,
        imagePlaceholders: [{ name: "ImageFront", printArea: "front", width: 2480, height: 3508 }],
      });
    }
  }
  // Edge cases:
  variants.push({
    id: "tv-multi",
    title: "two placeholders",
    imagePlaceholders: [{ name: "ImageFront" }, { name: "ImageBack" }],
  });
  variants.push({ id: "tv-none", title: "no placeholder", imagePlaceholders: [] });

  const template = { id: "tpl-test-123", templateName: "VISUALLABS Poster Master", variants };
  const FILE = "https://example-project.supabase.co/storage/v1/object/public/posters/designs/x.png";

  const { body, summary } = buildCreateBody(template, {
    title: "Self Test Poster",
    description: "desc",
    fileUrl: FILE,
    tags: ["test"],
  });

  const checks = [];
  const expectWithArt = sizes.length * frames.length + 1; // 20 single-placeholder + 1 multi
  checks.push(["templateId mapped", body.templateId === "tpl-test-123"]);
  checks.push(["published by default", body.isVisibleInTheOnlineStore === true]);
  checks.push([`variants with artwork = ${expectWithArt}`, summary.variantsWithArtwork === expectWithArt]);
  checks.push(["empty-placeholder variant skipped", summary.variantsSkipped === 1]);
  checks.push(["every variant has templateVariantId", body.variants.every((v) => !!v.templateVariantId)]);
  checks.push(["every placeholder has fileUrl", body.variants.every((v) => v.imagePlaceholders.every((p) => p.fileUrl === FILE && !!p.name))]);
  checks.push(["multi-placeholder variant kept both", body.variants.find((v) => v.templateVariantId === "tv-multi")?.imagePlaceholders.length === 2]);
  checks.push(["tags passed through", JSON.stringify(body.tags) === JSON.stringify(["test"])]);

  console.log("\nSample request body (first 2 variants):");
  console.log(JSON.stringify({ ...body, variants: body.variants.slice(0, 2) }, null, 2));
  console.log("\nSummary:", JSON.stringify(summary));
  console.log("\nChecks:");
  let allPass = true;
  for (const [name, pass] of checks) {
    console.log(`  ${pass ? "PASS" : "FAIL"}  ${name}`);
    if (!pass) allPass = false;
  }
  console.log(`\n${allPass ? "ALL CHECKS PASSED" : "SELF-TEST FAILED"}`);
  return allPass;
}

// ── usage ────────────────────────────────────────────────────────────────────

function printUsage() {
  console.log(`VISUALLABS · Gelato create-product-from-template

Single:
  node scripts/gelato-create-product.mjs --design ./designs/sunset.png --title "Sunset" [--description "..."]

Batch (one product per file in folder; optional manifest.json for titles):
  node scripts/gelato-create-product.mjs --batch ./designs

Preview body without sending (reads template, no create):
  node scripts/gelato-create-product.mjs --design ./x.png --title "X" --dry-run

Offline self-test (no env/network):
  node scripts/gelato-create-product.mjs --self-test

Flags:
  --description <t>   Product description
  --draft            Create hidden (default: published to the store)
  --wait             Poll until background publishing finishes
  --tags a,b,c       Product tags
  --template <id>    Override GELATO_TEMPLATE_ID
  --bucket <name>    Supabase bucket (default: posters)
  --prefix <path>    Key prefix in bucket (default: designs)
  --fit <slice|meet> Image fit method for placeholders
  --delay <ms>       Pause between batch items (default: 1000)

Env (.env.local): GELATO_API_KEY, GELATO_STORE_ID, GELATO_TEMPLATE_ID,
  NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY`);
}

// ── main ─────────────────────────────────────────────────────────────────────

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.help || args._.includes("help")) {
    printUsage();
    return 0;
  }
  if (args["self-test"]) {
    return selfTest() ? 0 : 1;
  }
  if (!args.design && !args.batch) {
    printUsage();
    throw new Error("Bitte --design <pfad|url> (single) oder --batch <ordner> angeben.");
  }

  const env = loadEnv();
  const opts = buildOpts(args, env);
  if (opts.dryRun) log("mode", { dryRun: true, note: "kein create/publish — nur Body-Vorschau" });

  const results = args.batch ? await runBatch(env, args, opts) : await runSingle(env, args, opts);
  return results.every((r) => r.ok) ? 0 : 1;
}

main()
  .then((code) => process.exit(code))
  .catch((err) => {
    log("fatal", { error: err instanceof Error ? err.message : String(err) });
    process.exit(1);
  });
