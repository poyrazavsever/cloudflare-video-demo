// Yazılımcı Kaynak Rehberi — tek dosyalık Cloudflare Worker.
// GET /              -> HTML/CSS/JS arayüzü
// GET /api/resources -> kaynak listesi (JSON)

const RESOURCES = [
  {
    id: 1,
    title: "MDN JavaScript Rehberi",
    description: "Temel sözdiziminden ileri konulara kadar JavaScript'i adım adım anlatan resmî rehber.",
    category: "JavaScript",
    url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
  },
  {
    id: 2,
    title: "TypeScript El Kitabı",
    description: "JavaScript'e tip sistemi ekleyen TypeScript'in resmî el kitabı.",
    category: "JavaScript",
    url: "https://www.typescriptlang.org/docs/handbook/intro.html",
  },
  {
    id: 3,
    title: "React Dokümantasyonu",
    description: "Bileşen tabanlı arayüz geliştirmeyi öğreten resmî React dokümantasyonu.",
    category: "Frontend",
    url: "https://react.dev/learn",
  },
  {
    id: 4,
    title: "MDN CSS Başvurusu",
    description: "Seçiciler, düzen (Flexbox, Grid) ve tüm CSS özellikleri için başvuru kaynağı.",
    category: "Frontend",
    url: "https://developer.mozilla.org/en-US/docs/Web/CSS",
  },
  {
    id: 5,
    title: "Node.js API Dokümantasyonu",
    description: "Sunucu tarafında JavaScript çalıştırmak için Node.js modüllerinin resmî belgeleri.",
    category: "Backend",
    url: "https://nodejs.org/docs/latest/api/",
  },
  {
    id: 6,
    title: "Cloudflare Workers Dokümantasyonu",
    description: "Kodunuzu Cloudflare ağında, sunucu yönetmeden çalıştırmanın resmî rehberi.",
    category: "Backend",
    url: "https://developers.cloudflare.com/workers/",
  },
];

const HTML = `<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Yazılımcı Kaynak Rehberi</title>
  <style>
    :root {
      --bg: #ffffff;
      --text: #1a1a1a;
      --muted: #5f6368;
      --border: #e5e5e5;
      --accent: #d62828;
      --accent-soft: #fdecec;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--text);
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      line-height: 1.5;
    }
    .container { max-width: 960px; margin: 0 auto; padding: 0 16px; }
    header { border-top: 4px solid var(--accent); padding: 32px 0 16px; }
    h1 { margin: 0 0 4px; font-size: 1.75rem; }
    h1 span { color: var(--accent); }
    header p { margin: 0; color: var(--muted); }
    .controls { display: flex; flex-wrap: wrap; gap: 12px; margin: 16px 0 24px; }
    .search {
      flex: 1 1 240px;
      padding: 10px 12px;
      font: inherit;
      border: 1px solid var(--border);
      border-radius: 8px;
    }
    .search:focus { outline: 2px solid var(--accent); border-color: transparent; }
    .filters { display: flex; flex-wrap: wrap; gap: 8px; }
    .filters button {
      padding: 8px 14px;
      font: inherit;
      font-size: 0.9rem;
      color: var(--text);
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 999px;
      cursor: pointer;
    }
    .filters button.active { background: var(--accent); border-color: var(--accent); color: #fff; }
    .grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); }
    .card {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 18px;
      border: 1px solid var(--border);
      border-radius: 12px;
      transition: border-color .15s, box-shadow .15s;
    }
    .card:hover { border-color: var(--accent); box-shadow: 0 4px 14px rgba(0,0,0,.06); }
    .badge {
      align-self: flex-start;
      padding: 2px 10px;
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--accent);
      background: var(--accent-soft);
      border-radius: 999px;
    }
    .card h2 { margin: 0; font-size: 1.1rem; }
    .card p { margin: 0; color: var(--muted); flex: 1; }
    .card a { color: var(--accent); font-weight: 600; text-decoration: none; }
    .card a:hover { text-decoration: underline; }
    .status { color: var(--muted); text-align: center; padding: 32px 0; }
    footer { margin: 40px 0 24px; color: var(--muted); font-size: 0.85rem; text-align: center; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>Yazılımcı <span>Kaynak Rehberi</span></h1>
      <p>Öğrenmeye başlamak için seçilmiş resmî dokümantasyonlar.</p>
    </header>

    <div class="controls">
      <input id="search" class="search" type="search" placeholder="Başlığa göre ara..." aria-label="Başlığa göre ara">
      <div class="filters" id="filters">
        <button type="button" data-category="Tümü" class="active">Tümü</button>
        <button type="button" data-category="JavaScript">JavaScript</button>
        <button type="button" data-category="Frontend">Frontend</button>
        <button type="button" data-category="Backend">Backend</button>
      </div>
    </div>

    <main id="list" class="grid" aria-live="polite"></main>
    <p id="status" class="status">Kaynaklar yükleniyor...</p>

    <footer>Cloudflare Workers ile çalışıyor.</footer>
  </div>

  <script>
    var resources = [];
    var activeCategory = "Tümü";
    var searchInput = document.getElementById("search");
    var list = document.getElementById("list");
    var statusEl = document.getElementById("status");

    function render() {
      var query = searchInput.value.trim().toLocaleLowerCase("tr");
      var filtered = resources.filter(function (r) {
        var matchesCategory = activeCategory === "Tümü" || r.category === activeCategory;
        var matchesQuery = r.title.toLocaleLowerCase("tr").indexOf(query) !== -1;
        return matchesCategory && matchesQuery;
      });

      list.innerHTML = "";
      filtered.forEach(function (r) {
        var card = document.createElement("article");
        card.className = "card";

        var badge = document.createElement("span");
        badge.className = "badge";
        badge.textContent = r.category;

        var title = document.createElement("h2");
        title.textContent = r.title;

        var desc = document.createElement("p");
        desc.textContent = r.description;

        var link = document.createElement("a");
        link.href = r.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Kaynağa git →";

        card.append(badge, title, desc, link);
        list.appendChild(card);
      });

      statusEl.textContent = filtered.length === 0 ? "Aramanıza uygun kaynak bulunamadı." : "";
      statusEl.hidden = filtered.length !== 0;
    }

    document.getElementById("filters").addEventListener("click", function (e) {
      var btn = e.target.closest("button");
      if (!btn) return;
      activeCategory = btn.dataset.category;
      document.querySelectorAll("#filters button").forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
      render();
    });

    searchInput.addEventListener("input", render);

    fetch("/api/resources")
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        resources = data;
        render();
      })
      .catch(function () {
        statusEl.textContent = "Kaynaklar yüklenemedi. Lütfen sayfayı yenileyin.";
      });
  </script>
</body>
</html>`;

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (request.method !== "GET") {
      return new Response("Method Not Allowed", { status: 405, headers: { Allow: "GET" } });
    }

    if (url.pathname === "/") {
      return new Response(HTML, {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }

    if (url.pathname === "/api/resources") {
      return Response.json(RESOURCES);
    }

    return new Response("Sayfa bulunamadı", {
      status: 404,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  },
};
