import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const workspace = process.cwd();
const catalogPath = path.join(workspace, "src", "data", "brands.ts");
const reportPath = path.join(workspace, "scripts", "logo-discovery.json");
const userAgent = "BochazoLogoCatalog/1.0 (local development project)";

function loadBrands() {
  const source = fs.readFileSync(catalogPath, "utf8");
  const javascript = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
  }).outputText;
  const loadedModule = { exports: {} };

  new Function("exports", "require", "module", javascript)(
    loadedModule.exports,
    () => ({ brandLogoAssets: {} }),
    loadedModule,
  );

  return loadedModule.exports.brands;
}

function normalize(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/gi, "")
    .toLowerCase();
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { "User-Agent": userAgent },
  });

  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}: ${url}`);
  }

  return response.json();
}

async function searchEntities(name, language) {
  const params = new URLSearchParams({
    action: "wbsearchentities",
    search: name,
    language,
    uselang: "es",
    type: "item",
    limit: "10",
    format: "json",
    origin: "*",
  });
  const data = await fetchJson(`https://www.wikidata.org/w/api.php?${params}`);

  return data.search ?? [];
}

async function getEntities(ids) {
  if (ids.length === 0) return {};

  const params = new URLSearchParams({
    action: "wbgetentities",
    ids: ids.join("|"),
    props: "labels|aliases|descriptions|claims",
    languages: "es|en",
    languagefallback: "1",
    format: "json",
    origin: "*",
  });
  const data = await fetchJson(`https://www.wikidata.org/w/api.php?${params}`);

  return data.entities ?? {};
}

function entityText(entity) {
  return [
    entity.labels?.es?.value,
    entity.labels?.en?.value,
    entity.descriptions?.es?.value,
    entity.descriptions?.en?.value,
    ...(entity.aliases?.es ?? []).map((alias) => alias.value),
    ...(entity.aliases?.en ?? []).map((alias) => alias.value),
  ]
    .filter(Boolean)
    .join(" ");
}

function scoreEntity(brand, entity) {
  const labels = [entity.labels?.es?.value, entity.labels?.en?.value].filter(
    Boolean,
  );
  const aliases = [
    ...(entity.aliases?.es ?? []).map((alias) => alias.value),
    ...(entity.aliases?.en ?? []).map((alias) => alias.value),
  ];
  const normalizedName = normalize(brand.name);
  const text = entityText(entity).toLowerCase();
  let score = 0;

  if (labels.some((label) => normalize(label) === normalizedName)) score += 10;
  if (aliases.some((alias) => normalize(alias) === normalizedName)) score += 6;
  if (/argentin|buenos aires/.test(text)) score += 7;
  if (entity.claims?.P17?.some((claim) => claim.mainsnak?.datavalue?.value?.id === "Q414")) {
    score += 6;
  }

  const categoryWords = brand.category
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word.length > 3);
  if (categoryWords.some((word) => text.includes(word))) score += 2;

  return score;
}

function getLogoFiles(entity) {
  return (entity.claims?.P154 ?? [])
    .map((claim) => claim.mainsnak?.datavalue?.value)
    .filter((value) => typeof value === "string");
}

async function discoverBrand(brand) {
  const searchResults = [
    ...(await searchEntities(brand.name, "es")),
    ...(await searchEntities(brand.name, "en")),
  ];
  const ids = [...new Set(searchResults.map((result) => result.id))].slice(0, 20);
  const entities = await getEntities(ids);
  const candidates = Object.values(entities)
    .map((entity) => ({
      entityId: entity.id,
      label: entity.labels?.es?.value ?? entity.labels?.en?.value ?? "",
      description:
        entity.descriptions?.es?.value ?? entity.descriptions?.en?.value ?? "",
      score: scoreEntity(brand, entity),
      files: getLogoFiles(entity),
    }))
    .filter((candidate) => candidate.files.length > 0)
    .sort((left, right) => right.score - left.score);

  return {
    id: brand.id,
    name: brand.name,
    category: brand.category,
    selected: candidates[0] ?? null,
    candidates: candidates.slice(0, 5),
  };
}

const brands = loadBrands();
const report = [];

for (const [index, brand] of brands.entries()) {
  try {
    report.push(await discoverBrand(brand));
  } catch (error) {
    report.push({
      id: brand.id,
      name: brand.name,
      category: brand.category,
      selected: null,
      candidates: [],
      error: error instanceof Error ? error.message : String(error),
    });
  }

  process.stdout.write(`\r${index + 1}/${brands.length} ${brand.name}                    `);
}

fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
process.stdout.write(`\nReporte guardado en ${reportPath}\n`);
