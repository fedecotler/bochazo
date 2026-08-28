import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import ts from "typescript";

const workspace = process.cwd();
const logosDirectory = path.join(workspace, "public", "logos");
const metadataPath = path.join(workspace, "src", "data", "brand-logo-assets.ts");
const catalogPath = path.join(workspace, "src", "data", "brands.ts");
const summaryPath = path.join(workspace, "scripts", "logo-validation-summary.json");

function evaluateTypeScript(filename, requireModule) {
  const source = fs.readFileSync(filename, "utf8");
  const javascript = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
  }).outputText;
  const loadedModule = { exports: {} };
  new Function("exports", "require", "module", javascript)(
    loadedModule.exports,
    requireModule,
    loadedModule,
  );
  return loadedModule.exports;
}

const metadata = evaluateTypeScript(metadataPath, () => ({}));
const catalog = evaluateTypeScript(catalogPath, (specifier) => {
  if (specifier === "@/src/data/brand-logo-assets") return metadata;
  return {};
});
const brands = catalog.brands;
const reviewIds = new Set(metadata.brandLogoReviewIds);
const errors = [];
const checkedFiles = [];
const logoPaths = new Set();

if (brands.length !== 150) {
  errors.push(`Se esperaban 150 marcas y se encontraron ${brands.length}.`);
}

const duplicateIds = brands
  .map((brand) => brand.id)
  .filter((id, index, ids) => ids.indexOf(id) !== index);
if (duplicateIds.length > 0) {
  errors.push(`IDs duplicados: ${[...new Set(duplicateIds)].join(", ")}.`);
}

for (const brand of brands) {
  if (!brand.logo) {
    if (!reviewIds.has(brand.id)) {
      errors.push(`${brand.id}: no tiene logo y no está marcado para revisión.`);
    }
    if (brand.logoSource) {
      errors.push(`${brand.id}: tiene logoSource pero no tiene logo.`);
    }
    continue;
  }

  if (!brand.logoSource || !/^https:\/\//.test(brand.logoSource)) {
    errors.push(`${brand.id}: logoSource ausente o inválido.`);
  }
  if (reviewIds.has(brand.id)) {
    errors.push(`${brand.id}: tiene logo pero también está marcado para revisión.`);
  }
  if (logoPaths.has(brand.logo)) {
    errors.push(`${brand.id}: path de logo duplicado (${brand.logo}).`);
  }
  logoPaths.add(brand.logo);

  const relativePath = brand.logo.replace(/^\/+/, "");
  const absolutePath = path.resolve(workspace, "public", relativePath);
  if (!absolutePath.startsWith(`${logosDirectory}${path.sep}`)) {
    errors.push(`${brand.id}: path fuera de public/logos (${brand.logo}).`);
    continue;
  }
  if (!fs.existsSync(absolutePath)) {
    errors.push(`${brand.id}: no existe ${brand.logo}.`);
    continue;
  }

  const buffer = fs.readFileSync(absolutePath);
  if (buffer.length === 0) {
    errors.push(`${brand.id}: archivo vacío.`);
    continue;
  }

  try {
    const extension = path.extname(absolutePath).toLowerCase();
    let format = extension.slice(1);
    let width = null;
    let height = null;

    if (extension === ".svg") {
      if (!/<svg[\s>]/i.test(buffer.toString("utf8").slice(0, 5000))) {
        throw new Error("contenido SVG inválido");
      }
    } else {
      const image = await sharp(buffer).metadata();
      if (!image.format || !image.width || !image.height) {
        throw new Error("imagen raster sin dimensiones");
      }
      format = image.format;
      width = image.width;
      height = image.height;
    }

    checkedFiles.push({
      id: brand.id,
      path: brand.logo,
      bytes: buffer.length,
      format,
      width,
      height,
    });
  } catch (error) {
    errors.push(
      `${brand.id}: ${error instanceof Error ? error.message : String(error)}.`,
    );
  }
}

for (const id of reviewIds) {
  if (!brands.some((brand) => brand.id === id)) {
    errors.push(`La lista de revisión contiene un ID inexistente: ${id}.`);
  }
}

const expectedFiles = new Set(checkedFiles.map((file) => path.basename(file.path)));
const orphanFiles = fs
  .readdirSync(logosDirectory, { withFileTypes: true })
  .filter(
    (entry) =>
      entry.isFile() && entry.name !== "README.md" && !expectedFiles.has(entry.name),
  )
  .map((entry) => entry.name);
if (orphanFiles.length > 0) {
  errors.push(`Archivos huérfanos: ${orphanFiles.join(", ")}.`);
}

const summary = {
  catalogBrands: brands.length,
  logosReady: checkedFiles.length,
  missing: brands.filter((brand) => !brand.logo).map((brand) => brand.id),
  emptyOrBrokenFiles: errors.filter((error) =>
    /vacío|inválid|dimensiones|no existe/.test(error),
  ),
  orphanFiles,
  errors,
};
fs.writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`);
console.log(JSON.stringify(summary, null, 2));

if (errors.length > 0) process.exitCode = 1;
