// Oyun sayfalarını tek şablondan üretir: oyunlar/<id>/index.html
//
//   node tools/build-pages.mjs
//
// Üst çubuk ve alt bilgi index.html'den alınır; böylece menü ya da alt bilgi tek yerde değişir.
// Metinler mağaza girişlerinden (store/listing.md) alınmıştır: TR sayfada, EN data-en'de.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = fileURLToPath(new URL('../', import.meta.url));
const index = readFileSync(join(WEB, 'index.html'), 'utf8');
const cut = (a, b) => index.slice(index.indexOf(a), index.indexOf(b) + b.length);
// ana sayfadaki bölüm bağlantıları oyun sayfasında ana sayfaya dönmeli
const header = cut('<header class="top">', '</header>').replace(/href="#/g, 'href="/#');
const footer = cut('<footer class="foot">', '</footer>').replace(/href="#/g, 'href="/#');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const t = (tr, en) => ({ tr, en });
const attr = (x) => (x.en && x.en !== x.tr ? ` data-en="${esc(x.en)}"` : '');

const PLAY = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3l10.5 9L4 21z" fill="#34a853"/><path d="M4 3l13.5 6.5-3 2.5z" fill="#fbbc04"/><path d="M4 21l13.5-6.5-3-2.5z" fill="#ea4335"/><path d="M17.5 9.5L21 12l-3.5 2.5-3-2.5z" fill="#4285f4"/></svg>`;

const GAMES = [
  {
    id: 'glassgrain', name: 'Glassgrain', cls: 'gg', icon: '/assets/games/glassgrain/icon.svg',
    feature: ['/assets/games/glassgrain/feature-tr.webp', '/assets/games/glassgrain/feature-en.webp'],
    chip: t("Testte · Yakında Google Play'de", 'In testing · Coming to Google Play'),
    tagline: t('Kumu elinle dök.', 'Pour sand by hand.'),
    lead: t('Yukarıdan blok düşmüyor; kum senin elinde. Tek parmakla oynanan, sakin bir kum fiziği oyunu.',
      'No blocks fall from the sky; the sand is in your hand. A calm sand physics game you play with one finger.'),
    facts: [t('Tür: <b>Bulmaca</b>', 'Genre: <b>Puzzle</b>'), t('Reklam: <b>yok</b>', 'Ads: <b>none</b>'),
      t('İnternet: <b>gerekmez</b>', 'Internet: <b>not needed</b>'), t('Dil: <b>Türkçe, İngilizce</b>', 'Languages: <b>Turkish, English</b>')],
    video: ['/assets/video/glassgrain-reel-tr.mp4', '/assets/video/glassgrain-reel-en.mp4', '/assets/video/glassgrain-reel-tr.webp', '/assets/video/glassgrain-reel-en.webp'],
    shots: ['shot-1-menu', 'shot-3-pouring', 'shot-2-layers', 'shot-4-clear'].map((s) => [`/assets/games/glassgrain/tr/${s}.webp`, `/assets/games/glassgrain/en/${s}.webp`]),
    body: [
      ['p', t('Alttaki tepsiden bir cam tüp al, kutuya bas: tüp devrilir ve kum parmağının altına akmaya başlar. Parmağını gezdir, kum peşinden gelsin; çizgi çizer gibi dökersin. Parmağını kaldırdığında akış durur, tüpte kalan kum sonrası için seni bekler.',
        'Pick up a glass tube from the tray, press the box, and the tube goes over: sand runs out under your finger. Sweep, and it follows you; you draw with it. Lift your finger and the pour stops, with whatever is left waiting in the tube for later.')],
      ['p', t('Aynı renk kum sol duvardan sağ duvara kesintisiz uzandığında bütün şerit erir ve puana dönüşür. İster tek seferde kur, ister on dökümde: kum ona verdiğin her şeyi saklar.',
        'When one colour runs unbroken from the left wall to the right, the whole band dissolves and scores. Build it in one pour or over ten; the sand keeps everything you gave it.')],
      ['h2', t('Neden Glassgrain?', 'Why Glassgrain?')],
      ['ul', [
        t('<b>Tek hareket.</b> Düğme yok, ok yok, zamanlama yok. Bas, gezdir, kaldır.', '<b>One gesture.</b> No buttons, no arrows, no timing windows. Press, sweep, lift.'),
        t('<b>Gerçek kum.</b> Her tane kendi başına düşer, kayar, oturur.', '<b>Real sand.</b> Every grain falls, slips and settles on its own.'),
        t('<b>Her tüp ayrı.</b> Dört boy, rastgele gelir; cam üstündeki çentikler ne kadar tuttuğunu söyler.', '<b>Never the same tube twice.</b> Four sizes, at random, each marked up the glass.'),
        t('<b>İki mod.</b> Klasik kutu dolunca biter. Zen hiç bitmez.', '<b>Two ways to play.</b> Classic ends when the box fills. Zen never ends.'),
        t('<b>Bekleyecek bir şey yok.</b> Reklam, hesap, internet, süre sayacı, satın alma yok.', '<b>Nothing to wait for.</b> No ads, no accounts, no internet, no timers, no purchases.'),
      ]],
    ],
    privacy: 'https://ehtiyarsgame.github.io/glassgrain/privacy.html',
  },
  {
    id: 'lifetide', name: 'Lifetide', cls: 'lt', icon: '/assets/games/lifetide/icon.webp',
    feature: ['/assets/games/lifetide/feature-tr.webp', '/assets/games/lifetide/feature-en.webp'],
    // oynanış videosu: tools/lifetide-video.cjs (oyunun kendisinden çekilir); kapak: oyunun açılış ekranı
    video: ['/assets/video/lifetide-tr.mp4', '/assets/video/lifetide-en.mp4', '/assets/games/lifetide/tr/1-title.webp', '/assets/games/lifetide/en/1-title.webp'],
    chip: t('Kapalı testte', 'In closed testing'),
    tagline: t('Bir ömür, binlerce karar.', 'One life, a thousand choices.'),
    lead: t('Düğmelere basmakla yetinmediğin, hayatını gerçekten oynadığın bir hayat simülasyonu.',
      "A life simulator where you don't just tap buttons: you actually play your life."),
    facts: [t('Tür: <b>Simülasyon</b>', 'Genre: <b>Simulation</b>'), t('<b>500+</b> mini oyun', '<b>500+</b> mini-games'),
      t('<b>26</b> meslek', '<b>26</b> careers'), t('Dil: <b>Türkçe, İngilizce</b>', 'Languages: <b>Turkish, English</b>')],
    shots: ['1-title', '2-life', '3-baby-games', '5-football', '6-exam', '8-career'].map((s) => [`/assets/games/lifetide/tr/${s}.webp`, `/assets/games/lifetide/en/${s}.webp`]),
    body: [
      ['p', t('Sınava gerçek sorular çözerek hazırlan, büyük maçta kafa golünü at, hastaya teşhis koy, pazarda pazarlık et, boruyu tamir et ya da borsada al-sat yap. Her yolun kendi mini oyunları var.',
        'Study for exams by solving real questions, score a header in the big match, diagnose a patient, haggle at the market, fix a pipe or trade on the stock market. Every path has its own mini-games.')],
      ['h2', t('Beşikten yaşlılığa', 'From cradle to old age')],
      ['ul', [
        t('<b>Bebekken bile oynarsın:</b> şekil kutusu, hayvan sesleri, ce-ee ve ksilofon.', '<b>Even as a baby you play:</b> shape sorters, animal sounds, peekaboo and xylophones.'),
        t('<b>Gerçek sınavlar:</b> karne, lise ve üniversite sınavı, ehliyet, kamu sınavı; binlerce üretilmiş soru.', '<b>Real exams:</b> report cards, entrance exams, driving test, civil service exam; thousands of generated questions.'),
        t('<b>26 meslek, basamak basamak:</b> mülakatta mesleğine özel sorular, terfi performansla.', '<b>26 careers, one ladder at a time:</b> interviews about your field, promotions earned by performance.'),
        t('<b>Gerçekçi ekonomi:</b> maaş, vergi, kira, enflasyon, 22 hisseli borsa, kredi ve ev.', '<b>Money that feels real:</b> salaries, tax, rent, inflation, a 22-stock market, loans and houses.'),
        t('<b>Nesiller:</b> hayatın bitince bir albüme dönüşür; çocuklarından biriyle devam et.', '<b>Generations:</b> when your life ends it becomes an album; carry on as one of your children.'),
      ]],
      ['p', t('Kumar yok, ücretli sandık yok, parayla güç satın alma yok. Yalnızca isteğe bağlı ödüllü reklamlar.',
        'No gambling, no loot boxes, no pay-to-win. Optional rewarded ads only.')],
    ],
    privacy: 'https://ehtiyarsgame.github.io/lifetide/privacy.html',
  },
  {
    id: 'galaxy-paws', name: 'Galaxy Paws', cls: 'gp', icon: '/assets/games/galaxy-paws/icon.webp',
    feature: ['/assets/games/galaxy-paws/feature.webp', '/assets/games/galaxy-paws/feature.webp'],
    chip: t('Geliştiriliyor', 'In development'),
    tagline: t('Pofuduk pilotlar, şeker canavarlar.', 'Fluffy pilots, candy monsters.'),
    lead: t('Pofuduk bir uzay gemisinin başına geç ve şeker canavarlarla dolu sonsuz bir galakside savaş.',
      'Take the controls of a fluffy starship and blast through an endless galaxy full of candy monsters.'),
    facts: [t('Tür: <b>Arcade</b>', 'Genre: <b>Arcade</b>'), t('<b>Tek parmak</b>', '<b>One finger</b>'),
      t('<b>3</b> harita', '<b>3</b> maps'), t('İnternet: <b>gerekmez</b>', 'Internet: <b>not needed</b>')],
    shots: ['shot-1-menu', 'shot-2-t045', 'shot-3-t070', 'shot-5-pilots'].map((s) => [`/assets/games/galaxy-paws/${s}.webp`, `/assets/games/galaxy-paws/${s}.webp`]),
    body: [
      ['p', t('Parmağını sürükle, gemin kendi kendine ateş etsin. Yumurta bombalarından, jöle toplarından, lazer atan donut UFO\'lardan ve dev boss\'lardan kaç.',
        'Drag to steer and your ship fires on its own. Dodge egg bombs, jelly blobs, laser-beaming donut UFOs and huge bosses.')],
      ['h2', t('Her oyunda gücünü kur', 'Build your power every run')],
      ['ul', [
        t('Seviye atla ve onlarca kart arasından seç: yeni silahlar, pasif güçler, çılgın evrimler.', 'Level up and choose from dozens of cards: new weapons, passives and wild evolutions.'),
        t('Şeker barını doldur ve Şeker Bombası\'nı patlat.', 'Fill the Sugar meter and unleash the Sugar Bomb.'),
        t('Pilotların kilidini aç; her birinin kendine özgü bir silahı var.', 'Unlock pilots, each with a signature gun of their own.'),
        t('Giderek zorlaşan üç harita; her yeni harita çok daha fazla altın kazandırır.', 'Three maps, ever harder; each new map pays far more gold.'),
      ]],
      ['p', t('Galaxy Paws hâlâ geliştiriliyor; oyun dengesi üzerinde çalışıyoruz. Hazır olduğunda burada ve Instagram\'da duyuracağız.',
        "Galaxy Paws is still in development; we are tuning its balance. We'll announce it here and on Instagram when it is ready.")],
    ],
    privacy: 'https://ehtiyarsgame.github.io/privacy/',
  },
  {
    id: 'essentia', name: 'Essentia', cls: 'es', icon: '/assets/games/essentia/icon.webp',
    feature: ['/assets/games/essentia/feature.webp', '/assets/games/essentia/feature.webp'],
    // telefon çerçevesinde oynanış videosu (kapak: oyunun ana ekranı); aşağıdaki şeritte başlıklı mağaza görselleri
    video: ['/assets/video/essentia-tr.mp4', '/assets/video/essentia-en.mp4', '/assets/games/essentia/tr/phone.webp', '/assets/games/essentia/en/phone.webp'],
    chip: t('Geliştiriliyor', 'In development'),
    tagline: t('Birleştir, yerleştir, savun.', 'Merge, place, defend.'),
    lead: t('Ateş, Su ve Hava ruhlarını çağır, birleştir ve Çekirdeği koru. Birleştirme ile kule savunması, tek elle oynanan bir oyunda.',
      'Summon Fire, Water and Air spirits, merge them and protect the Core. Merging meets tower defense in a game you play with one hand.'),
    facts: [t('Tür: <b>Strateji</b>', 'Genre: <b>Strategy</b>'), t('<b>83</b> ruh', '<b>83</b> spirits'), t('<b>30</b> bölüm', '<b>30</b> stages'),
      t('Reklam: <b>yok</b>', 'Ads: <b>none</b>'), t('İnternet: <b>gerekmez</b>', 'Internet: <b>not needed</b>'), t('Dil: <b>Türkçe, İngilizce</b>', 'Languages: <b>Turkish, English</b>')],
    shots: [1, 2, 3, 4, 5, 6, 7].map((n) => [`/assets/games/essentia/tr/shot-${n}.webp`, `/assets/games/essentia/en/shot-${n}.webp`]),
    body: [
      ['p', t('İki aynı ruh daha güçlü bir ruha dönüşür. Farklı elementler birleşince yepyeni ruhlar doğar: Ateş ile Su Buhar olur, Su ile Hava Buz olur.',
        'Two matching spirits become a stronger one. Merge different elements and brand-new spirits appear: Fire and Water make Steam, Water and Air make Ice.')],
      ['p', t('Elementler düşmanın üstünde de tepkimeye girer: önce ıslat, sonra yak! Ruhunu nereye koyduğun savaşın sonucunu değiştirir.',
        'Elements react on enemies too: soak them, then burn them! Where you place a spirit changes the battle.')],
      ['h2', t('Seni neler bekliyor?', "What's inside?")],
      ['ul', [
        t('<b>Altı element.</b> Ateş, Su ve Hava ile başlarsın; Toprak, Eter ve Işık uyuyor. Sınavlarını geç, onları uyandır.', '<b>Six elements.</b> You start with Fire, Water and Air; Earth, Aether and Light are asleep. Pass their trials to wake them.'),
        t('<b>Sefer.</b> 3 ada, 30 bölüm, 90 yıldız.', '<b>A campaign.</b> 3 isles, 30 stages, 90 stars.'),
        t("<b>Boss'lar.</b> Her birinin güçlü ve zayıf olduğu elementler var. Yenersen oyunun kuralını değiştiren bir Efsane kart seçersin.", '<b>Bosses.</b> Each is strong against some elements and weak to others. Win, and you pick a Legend card that changes the rules.'),
        t('<b>Öz Ağacı.</b> Açtığın her düğüm bütün savaşlarda geçerli.', '<b>The Essence Tree.</b> Every node you open counts in every battle.'),
        t('<b>Kaldığın yerden.</b> Savaşın ortasında çıksan da oyun seni bekler.', '<b>Pick up where you left off.</b> Leave in the middle of a battle and it waits for you.'),
      ]],
      ['p', t('Reklam yok, satın alma yok, hesap yok. Essentia hâlâ geliştiriliyor; hazır olduğunda burada ve Instagram\'da duyuracağız.',
        "No ads, no purchases, no account. Essentia is still in development; we'll announce it here and on Instagram when it is ready.")],
    ],
    privacy: 'https://ehtiyarsgame.github.io/essentia/privacy.html',
  },
];

function render(g) {
  const body = g.body.map(([tag, v]) => {
    if (tag === 'ul') return `<ul>${v.map((li) => `<li${attr(li)}>${li.tr}</li>`).join('')}</ul>`;
    return `<${tag}${attr(v)}>${v.tr}</${tag}>`;
  }).join('\n        ');
  const shots = g.shots.map(([tr, en], i) => `<img src="${tr}"${en !== tr ? ` data-src-en="${en}"` : ''} alt="${g.name} ekran görüntüsü ${i + 1}" data-alt-en="${g.name} screenshot ${i + 1}" loading="lazy">`).join('\n        ');
  const media = g.video
    ? `<div class="phone tilt"><div class="screen"><video autoplay muted loop playsinline preload="metadata" src="${g.video[0]}" data-src-en="${g.video[1]}" poster="${g.video[2]}" data-poster-en="${g.video[3]}" aria-label="${g.name} oynanış videosu"></video></div><button class="sound-btn" type="button" data-sound aria-pressed="false" aria-label="Sesi aç" data-label-en="Sound on"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z"/><path class="on" d="M15.5 8.5a5 5 0 0 1 0 7"/><path class="on" d="M18.5 5.5a9 9 0 0 1 0 13"/><path class="off" d="M16 9l5 6M21 9l-5 6"/></svg></button></div>`
    : `<div class="phone tilt"><div class="screen"><img src="${g.shots[0][0]}"${g.shots[0][1] !== g.shots[0][0] ? ` data-src-en="${g.shots[0][1]}"` : ''} alt="${g.name}"></div></div>`;
  const store = g.cls === 'gp' || g.cls === 'es' ? '' : `<span class="store-badge" aria-disabled="true">${PLAY}<span><small data-en="COMING SOON TO">YAKINDA</small><b>Google Play</b></span></span>`;
  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title data-en="${esc(g.name)} — ${esc(g.tagline.en)} · Ehtiyars Game">${g.name} — ${g.tagline.tr} · Ehtiyars Game</title>
<meta name="description" content="${esc(g.lead.tr)} ${esc(g.lead.en)}">
<meta name="theme-color" content="#0a0c18">
<link rel="icon" href="/assets/brand/mark.svg" type="image/svg+xml">
<link rel="canonical" href="https://ehtiyarsgame.com/oyunlar/${g.id}/">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(g.name)} · Ehtiyars Game">
<meta property="og:description" content="${esc(g.lead.tr)}">
<meta property="og:image" content="https://ehtiyarsgame.com${g.feature[0]}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/assets/fonts/nunito-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/site.css">
</head>
<body>

${header}

<main>
  <section class="game-hero">
    <div class="bg" style="background-image:url('${g.feature[0]}')"></div>
    <div class="wrap">
      <div class="copy">
        <a class="back" href="/#oyunlar" data-en="← All games">← Tüm oyunlar</a>
        <img class="appicon" src="${g.icon}" alt="">
        <span class="chip chip-${g.cls}" style="align-self:flex-start"${attr(g.chip)}>${g.chip.tr}</span>
        <h1>${g.name}</h1>
        <p class="lead"${attr(g.tagline)}><b>${g.tagline.tr}</b></p>
        <p class="lead"${attr(g.lead)}>${g.lead.tr}</p>
        <div class="facts">${g.facts.map((f) => `<span${attr(f)}>${f.tr}</span>`).join('')}</div>
        <div class="row">${store}</div>
      </div>
      <div class="hero-visual">${media}</div>
    </div>
  </section>

  <section class="section" style="padding-top:24px">
    <div class="wrap">
      <div class="shots reveal" aria-label="${g.name} ekran görüntüleri">
        ${shots}
      </div>
    </div>
  </section>

  <section class="section" style="padding-top:0">
    <div class="wrap">
      <div class="prose reveal">
        ${body}
        <p class="muted" style="font-size:15px"><a href="${g.privacy}" data-en="Privacy policy">Gizlilik politikası</a></p>
      </div>
    </div>
  </section>
</main>

${footer}

<script src="/assets/js/site.js"></script>
</body>
</html>
`;
}

for (const g of GAMES) {
  const dir = join(WEB, 'oyunlar', g.id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), render(g));
  console.log('oyunlar/' + g.id + '/index.html');
}
