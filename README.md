# Yazılımcı Kaynak Rehberi

> 🎥 **Video:** [Cloudflare Nedir, Nasıl Kullanılır? Başlangıç Rehberi](https://youtu.be/3obHnu-AiNw)

Cloudflare Workers başlangıç videosu için hazırlanmış küçük bir demo. Tek bir Worker hem arayüzü hem de kaynak listesini sunar; framework, derleme adımı, veritabanı veya harici API yoktur.

## Uç noktalar

| İstek | Yanıt |
| --- | --- |
| `GET /` | HTML/CSS/JavaScript arayüzü |
| `GET /api/resources` | Kod içinde tanımlı kaynakların JSON listesi |

Arayüz, kaynakları `/api/resources` üzerinden alır; başlığa göre arama ve kategori (JavaScript, Frontend, Backend) filtrelemesi tarayıcıda yapılır.

## Dosyalar

- `src/index.js` — Worker kodu, arayüz ve kaynak listesi
- `wrangler.jsonc` — Wrangler yapılandırması
- `package.json` — betikler ve Wrangler bağımlılığı

## Yerel çalıştırma

```bash
npm install
npm run dev
```

Ardından tarayıcıda `http://localhost:8787` adresini açın.

## Yayınlama

```bash
npx wrangler login
npm run deploy
```

İlk komut Cloudflare hesabınıza giriş yapar; ikincisi Worker'ı `*.workers.dev` adresinize yayınlar.

## Kaynak ekleme

`src/index.js` içindeki `RESOURCES` dizisine `title`, `description`, `category` ve `url` alanlarıyla yeni bir nesne eklemeniz yeterli.
