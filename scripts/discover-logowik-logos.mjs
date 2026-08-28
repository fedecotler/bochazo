import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const workspace = process.cwd();
const catalogPath = path.join(workspace, "src", "data", "brands.ts");
const reportPath = path.join(workspace, "scripts", "logowik-logo-discovery.json");
const userAgent = "Mozilla/5.0 (compatible; BochazoLogoCatalog/1.0)";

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
    .replaceAll("&amp;", "&")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\b(logo|vector|png|svg|free|download)\b/gi, "")
    .replace(/[^a-z0-9]/gi, "")
    .toLowerCase();
}

async function fetchText(url) {
  const response = await fetch(url, { headers: { "User-Agent": userAgent } });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  return response.text();
}

async function discover(brand) {
  const html = await fetchText(
    `https://logowik.com/search?q=${encodeURIComponent(brand.name)}`,
  );
  const matches = [
    ...html.matchAll(
      /<a\s+title="([^"]+)"[^>]+href="(https:\/\/logowik\.com\/[^"]+\.html)"/gi,
    ),
  ];
  const candidates = [
    ...new Map(
      matches.map((match) => [match[2], { title: match[1], source: match[2] }]),
    ).values(),
  ];
  const normalizedBrand = normalize(brand.name);
  const exact = candidates.find(
    (candidate) => normalize(candidate.title) === normalizedBrand,
  );

  return {
    id: brand.id,
    name: brand.name,
    category: brand.category,
    selected: exact ?? null,
    candidates: candidates.slice(0, 10),
  };
}

async function worker(queue, report) {
  while (queue.length > 0) {
    const brand = queue.shift();
    if (!brand) return;

    try {
      report.push(await discover(brand));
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

    process.stdout.write(`\r${report.length}/150 ${brand.name}                    `);
  }
}

const brands = loadBrands();
const queue = [...brands];
const report = [];
await Promise.all(Array.from({ length: 6 }, () => worker(queue, report)));
report.sort(
  (left, right) =>
    brands.findIndex((brand) => brand.id === left.id) -
    brands.findIndex((brand) => brand.id === right.id),
);
fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
process.stdout.write(`\nReporte guardado en ${reportPath}\n`);
