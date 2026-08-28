import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";

const report = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "scripts", "logo-validation-report.json"), "utf8"),
).files;
const outputDirectory = path.join(os.tmpdir(), "bochazo-logo-review");
fs.mkdirSync(outputDirectory, { recursive: true });

function escapeXml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

async function buildTile(entry) {
  const buffer = fs.readFileSync(
    path.join(process.cwd(), "public", "logos", entry.filename),
  );
  const image = await sharp(buffer)
    .resize({ width: 220, height: 135, fit: "contain", background: "#ffffff" })
    .png()
    .toBuffer();
  const label = Buffer.from(`
    <svg width="240" height="180" xmlns="http://www.w3.org/2000/svg">
      <rect width="240" height="180" fill="#fff" stroke="#d7d7d7"/>
      <text x="120" y="165" text-anchor="middle" font-family="Arial" font-size="15" fill="#111">${escapeXml(entry.id)}</text>
    </svg>
  `);

  return sharp(label)
    .composite([{ input: image, left: 10, top: 10 }])
    .png()
    .toBuffer();
}

const tiles = [];
for (const entry of report) {
  try {
    tiles.push({ entry, buffer: await buildTile(entry) });
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
  }
}

for (let offset = 0; offset < tiles.length; offset += 25) {
  const group = tiles.slice(offset, offset + 25);
  const sheet = sharp({
    create: { width: 1200, height: 900, channels: 4, background: "#eeeeee" },
  }).composite(
    group.map((tile, index) => ({
      input: tile.buffer,
      left: (index % 5) * 240,
      top: Math.floor(index / 5) * 180,
    })),
  );
  const filename = path.join(
    outputDirectory,
    `review-${String(offset / 25 + 1).padStart(2, "0")}.png`,
  );
  await sheet.png().toFile(filename);
  console.log(filename);
}
