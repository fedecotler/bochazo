import fs from "node:fs";
import path from "node:path";

const outputPath = path.join(process.cwd(), "scripts", "official-logo-discovery.json");
const sites = [
  ["uala", "https://www.uala.com.ar/"],
  ["cafe-martinez", "https://cafemartinez.com/"],
  ["rosamonte", "https://rosamonte.com.ar/"],
  ["ilolay", "https://www.ilolay.com.ar/"],
  ["tregar", "https://www.tregar.com.ar/"],
  ["morixe", "https://morixe.com.ar/"],
  ["secco", "https://www.secco.com.ar/"],
  ["hesperidina", "https://hesperidina.com.ar/"],
  ["musimundo", "https://www.musimundo.com/"],
  ["grimoldi", "https://www.grimoldi.com/"],
  ["sarkany", "https://www.sarkany.com/"],
  ["jazmin-chebar", "https://www.jazminchebar.com.ar/"],
  ["el-trece", "https://www.eltrecetv.com.ar/"],
  ["cachafaz", "https://www.cachafaz.com/"],
  ["jorgito", "https://www.alfajores-jorgito.com/"],
  ["chocolinas", "https://www.bagley.com.ar/Marcas-Chocolinas.aspx"],
  ["tita", "https://www.arcor.com/ar/"],
  ["rhodesia", "https://www.arcor.com/ar/"],
  ["aguila", "https://www.arcor.com/ar/"],
  ["cofler", "https://www.arcor.com/ar/"],
  ["rocklets", "https://www.mondelezinternational.com/argentina/index.html"],
  ["palitos-de-la-selva", "https://www.mondelezinternational.com/argentina/index.html"],
  ["flynn-paff", "https://www.georgalos.com.ar/"],
  ["don-satur", "https://www.donsatur.com.ar/"],
  ["matarazzo", "https://www.molinos.com.ar/productos/matarazzo/"],
  ["la-campagnola", "https://www.lacampagnola.com/"],
  ["la-saltena", "https://www.lasaltena.com.ar/"],
  ["exquisita", "https://www.molinos.com.ar/productos/exquisita/"],
  ["cruz-de-malta", "https://www.molinos.com.ar/productos/cruz-de-malta/"],
  ["nobleza-gaucha", "https://www.molinos.com.ar/productos/nobleza-gaucha/"],
  ["taragui", "https://www.taragui.com/"],
  ["amanda", "https://yerbamanda.com.ar/"],
  ["playadito", "https://cooperativaliebig.com.ar/"],
  ["9-de-oro", "https://www.9deoro.com.ar/"],
  ["canuelas", "https://www.molinocanuelas.com/"],
  ["pureza", "https://www.molinos.com.ar/productos/pureza/"],
  ["capitan-del-espacio", "https://capitandelespacio.com.ar/"],
  ["cunnington", "https://www.cunnington.com.ar/"],
  ["baggio", "https://www.baggio.com.ar/es/productos.php"],
  ["citric", "https://jugoscitric.com/index.html"],
  ["ivess", "https://ivess.com.ar/"],
  ["imperial", "https://www.cervezaimperial.com.ar/"],
  ["patagonia", "https://www.cervezapatagonia.com.ar/"],
  ["prune", "https://www.prune.com.ar/"],
  ["mimo-co", "https://www.mimo.com.ar/"],
  ["cheeky", "https://www.cheeky.com.ar/"],
  ["cardon", "https://www.cardon.com.ar/"],
  ["pagina-12", "https://www.pagina12.com.ar/"],
  ["lemon-cash", "https://lemon.me/"],
  ["fv", "https://fvsa.com/"],
];

function scoreAsset(id, url, snippet) {
  const value = `${url} ${snippet}`.toLowerCase();
  const terms = id.split("-").filter((term) => term.length > 2);
  let score = 0;
  if (value.includes("logo")) score += 10;
  if (value.includes("header")) score += 3;
  if (value.includes("brand")) score += 2;
  if (terms.some((term) => value.includes(term))) score += 6;
  if (/favicon|icon-|sprite|payment|footer/.test(value)) score -= 5;
  return score;
}

async function discover([id, site]) {
  try {
    const response = await fetch(site, {
      redirect: "follow",
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    const html = await response.text();
    const matches = [
      ...html.matchAll(
        /<[^>]+(?:src|href|content|data-src)=["']([^"']+\.(?:svg|png|webp|jpe?g)(?:\?[^"']*)?)["'][^>]*>/gi,
      ),
    ];
    const candidates = [
      ...new Map(
        matches.map((match) => {
          const url = new URL(match[1].replaceAll("&amp;", "&"), response.url).href;
          return [
            url,
            {
              url,
              score: scoreAsset(id, url, match[0]),
              snippet: match[0].replace(/\s+/g, " ").slice(0, 300),
            },
          ];
        }),
      ).values(),
    ]
      .sort((left, right) => right.score - left.score)
      .slice(0, 15);

    return { id, site: response.url, status: response.status, candidates };
  } catch (error) {
    return {
      id,
      site,
      status: null,
      candidates: [],
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

const report = await Promise.all(sites.map(discover));
fs.writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(`Reporte guardado en ${outputPath}`);
