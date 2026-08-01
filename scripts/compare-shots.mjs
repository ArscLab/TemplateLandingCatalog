/**
 * compare-shots.mjs — Regresión visual mecánica (paso 038).
 *
 * Compara pixel a pixel dos directorios de screenshots (baseline vs actual)
 * usando `sharp` (ya presente como dep transitiva; no agrega dependencias).
 * Para cada PNG con el mismo nombre: verifica dimensiones idénticas y cuenta
 * los píxeles cuya diferencia por canal supera un umbral de tolerancia (para
 * absorber antialiasing/sub-pixel entre corridas). Reporta el ratio de píxeles
 * distintos por imagen y falla (exit 1) si alguno supera FAIL_RATIO.
 *
 *   node scripts/compare-shots.mjs <baselineDir> <actualDir>
 */
import sharp from "sharp";
import { readdirSync } from "node:fs";
import { join, basename } from "node:path";

// Baseline dorada VERSIONADA en `shots/baseline/` (ver `.gitignore`:
// `shots/*.png` es efímero pero `!shots/baseline/**` se versiona). Las capturas
// frescas van a `shots/` y se comparan contra ese golden.
const [, , BASE_DIR = "shots/baseline", CUR_DIR = "shots"] = process.argv;

// Diferencia por canal (0-255) para considerar un píxel "distinto". 16 ≈ 6%:
// absorbe dithering/antialiasing sin ocultar cambios de layout/color reales.
const CHANNEL_TOL = 16;
// Ratio de píxeles distintos que marca una imagen como regresión.
const FAIL_RATIO = 0.005; // 0.5%

async function rawRGBA(path) {
  const { data, info } = await sharp(path)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

function pngs(dir) {
  return new Set(readdirSync(dir).filter((f) => f.endsWith(".png")));
}

async function main() {
  const baseSet = pngs(BASE_DIR);
  const curSet = pngs(CUR_DIR);

  const onlyBase = [...baseSet].filter((f) => !curSet.has(f));
  const onlyCur = [...curSet].filter((f) => !baseSet.has(f));
  const common = [...baseSet].filter((f) => curSet.has(f)).sort();

  const dimMismatch = [];
  const overThreshold = [];
  const results = [];

  for (const name of common) {
    const [a, b] = await Promise.all([
      rawRGBA(join(BASE_DIR, name)),
      rawRGBA(join(CUR_DIR, name)),
    ]);
    if (a.w !== b.w || a.h !== b.h) {
      dimMismatch.push(`${name}  ${a.w}x${a.h} → ${b.w}x${b.h}`);
      continue;
    }
    let diff = 0;
    const n = a.data.length;
    for (let i = 0; i < n; i += 4) {
      if (
        Math.abs(a.data[i] - b.data[i]) > CHANNEL_TOL ||
        Math.abs(a.data[i + 1] - b.data[i + 1]) > CHANNEL_TOL ||
        Math.abs(a.data[i + 2] - b.data[i + 2]) > CHANNEL_TOL
      ) {
        diff++;
      }
    }
    const total = n / 4;
    const ratio = diff / total;
    results.push({ name, ratio });
    if (ratio > FAIL_RATIO) overThreshold.push({ name, ratio });
  }

  results.sort((x, y) => y.ratio - x.ratio);
  console.log(`compare-shots → ${BASE_DIR} vs ${CUR_DIR}`);
  console.log(`  comunes: ${common.length} · solo-baseline: ${onlyBase.length} · solo-actual: ${onlyCur.length}`);
  console.log(`  tolerancia canal: ${CHANNEL_TOL}/255 · umbral fallo: ${(FAIL_RATIO * 100).toFixed(2)}% de píxeles\n`);
  console.log("  Top 12 por diferencia:");
  for (const r of results.slice(0, 12)) {
    console.log(`    ${(r.ratio * 100).toFixed(4).padStart(8)}%  ${r.name}`);
  }
  if (onlyBase.length) console.log(`\n  ⚠ Solo en baseline: ${onlyBase.join(", ")}`);
  if (onlyCur.length) console.log(`\n  ⚠ Solo en actual: ${onlyCur.join(", ")}`);
  if (dimMismatch.length) {
    console.error(`\n✗ Dimensiones distintas (${dimMismatch.length}):`);
    for (const d of dimMismatch) console.error(`    ${d}`);
  }
  if (overThreshold.length) {
    console.error(`\n✗ Regresión: ${overThreshold.length} imagen(es) > ${(FAIL_RATIO * 100).toFixed(2)}%:`);
    for (const o of overThreshold) console.error(`    ${(o.ratio * 100).toFixed(4)}%  ${o.name}`);
    process.exit(1);
  }
  if (dimMismatch.length) process.exit(1);
  console.log(`\n✓ Sin regresión visual (todas < ${(FAIL_RATIO * 100).toFixed(2)}% de píxeles distintos).`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
