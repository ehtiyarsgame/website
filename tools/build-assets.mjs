// ehtiyarsgame.com'un görsellerini kardeş depolardan toplar ve web için hazırlar.
//
//   node tools/build-assets.mjs
//
// Kaynaklar EhtiyarsGame/ altındaki diğer depolardır (site, glassgrain, mylife, galaxypaws, test-games).
// Ekran görüntüleri ve öne çıkan görseller WebP'ye çevrilir (ffmpeg); SVG'ler olduğu gibi kopyalanır.
// Nunito (SIL OFL) bir kez Google Fonts'tan indirilip assets/fonts/ altına gömülür.
import { mkdirSync, copyFileSync, existsSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = fileURLToPath(new URL('../', import.meta.url));
const ROOT = join(WEB, '..');
const A = join(WEB, 'assets');
const FFMPEG = process.env.FFMPEG || 'ffmpeg';

function out(p) { const f = join(A, p); mkdirSync(dirname(f), { recursive: true }); return f; }
function copy(src, dst) { copyFileSync(join(ROOT, src), out(dst)); console.log('kopya  ', dst); }
/** PNG -> WebP, istenirse genişliğe küçültülür. */
function webp(src, dst, width, q = 82) {
  const args = ['-y', '-loglevel', 'error', '-i', join(ROOT, src)];
  if (width) args.push('-vf', `scale=${width}:-2:flags=lanczos`);
  args.push('-c:v', 'libwebp', '-quality', String(q), '-compression_level', '6', out(dst));
  execFileSync(FFMPEG, args);
  console.log('webp   ', dst);
}

// --- marka
copy('site/brand/ehtiyars-mark.svg', 'brand/mark.svg');
copy('site/brand/ehtiyars-wordmark-dark.svg', 'brand/wordmark.svg'); // koyu zemin için: açık renk yazı
copy('site/brand/png/ehtiyars-mark-192.png', 'brand/mark-192.png');
copy('site/brand/png/ehtiyars-mark-512.png', 'brand/mark-512.png');
webp('site/brand/png/ehtiyars-avatar-1024.png', 'brand/avatar.webp', 640);
copy('site/brand/png/ehtiyars-banner-1500x500.png', 'brand/og-banner.png');

// --- oyun simgeleri
copy('glassgrain/design/icon/glassgrain-icon.svg', 'games/glassgrain/icon.svg');
webp('mylife/store/icon-512.png', 'games/lifetide/icon.webp', 256, 90);
webp('galaxypaws/docs/store/graphics/icon-512.png', 'games/galaxy-paws/icon.webp', 256, 90);

// --- öne çıkan görseller
webp('glassgrain/store/graphics/feature-1024x500-tr.png', 'games/glassgrain/feature-tr.webp', 1024);
webp('glassgrain/store/graphics/feature-1024x500-en.png', 'games/glassgrain/feature-en.webp', 1024);
webp('mylife/store/feature-1024x500-tr.png', 'games/lifetide/feature-tr.webp', 1024);
webp('mylife/store/feature-1024x500-en.png', 'games/lifetide/feature-en.webp', 1024);
webp('galaxypaws/docs/store/graphics/feature-1024x500.png', 'games/galaxy-paws/feature.webp', 1024);

// --- ekran görüntüleri (telefon çerçevesinde 360 px genişliğe yeter; 2x için 540)
for (const lang of ['tr', 'en']) {
  for (const s of ['shot-1-menu', 'shot-2-layers', 'shot-3-pouring', 'shot-4-clear']) {
    webp(`glassgrain/store/graphics/${lang}/${s}.png`, `games/glassgrain/${lang}/${s}.webp`, 540);
  }
  for (const s of ['1-title', '2-life', '3-baby-games', '5-football', '6-exam', '8-career']) {
    webp(`mylife/store/screenshots/${lang}/${s}.png`, `games/lifetide/${lang}/${s}.webp`, 540);
  }
}
for (const s of ['shot-1-menu', 'shot-2-t045', 'shot-3-t070', 'shot-5-pilots']) {
  webp(`galaxypaws/docs/store/graphics/${s}.png`, `games/galaxy-paws/${s}.webp`, 540);
}

// --- Essentia (test-games/elemental-merge-td; görselleri ve videoyu kendi deposunda tools/store/gorsel.js ve video.js üretir)
const ES = 'test-games/elemental-merge-td/store/gorsel';
webp(`${ES}/simge-512.png`, 'games/essentia/icon.webp', 256, 90);
webp(`${ES}/tanitim-1024x500.jpg`, 'games/essentia/feature.webp', 1024);
for (const lang of ['tr', 'en']) {
  const src = lang === 'en' ? `${ES}/en` : ES;
  copy(`${ES}/../video/essentia-${lang}.mp4`, `video/essentia-${lang}.mp4`);
  webp(`${src}/ham-lobi.jpg`, `games/essentia/${lang}/phone.webp`, 640);
  for (const n of [1, 2, 3, 4, 5, 6, 7]) webp(`${src}/ekran-${n}.jpg`, `games/essentia/${lang}/shot-${n}.webp`, 540);
}

// --- tanıtım videosu ve kapakları
for (const lang of ['tr', 'en']) {
  copy(`glassgrain/store/video/glassgrain-reel-${lang}.mp4`, `video/glassgrain-reel-${lang}.mp4`);
  execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-ss', '4.2', '-i', join(ROOT, `glassgrain/store/video/glassgrain-reel-${lang}.mp4`),
    '-frames:v', '1', '-vf', 'scale=540:-2', '-c:v', 'libwebp', '-quality', '80', out(`video/glassgrain-reel-${lang}.webp`)]);
  console.log('kapak  ', `video/glassgrain-reel-${lang}.webp`);
}

// --- yazı tipi: Nunito (değişken, 200–1000), latin + latin-ext
const fontsDir = out('fonts/.keep').replace(/\.keep$/, '');
if (!existsSync(join(fontsDir, 'nunito-latin.woff2'))) {
  const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
  const css = await (await fetch('https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,200..1000&display=swap', { headers: { 'user-agent': UA } })).text();
  const blocks = css.split('/* ').slice(1).map((b) => ({ subset: b.slice(0, b.indexOf(' */')), url: (b.match(/url\((https:[^)]+)\)/) || [])[1] }));
  for (const { subset, url } of blocks) {
    if (!['latin', 'latin-ext'].includes(subset) || !url) continue;
    const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
    writeFileSync(join(fontsDir, `nunito-${subset}.woff2`), buf);
    console.log('font   ', `fonts/nunito-${subset}.woff2`, buf.length);
  }
  copyFileSync(join(ROOT, 'site/brand/fonts/OFL.txt'), join(fontsDir, 'OFL.txt'));
}
console.log('assets/ hazır');
