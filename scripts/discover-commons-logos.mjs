import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const workspace = process.cwd();
const catalogPath = path.join(workspace, "src", "data", "brands.ts");
const reportPath = path.join(workspace, "scripts", "commons-logo-discovery.json");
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

function words(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 1 && !["de", "del", "la", "el"].includes(word));
}

async function fetchJson(url) {
  for (const delay of [0, 5000, 15000, 30000]) {
    if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));

    const response = await fetch(url, { headers: { "User-Agent": userAgent } });
    if (response.ok) return response.json();
    if (response.status !== 429) {
      throw new Error(`${response.status} ${response.statusText}`);
    }
  }

  throw new Error("429 Too Many Requests after retries");
}

async function searchFiles(query) {
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: query,
    gsrnamespace: "6",
    gsrlimit: "15",
    prop: "imageinfo",
    iiprop: "url|mime|size|extmetadata",
    format: "json",
    formatversion: "2",
    origin: "*",
  });
  const data = await fetchJson(`https://commons.wikimedia.org/w/api.php?${params}`);
  return data.query?.pages ?? [];
}

function scoreFile(brand, page) {
  const title = page.title.replace(/^File:/, "").replace(/\.[^.]+$/, "");
  const titleNormalized = normalize(title);
  const brandNormalized = normalize(brand.name);
  const titleWords = words(title);
  const brandWords = words(brand.name);
  const metadata = page.imageinfo?.[0]?.extmetadata ?? {};
  const context = [
    title,
    metadata.ImageDescription?.value,
    metadata.ObjectName?.value,
    metadata.Categories?.value,
  ]
    .filter(Boolean)
    .join(" ")
    .replace(/<[^>]*>/g, " ")
    .toLowerCase();
  let score = 0;

  if (titleNormalized.includes(brandNormalized)) score += 14;
  if (brandWords.every((word) => titleWords.some((titleWord) => titleWord === word))) score += 8;
  if (/logo|logotipo|wordmark|marca/.test(title.toLowerCase())) score += 5;
  if (/argentin/.test(context)) score += 4;
  if ((page.imageinfo?.[0]?.mime ?? "") === "image/svg+xml") score += 3;
  if (/old|antigu|historic|195\d|196\d|197\d|198\d|199\d|200\d/.test(context)) score -= 5;
  if (/football|fútbol|club|municipal|bandera|flag|estación/.test(context)) score -= 6;

  return score;
}

async function discoverBrand(brand) {
  const found = await searchFiles(`${brand.name} logo`);
  const unique = [...new Map(found.map((page) => [page.pageid, page])).values()];
  const candidates = unique
    .map((page) => {
      const info = page.imageinfo?.[0];
      return {
        title: page.title,
        score: scoreFile(brand, page),
        mime: info?.mime ?? null,
        width: info?.width ?? null,
        height: info?.height ?? null,
        url: info?.url ?? null,
        source: info?.descriptionurl ?? null,
        description: (info?.extmetadata?.ImageDescription?.value ?? "")
          .replace(/<[^>]*>/g, " ")
          .replace(/\s+/g, " ")
          .trim(),
      };
    })
    .filter((candidate) => candidate.url && candidate.source)
    .sort((left, right) => right.score - left.score);

  return {
    id: brand.id,
    name: brand.name,
    category: brand.category,
    candidates: candidates.slice(0, 8),
  };
}

const brands = loadBrands();
const previousReport = fs.existsSync(reportPath)
  ? JSON.parse(fs.readFileSync(reportPath, "utf8"))
  : [];
const report = [];

for (const [index, brand] of brands.entries()) {
  const previous = previousReport.find(
    (entry) => entry.id === brand.id && entry.candidates?.length > 0,
  );

  try {
    report.push(previous ?? (await discoverBrand(brand)));
  } catch (error) {
    report.push({
      id: brand.id,
      name: brand.name,
      category: brand.category,
      candidates: [],
      error: error instanceof Error ? error.message : String(error),
    });
  }
  process.stdout.write(`\r${index + 1}/${brands.length} ${brand.name}                    `);
  await new Promise((resolve) => setTimeout(resolve, 750));
}

fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
process.stdout.write(`\nReporte guardado en ${reportPath}\n`);
