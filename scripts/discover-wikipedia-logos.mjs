import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const workspace = process.cwd();
const catalogPath = path.join(workspace, "src", "data", "brands.ts");
const reportPath = path.join(workspace, "scripts", "wikipedia-logo-discovery.json");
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

function chunk(items, size) {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size),
  );
}

async function queryPages(titles) {
  const params = new URLSearchParams({
    action: "query",
    prop: "pageimages|extracts",
    piprop: "original|name",
    exintro: "1",
    explaintext: "1",
    redirects: "1",
    titles: titles.join("|"),
    format: "json",
    formatversion: "2",
    origin: "*",
  });
  const response = await fetch(`https://es.wikipedia.org/w/api.php?${params}`, {
    headers: { "User-Agent": userAgent },
  });

  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }

  return response.json();
}

const brands = loadBrands();
const report = [];

for (const group of chunk(brands, 50)) {
  const data = await queryPages(group.map((brand) => brand.name));
  const titleMap = new Map(group.map((brand) => [brand.name, brand.name]));

  for (const normalized of data.query?.normalized ?? []) {
    const original = [...titleMap.entries()].find(([, value]) => value === normalized.from)?.[0];
    if (original) titleMap.set(original, normalized.to);
  }
  for (const redirect of data.query?.redirects ?? []) {
    const original = [...titleMap.entries()].find(([, value]) => value === redirect.from)?.[0];
    if (original) titleMap.set(original, redirect.to);
  }

  const pages = data.query?.pages ?? [];
  for (const brand of group) {
    const resolvedTitle = titleMap.get(brand.name) ?? brand.name;
    const page = pages.find((candidate) => candidate.title === resolvedTitle);
    const imageName = page?.pageimage ?? null;

    report.push({
      id: brand.id,
      name: brand.name,
      category: brand.category,
      pageTitle: page?.title ?? null,
      article: page && !page.missing
        ? `https://es.wikipedia.org/wiki/${encodeURIComponent(page.title.replaceAll(" ", "_"))}`
        : null,
      extract: page?.extract ?? null,
      imageName,
      imageUrl: page?.original?.source ?? null,
      imageSource: imageName
        ? `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(imageName.replaceAll(" ", "_"))}`
        : null,
    });
  }
}

fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(`Reporte guardado en ${reportPath}`);
