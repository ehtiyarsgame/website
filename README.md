# ehtiyarsgame.com

Ehtiyars Game'in kurumsal sitesi: stüdyo, oyunlar, haberler, iletişim. Türkçe ve İngilizce.
Eski tanıtım sitesi `ehtiyarsgame.github.io` olduğu gibi duruyor; gizlilik politikaları,
basın kiti ve `app-ads.txt` orada kalır (Play Console ve AdMob o adresleri biliyor).

## Yapı

- `index.html` — ana sayfa (elle yazılır)
- `oyunlar/<id>/index.html` — oyun sayfaları, `tools/build-pages.mjs` üretir; elle düzenleme
- `assets/` — `tools/build-assets.mjs` kardeş depolardan toplar (WebP, video, Nunito)
- `CNAME` — GitHub Pages özel alan adı: ehtiyarsgame.com

Sayfalar Türkçe yazılır; İngilizcesi öğenin `data-en` özniteliğindedir. Görsel/video için
`data-src-en`, `data-poster-en`, alt metin için `data-alt-en`. `assets/js/site.js` dili seçer
(ilk ziyarette tarayıcı dili, sonra kullanıcının seçimi).

## Çalışma

```bash
node tools/build-assets.mjs   # görseller değişince (FFMPEG ortam değişkeni ffmpeg'in yolunu verebilir)
node tools/build-pages.mjs    # oyun metinleri ya da üst çubuk/alt bilgi değişince
node tools/serve.mjs          # http://localhost:5180/
```

## Yeni oyun ya da haber eklemek

- Oyun: `tools/build-pages.mjs` içindeki `GAMES` listesine bir kayıt, `index.html`'deki
  oyun ızgarasına bir kart, `sitemap.xml`'e bir satır.
- Haber: `index.html` → `#haberler` bölümüne en üste bir `<article class="post">`.

## Alan adı

Hostinger'da yalnızca alan adı var (barındırma yok). DNS:
`A @` → 185.199.108.153 / .109 / .110 / .111 (GitHub Pages), `CNAME www` → ehtiyarsgame.github.io.
E-posta kayıtları (SPF `-all`, DMARC `reject`) "bu alan adından e-posta gönderilmez" demektir;
alan adına e-posta açılırsa değişmeleri gerekir.
