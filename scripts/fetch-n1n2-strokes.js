/* =========================================================
   Fetch KanjiVG Stroke Order Paths for all N1 + N2 Kanji
   Build-time only — results are written into the local JSON
   data files, so the shipped app stays 100% offline.

   Run: node scripts/fetch-n1n2-strokes.js
   Then: node scripts/build-data.js
   ========================================================= */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const LEVELS = ["kanji_n2.json", "kanji_n1.json"];

function parseSvgPaths(svg) {
  const paths = [];
  const types = [];

  const pathRegex = /<path\b([^>]+)>/g;
  let match;
  while ((match = pathRegex.exec(svg)) !== null) {
    const attrStr = match[1];
    const dMatch = attrStr.match(/\bd="([^"]+)"/);
    if (!dMatch) continue;
    const typeMatch = attrStr.match(/\bkvg:type="([^"]+)"/);
    types.push(typeMatch ? typeMatch[1] : "");
    paths.push(dMatch[1]);
  }

  return { paths, types };
}

async function fetchStrokesForChar(char) {
  const hex = char.codePointAt(0).toString(16).padStart(5, "0");
  const url = `https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${hex}.svg`;

  try {
    const res = await fetch(url);
    if (!res.ok) {
      console.warn(`Could not fetch SVG for ${char} (${hex}): HTTP ${res.status}`);
      return null;
    }
    const svg = await res.text();
    return parseSvgPaths(svg);
  } catch (err) {
    console.warn(`Error fetching ${char} (${hex}):`, err.message);
    return null;
  }
}

async function run() {
  for (const name of LEVELS) {
    const file = path.join(ROOT, "data", name);
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    const kanji = data.kanji || [];

    const targets = kanji.filter((k) => !k.stroke_order || !k.stroke_order.paths || !k.stroke_order.paths.length);
    console.log(`\n=== ${name}: ${kanji.length} kanji, ${targets.length} missing stroke order ===`);

    let successCount = 0;
    const missing = [];
    const batchSize = 15;

    for (let i = 0; i < targets.length; i += batchSize) {
      const batch = targets.slice(i, i + batchSize);
      await Promise.all(
        batch.map(async (k) => {
          const strokeData = await fetchStrokesForChar(k.character);
          if (strokeData && strokeData.paths.length) {
            k.stroke_order = {
              types: strokeData.types,
              paths: strokeData.paths,
            };
            successCount++;
          } else {
            missing.push(k.character);
          }
        })
      );
      process.stdout.write(`\r  processed ${Math.min(i + batchSize, targets.length)}/${targets.length} (${successCount} ok, ${missing.length} missing)`);
    }

    fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
    console.log(`\nWrote ${name}: ${successCount}/${targets.length} populated.`);
    if (missing.length) {
      console.log(`  ${missing.length} kanji had no KanjiVG data: ${missing.slice(0, 40).join(" ")}${missing.length > 40 ? " …" : ""}`);
    }
  }

  console.log("\nDone. Now run: node scripts/build-data.js");
}

run().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
