import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import sharp from "sharp";
import ts from "typescript";

const workspace = process.cwd();
const logosDirectory = path.join(workspace, "public", "logos");
const catalogPath = path.join(workspace, "src", "data", "brands.ts");
const metadataPath = path.join(workspace, "src", "data", "brand-logo-assets.ts");
const reportPath = path.join(workspace, "scripts", "logo-validation-report.json");
const seekReport = JSON.parse(
  fs.readFileSync(
    path.join(workspace, "scripts", "seeklogo-logo-discovery.json"),
    "utf8",
  ),
);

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

function commons(id, filename) {
  const normalizedFilename = filename.replaceAll(" ", "_");
  const encoded = encodeURIComponent(normalizedFilename);
  const hash = createHash("md5").update(normalizedFilename).digest("hex");
  const extension = filename.split(".").at(-1).toLowerCase();
  return {
    id,
    extension,
    downloadUrl: `https://upload.wikimedia.org/wikipedia/commons/${hash[0]}/${hash.slice(0, 2)}/${encoded}`,
    source: `https://commons.wikimedia.org/wiki/File:${encoded}`,
  };
}

function official(id, extension, downloadUrl, source) {
  return { id, extension, downloadUrl, source };
}

const overrides = [
  commons("mercado-libre", "Mercado Libre wordmark (Spanish version).svg"),
  commons("ypf", "Logo de YPF.svg"),
  commons("arcor", "Arcor logo.svg"),
  commons("coto", "Logo Supermercado Coto.svg"),
  commons("havanna", "Havanna textlogo.png"),
  commons("la-serenisima", "La Serenisma Logo.svg"),
  commons(
    "aerolineas-argentinas",
    "Logo wordmark Aerolíneas Argentinas (2010).svg",
  ),
  commons("uala", "Logotipo de Ualá.svg"),
  commons("grido", "Grido logo.svg"),
  commons("felfort", "Logo de Felfort.svg"),
  commons("rosamonte", "Rosamonte logo.png"),
  commons("ilolay", "Ilolay logo.png"),
  commons("tregar", "Tregar logo.png"),
  commons("marolio", "Marolio SA logo.png"),
  commons("morixe", "MORIXE logo.png"),
  commons("secco", "Logo Secco 2018.png"),
  commons("baggio", "Jugos Baggio Logo.png"),
  commons("hesperidina", "Hesperidina brand logo.png"),
  commons("musimundo", "Musimundo isologo apaisado.svg"),
  commons("grimoldi", "Grimoldi logo.jpg"),
  commons("sarkany", "Sarkanylogo(1).jpg"),
  commons("jazmin-chebar", "Jazmin-chebar-2.jpg"),
  commons("kosiuko", "Kosiuko logo.png"),
  commons("el-trece", "Eltrece logotipo 2018.png"),
  commons("supervielle", "Logo Banco Supervielle.svg"),
  commons("cafe-martinez", "Cafe Martinez Logo.svg"),
  commons("cbse", "Cbse company logo.png"),
  official(
    "cachafaz",
    "png",
    "https://images.squarespace-cdn.com/content/v1/63c6e62bfaea1b0f52b6400e/039989ce-1cb4-41bb-99e4-ca57441cb5d2/Logo-header-1024x765.png?format=1500w",
    "https://www.cachafaz.com/",
  ),
  official(
    "jorgito",
    "svg",
    "https://www.alfajores-jorgito.com/assets/img/jorgito_logo_header.svg",
    "https://www.alfajores-jorgito.com/",
  ),
  official(
    "flynn-paff",
    "png",
    "https://www.georgalos.com.ar/wp-content/uploads/2026/06/FLYNN-PAFF-georgalos.png",
    "https://www.georgalos.com.ar/",
  ),
  official(
    "don-satur",
    "png",
    "https://www.donsatur.com.ar/wp-content/uploads/2020/11/logo-don-satur-RGB.png",
    "https://www.donsatur.com.ar/",
  ),
  official(
    "matarazzo",
    "webp",
    "https://www.molinos.com.ar/wp-content/uploads/2022/09/portada-matarazzo2.webp",
    "https://www.molinos.com.ar/productos/matarazzo/",
  ),
  official(
    "la-saltena",
    "png",
    "https://www.lasaltena.com.ar/wp-content/themes/lasaltena/images/logo.png",
    "https://www.lasaltena.com.ar/",
  ),
  official(
    "exquisita",
    "webp",
    "https://www.molinos.com.ar/wp-content/uploads/2022/09/portada-exquisita.webp",
    "https://www.molinos.com.ar/productos/exquisita/",
  ),
  official(
    "nobleza-gaucha",
    "webp",
    "https://www.molinos.com.ar/wp-content/uploads/2022/09/logo_nobleza.webp",
    "https://www.molinos.com.ar/productos/nobleza-gaucha/",
  ),
  official(
    "taragui",
    "png",
    "https://static.wixstatic.com/media/fdb90a_3b4fb8b1e7564638b4b1b8c8555ecb43~mv2.png",
    "https://www.taragui.com/",
  ),
  official(
    "amanda",
    "png",
    "https://imperodelmate.com/cdn/shop/collections/amanda-brand-346761-3.png?v=1744033976&width=750",
    "https://imperodelmate.com/es/collections/yerba-amanda",
  ),
  official(
    "playadito",
    "png",
    "https://cooperativaliebig.com.ar/wp-content/uploads/2024/08/playadito24.png",
    "https://cooperativaliebig.com.ar/",
  ),
  official(
    "9-de-oro",
    "png",
    "https://www.molinocanuelas.com/sites/default/files/9_de_oro_logo.png",
    "https://www.molinocanuelas.com/es/9-de-oro",
  ),
  official(
    "canuelas",
    "png",
    "https://www.molinocanuelas.com/sites/default/files/canuelas_logo_0.png",
    "https://www.molinocanuelas.com/",
  ),
  official(
    "pureza",
    "png",
    "https://www.molinocanuelas.com/sites/default/files/pureza_0.png",
    "https://www.molinocanuelas.com/es/pureza",
  ),
  official(
    "capitan-del-espacio",
    "png",
    "https://capitandelespacio.com.ar/Prueba/capitan/images/logo1.png",
    "https://capitandelespacio.com.ar/",
  ),
  official(
    "cunnington",
    "png",
    "https://media.licdn.com/dms/image/v2/D4D03AQFbYUeGQ54Uow/profile-displayphoto-shrink_400_400/B4DZdWI8uIHkAg-/0/1749496876305?e=2147483647&t=3PoheYacnNqt0mTmEQSRrRROI148SJ8k3aRDvjznQYw&v=beta",
    "https://www.linkedin.com/company/cunnington-gaseosas/",
  ),
  official(
    "ivess",
    "svg",
    "https://ivess.com.ar/assets/images/logo-ivess-63.svg",
    "https://ivess.com.ar/",
  ),
  official(
    "imperial",
    "png",
    "https://cdn.prod.website-files.com/67f7c181200a0bba78ce5d97/67f94fed45863ea2a0e86c70_Imperial_Logo_Negativo.png",
    "https://www.cervezaimperial.com.ar/",
  ),
  official(
    "prune",
    "png",
    "https://www.prune.com.ar/media/logo/stores/1/PRN-201.png",
    "https://www.prune.com.ar/",
  ),
  official(
    "mimo-co",
    "svg",
    "https://mimoar.vtexassets.com/assets/vtex.file-manager-graphql/images/c44acaeb-c1fe-4c9f-9e1b-47145863dcb1___e53b49b6b71a19bbea43dd0b2ac48ab9.svg",
    "https://www.mimo.com.ar/",
  ),
  official(
    "cheeky",
    "svg",
    "https://www.cheeky.com.ar/assets/cheeky/main-logo-bfcec360949a4c0d02ad42d7506217e17d201d874d2ca63fa4ec18b8259014ae.svg",
    "https://www.cheeky.com.ar/",
  ),
  official(
    "cardon",
    "png",
    "https://d2az8otjr0j19j.cloudfront.net/templates/006/792/168/twig/static/images/logo-cardon-black.png",
    "https://www.cardon.com.ar/",
  ),
  official(
    "pagina-12",
    "svg",
    "https://www.pagina12.com.ar/pf//resources/p12logo-50-anos-del-golpe-desktop.svg?d=129",
    "https://www.pagina12.com.ar/",
  ),
  official(
    "fv",
    "png",
    "https://fvsa.com/wp-content/uploads/2025/11/Web_Logo2025_120.png",
    "https://fvsa.com/",
  ),
  official(
    "la-serenisima",
    "png",
    "https://images.seeklogo.com/logo-png/8/1/la-serenisima-logo-png_seeklogo-81469.png",
    "https://seeklogo.com/vector-logo/81469/la-serenisima",
  ),
  official(
    "grido",
    "png",
    "https://images.seeklogo.com/logo-png/6/1/grido-logo-png_seeklogo-63422.png",
    "https://seeklogo.com/vector-logo/63422/grido",
  ),
  official(
    "uala",
    "png",
    "https://www.uala.com.ar/_next/static/media/LogoOpenGraph.ac4c4af1.png",
    "https://www.uala.com.ar/",
  ),
  official(
    "cafe-martinez",
    "png",
    "https://cafemartinez.vtexassets.com/arquivos/logo-header-2025.png",
    "https://www.cafemartinez.com/",
  ),
  official(
    "rosamonte",
    "png",
    "https://rosamonte.com.ar/wp-content/uploads/2024/01/LOGO-2-COLORES-Converted.png",
    "https://rosamonte.com.ar/",
  ),
  official(
    "tregar",
    "png",
    "https://www.tregar.com.ar/wp-content/uploads/2021/08/Logo-Tregar.png",
    "https://www.tregar.com.ar/",
  ),
  official(
    "morixe",
    "svg",
    "https://morixe.com.ar/resources/img/logo_horizontal_morixe.svg",
    "https://morixe.com.ar/",
  ),
  official(
    "secco",
    "svg",
    "https://www.secco.com.ar/images/logosecco.svg",
    "https://www.secco.com.ar/",
  ),
  official(
    "baggio",
    "png",
    "https://www.baggio.com.ar/es/images/logo.png",
    "https://www.baggio.com.ar/es/productos.php",
  ),
  official(
    "musimundo",
    "webp",
    "https://www.musimundo.com/M-roja-03.webp",
    "https://www.musimundo.com/",
  ),
  official(
    "jazmin-chebar",
    "png",
    "https://www.jazminchebar.com.ar/media/logo/stores/1/logo_negro.png",
    "https://www.jazminchebar.com.ar/",
  ),
  official(
    "el-trece",
    "png",
    "https://www.eltrecetv.com.ar/apple-touch-icon.png",
    "https://www.eltrecetv.com.ar/",
  ),
];

const missingReviewIds = new Set([
  "chocolinas",
  "tita",
  "rhodesia",
  "aguila",
  "cofler",
  "rocklets",
  "palitos-de-la-selva",
  "la-campagnola",
  "cruz-de-malta",
  "citric",
  "patagonia",
  "lemon-cash",
  "fv",
]);

const overrideMap = new Map(overrides.map((asset) => [asset.id, asset]));
const seekMap = new Map(
  seekReport
    .filter((entry) => entry.selected)
    .map((entry) => [
      entry.id,
      {
        id: entry.id,
        extension: "png",
        downloadUrl: entry.selected.imageUrl,
        source: entry.selected.source,
      },
    ]),
);
const brands = loadBrands();
const assets = brands
  .filter((brand) => !missingReviewIds.has(brand.id))
  .map((brand) => overrideMap.get(brand.id) ?? seekMap.get(brand.id))
  .filter(Boolean);

async function validateBuffer(asset, buffer) {
  if (buffer.length === 0) throw new Error("archivo vacío");

  if (asset.extension === "svg") {
    const text = buffer.toString("utf8").slice(0, 5000);
    if (!/<svg[\s>]/i.test(text)) throw new Error("SVG inválido");
    return { format: "svg", width: null, height: null };
  }

  const metadata = await sharp(buffer).metadata();
  if (!metadata.format || !metadata.width || !metadata.height) {
    throw new Error("imagen raster inválida");
  }
  return {
    format: metadata.format,
    width: metadata.width,
    height: metadata.height,
  };
}

async function download(asset) {
  const response = await fetch(asset.downloadUrl, {
    redirect: "follow",
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; BochazoLogoCatalog/1.0)",
      Referer: asset.source,
    },
  });
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  const metadata = await validateBuffer(asset, buffer);
  const filename = `${asset.id}.${asset.extension}`;
  fs.writeFileSync(path.join(logosDirectory, filename), buffer);
  return { ...asset, filename, bytes: buffer.length, ...metadata };
}

const downloaded = [];
const failed = [];

for (const [index, asset] of assets.entries()) {
  try {
    downloaded.push(await download(asset));
  } catch (error) {
    const filename = `${asset.id}.${asset.extension}`;
    const existingPath = path.join(logosDirectory, filename);

    if (fs.existsSync(existingPath)) {
      try {
        const buffer = fs.readFileSync(existingPath);
        const metadata = await validateBuffer(asset, buffer);
        downloaded.push({
          ...asset,
          filename,
          bytes: buffer.length,
          ...metadata,
        });
      } catch (validationError) {
        failed.push({
          ...asset,
          error:
            validationError instanceof Error
              ? validationError.message
              : String(validationError),
        });
      }
    } else {
      failed.push({
        ...asset,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }
  process.stdout.write(`\r${index + 1}/${assets.length} ${asset.id}                    `);
}
process.stdout.write("\n");

const successfulIds = new Set(downloaded.map((asset) => asset.id));
const reviewIds = brands
  .filter((brand) => !successfulIds.has(brand.id))
  .map((brand) => brand.id);
const lines = [
  "export type BrandLogoAsset = {",
  "  logo: string;",
  "  logoSource: string;",
  "};",
  "",
  "export const brandLogoAssets: Readonly<Record<string, BrandLogoAsset>> = {",
  ...downloaded.map(
    (asset) =>
      `  ${JSON.stringify(asset.id)}: { logo: ${JSON.stringify(`/logos/${asset.filename}`)}, logoSource: ${JSON.stringify(asset.source)} },`,
  ),
  "};",
  "",
  "export const brandLogoReviewIds = [",
  ...reviewIds.map((id) => `  ${JSON.stringify(id)},`),
  "] as const;",
  "",
];
fs.writeFileSync(metadataPath, lines.join("\n"));

const report = {
  catalogBrands: brands.length,
  requestedDownloads: assets.length,
  downloaded: downloaded.length,
  failed,
  missing: reviewIds,
  files: downloaded,
};
fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(
  JSON.stringify(
    {
      catalogBrands: report.catalogBrands,
      downloaded: report.downloaded,
      failed: report.failed.length,
      missing: report.missing,
    },
    null,
    2,
  ),
);
