import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const SITEMAP_INDEX_PATH = path.join(PUBLIC_DIR, "sitemap.xml");
const TRANSIENT_WRITE_ERROR_CODES = new Set([
  "EACCES",
  "EBUSY",
  "EPERM",
  "UNKNOWN",
]);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function decodeXml(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function extractLocs(xml) {
  return [...xml.matchAll(/<loc>([\s\S]*?)<\/loc>/g)].map((match) =>
    decodeXml(match[1].trim()),
  );
}

function getLocalSitemapPath(sitemapUrl) {
  const url = new URL(sitemapUrl);
  const relativePath = decodeURIComponent(url.pathname.replace(/^\/+/, ""));
  return path.join(PUBLIC_DIR, relativePath);
}

function titleCase(str) {
  return str.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

function getDisplayPath(urlValue) {
  const url = new URL(urlValue);
  return `${url.pathname}${url.search}${url.hash}` || urlValue;
}

async function loadGoneUrlSet() {
  const filePath = path.join(ROOT_DIR, "src/config/goneUrls.ts");
  const contents = await fs.readFile(filePath, "utf8").catch(() => "");
  const urls = [...contents.matchAll(/"([^"]+)"/g)].map((m) =>
    m[1].toLowerCase(),
  );
  return new Set(urls);
}

const goneUrlSet = await loadGoneUrlSet();

const PROBLEMATIC_BLOG_SLUGS = new Set([
  "dubai-property-rules-if-you-leave-uae",
  "dubai-vs-abu-dhabi-property-returns",
  "can-foreigners-buy-property-in-abu-dhabi",
]);

const PROBLEMATIC_DEV_SLUGS = new Set([
  "alta-real-estate-development",
  "sanzen-developments",
  "ora-developers",
  "oikos",
  "royal-residential-invesment",
]);

function parseUrl(urlValue) {
  const url = new URL(urlValue);
  const pathname = url.pathname;

  // 1. Omit old /blogs/ URLs (plural) as requested
  if (pathname.includes("/blogs/")) {
    return null;
  }

  // 2. Omit old root /videos URL (e.g. /videos or /ar/videos) as requested
  if (
    pathname === "/videos" ||
    pathname === "/ar/videos" ||
    pathname === "/videos/" ||
    pathname === "/ar/videos/"
  ) {
    return null;
  }

  // 3. Omit old root /contact URL (e.g. /contact or /ar/contact) as requested
  if (
    pathname === "/contact" ||
    pathname === "/ar/contact" ||
    pathname === "/contact/" ||
    pathname === "/ar/contact/"
  ) {
    return null;
  }

  // 4. Omit old root blog URLs like /blog/some-slug without country prefix (new structure uses /country/blog/...)
  const isArabic = pathname.startsWith("/ar/") || pathname === "/ar";
  const cleanPathForBlog = isArabic
    ? pathname.replace(/^\/ar/, "") || "/"
    : pathname;
  if (
    cleanPathForBlog === "/blog" ||
    cleanPathForBlog === "/blog/" ||
    cleanPathForBlog.startsWith("/blog/")
  ) {
    return null;
  }

  // 4b. Omit old /explore-developers URLs (new structure uses /country/developers/...)
  if (
    cleanPathForBlog === "/explore-developers" ||
    cleanPathForBlog === "/explore-developers/" ||
    cleanPathForBlog.startsWith("/explore-developers/")
  ) {
    return null;
  }

  // 5. Filter gone URLs
  const cleanPathLower = pathname.toLowerCase().replace(/\/+$/, "");
  if (goneUrlSet.has(cleanPathLower)) {
    return null;
  }

  // 6. Filter problematic Arabic blogs & developers
  if (isArabic) {
    for (const blogSlug of PROBLEMATIC_BLOG_SLUGS) {
      if (pathname.includes(`/blog/${blogSlug}`)) return null;
    }
    for (const devSlug of PROBLEMATIC_DEV_SLUGS) {
      if (pathname.includes(`/developers/${devSlug}`)) return null;
    }
  }

  const cleanPath = isArabic ? pathname.replace(/^\/ar/, "") || "/" : pathname;

  const pathParts = cleanPath.split("/").filter(Boolean);

  let country = "global";
  if (pathParts.length > 0) {
    const firstPart = pathParts[0].toLowerCase();
    if (["uae", "greece", "oman", "saudi"].includes(firstPart)) {
      country = firstPart;
    }
  }

  const knownCities = [
    "dubai",
    "abu-dhabi",
    "sharjah",
    "ras-al-khaimah",
    "umm-al-quwain",
    "ajman",
    "fujairah",
    "athens",
  ];
  let city = "general";
  if (country !== "global" && pathParts.length > 1) {
    if (knownCities.includes(pathParts[1].toLowerCase())) {
      city = pathParts[1].toLowerCase();
    }
  }

  let category = "General & Corporate Information";

  // Categorization Hierarchy - ORDER IS CRITICAL!
  if (
    pathname.includes("/videos") ||
    pathname.includes("/video") ||
    pathname.includes("virtual-tours")
  ) {
    category = "Videos & Visual Tours";
  } else if (
    pathname.includes("/projects") ||
    pathname.includes("/project") ||
    pathname.includes("/best-project") ||
    pathname.includes("/best-payment-plans")
  ) {
    category = "Projects & Developments";
  } else if (pathname.includes("/property-detail")) {
    category = "Individual Property Details"; // SEPARATE SECTION!
  } else if (
    pathname.includes("/questions") ||
    pathname.includes("/question")
  ) {
    category = "Questions & FAQs";
  } else if (pathname.includes("/blog")) {
    category = "Blogs & Articles";
  } else if (
    pathname.includes("/developers") ||
    pathname.includes("/developer") ||
    pathname.includes("/explore-developers")
  ) {
    category = "Developers";
  } else if (
    pathname.includes("/services") ||
    pathname.includes("/service") ||
    pathname.includes("/mortgage") ||
    pathname.includes("/price-tracker") ||
    pathname.includes("/ai-real-estate-agent") ||
    pathname.includes("/map-view") ||
    pathname.includes("/tools")
  ) {
    category = "Services & Tools";
  } else if (
    pathname.includes("/communities") ||
    pathname.includes("/community") ||
    pathname.includes("/explore-communities") ||
    pathname.includes("/luxury-properties") ||
    pathname.includes("/properties") ||
    pathname.includes("/sale") ||
    pathname.includes("/rent") ||
    pathname.includes("/offplan") ||
    pathname.includes("/resale") ||
    country !== "global"
  ) {
    category = "City & Community Listings";
  }

  return {
    rawUrl: urlValue,
    pathname,
    isArabic,
    lang: isArabic ? "ar" : "en",
    country,
    city,
    category,
  };
}

const SECTION_ORDER = [
  "Projects & Developments",
  "Individual Property Details",
  "City & Community Listings",
  "Videos & Visual Tours",
  "Questions & FAQs",
  "Blogs & Articles",
  "Services & Tools",
  "Developers",
  "General & Corporate Information",
];

const SECTION_SLUGS = {
  "Projects & Developments": "projects",
  "Individual Property Details": "properties",
  "City & Community Listings": "listings",
  "Videos & Visual Tours": "videos",
  "Questions & FAQs": "questions",
  "Blogs & Articles": "blogs",
  "Services & Tools": "services",
  Developers: "developers",
  "General & Corporate Information": "general",
};

const ARABIC_COUNTRY_LABELS = {
  global: "عالمي / عام",
  uae: "الإمارات",
  greece: "اليونان",
  dubai: "دبي",
  "abu-dhabi": "أبوظبي",
  sharjah: "الشارقة",
  "ras-al-khaimah": "رأس الخيمة",
  "umm-al-quwain": "أم القيوين",
  athens: "أثينا",
  general: "عام",
};

const ARABIC_SECTION_LABELS = {
  "Projects & Developments": "المشاريع والتطوير العقاري",
  "Individual Property Details": "عروض العقارات التفصيلية",
  "City & Community Listings": "صفحات عقارات المدن والمناطق",
  "Videos & Visual Tours": "الفيديوهات والجولات الافتراضية",
  "Questions & FAQs": "الأسئلة الشائعة والإجابات",
  "Blogs & Articles": "المدونة والمقالات",
  "Services & Tools": "الخدمات والأدوات العقارية",
  Developers: "المطورون العقاريون",
  "General & Corporate Information": "الصفحات العامة والمعلومات",
};

const ENGLISH_SECTION_LABELS = {
  "Projects & Developments": "Projects & Developments",
  "Individual Property Details": "Individual Property Details",
  "City & Community Listings": "City & Community Listings",
  "Videos & Visual Tours": "Videos & Visual Tours",
  "Questions & FAQs": "Questions & FAQs",
  "Blogs & Articles": "Blogs & Articles",
  "Services & Tools": "Services & Tools",
  Developers: "Real Estate Developers",
  "General & Corporate Information": "General & Corporate Information",
};

function renderSitemapHtml({ title, subtitle, lang, urls, navLinks }) {
  const isAr = lang === "ar";
  const dir = isAr ? "rtl" : "ltr";
  const generatedAt = new Date().toLocaleDateString(isAr ? "ar-AE" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const categoryMap = new Map();
  urls.forEach((item) => {
    const key = item.category;
    if (!categoryMap.has(key)) categoryMap.set(key, []);
    categoryMap.get(key).push(item);
  });

  // Sort categories according to SECTION_ORDER
  const sortedCategories = Array.from(categoryMap.keys()).sort((a, b) => {
    const indexA = SECTION_ORDER.indexOf(a);
    const indexB = SECTION_ORDER.indexOf(b);
    return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB);
  });

  const sectionNav = sortedCategories
    .map((cat) => {
      const list = categoryMap.get(cat);
      const catLabel = isAr
        ? ARABIC_SECTION_LABELS[cat] || cat
        : ENGLISH_SECTION_LABELS[cat] || cat;
      const slug = SECTION_SLUGS[cat] || "sec";
      return `          <a href="#${slug}" class="quick-nav-btn">${escapeHtml(catLabel)} <span class="nav-count">(${list.length.toLocaleString()})</span></a>`;
    })
    .join("\n");

  const sectionsHtml = sortedCategories
    .map((cat) => {
      const list = categoryMap.get(cat);
      const catLabel = isAr
        ? ARABIC_SECTION_LABELS[cat] || cat
        : ENGLISH_SECTION_LABELS[cat] || cat;
      const slug = SECTION_SLUGS[cat] || "sec";
      const linksHtml = list
        .map((item) => {
          const href = escapeHtml(item.rawUrl);
          const label = escapeHtml(getDisplayPath(item.rawUrl));
          return `          <li class="sitemap-link-item"><a href="${href}" target="_blank" rel="noopener">${label}</a></li>`;
        })
        .join("\n");

      return `      <section id="${slug}" class="sitemap-card">
        <div class="card-header">
          <h2>${escapeHtml(catLabel)}</h2>
          <span class="badge">${list.length.toLocaleString()} ${isAr ? "رابط" : "links"}</span>
        </div>
        <ol class="links-list">
${linksHtml}
        </ol>
      </section>`;
    })
    .join("\n\n");

  const navLinksHtml = navLinks
    .map((link) => {
      const activeClass = link.active ? 'class="active-link"' : "";
      return `        <a href="${escapeHtml(link.href)}" ${activeClass}>${escapeHtml(link.label)}</a>`;
    })
    .join("\n");

  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)} | APIL Properties</title>
    <meta name="robots" content="index, follow">
    <style>
      :root {
        --bg: #f8fafc;
        --card-bg: #ffffff;
        --text: #0f172a;
        --muted: #64748b;
        --line: #e2e8f0;
        --brand: #c2a349;
        --brand-dark: #06182b;
        --link: #0284c7;
        --link-hover: #0369a1;
      }

      * { box-sizing: border-box; }

      html {
        scroll-behavior: smooth;
      }

      body {
        margin: 0;
        background: var(--bg);
        color: var(--text);
        font-family: ${isAr ? "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif" : "Arial, Helvetica, sans-serif"};
        line-height: 1.6;
        direction: ${dir};
      }

      header {
        background: var(--brand-dark);
        color: #ffffff;
        padding: 36px 20px 28px;
        border-bottom: 4px solid var(--brand);
      }

      .header-container {
        max-width: 1200px;
        margin: 0 auto;
      }

      h1 {
        margin: 0 0 8px;
        font-size: clamp(24px, 4vw, 36px);
        font-weight: 800;
        color: #ffffff;
        letter-spacing: -0.5px;
      }

      .subtitle {
        color: #94a3b8;
        font-size: 15px;
        margin-bottom: 20px;
      }

      .nav-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-top: 16px;
      }

      .nav-bar a {
        background: rgba(255, 255, 255, 0.08);
        color: #e2e8f0;
        padding: 8px 16px;
        border-radius: 6px;
        text-decoration: none;
        font-size: 14px;
        font-weight: 600;
        border: 1px solid rgba(255, 255, 255, 0.15);
        transition: all 0.2s ease;
      }

      .nav-bar a:hover {
        background: var(--brand);
        color: #ffffff;
        border-color: var(--brand);
      }

      .nav-bar a.active-link {
        background: var(--brand);
        color: #ffffff;
        border-color: var(--brand);
      }

      main {
        max-width: 1200px;
        margin: 0 auto;
        padding: 32px 20px 60px;
      }

      .search-box {
        margin-bottom: 24px;
      }

      .search-box input {
        width: 100%;
        padding: 14px 20px;
        font-size: 16px;
        border: 2px solid var(--line);
        border-radius: 10px;
        background: #ffffff;
        color: var(--text);
        box-shadow: 0 2px 8px rgba(0,0,0,0.04);
        outline: none;
        transition: border-color 0.2s ease;
      }

      .search-box input:focus {
        border-color: var(--brand);
      }

      .quick-nav {
        background: var(--card-bg);
        border: 1px solid var(--line);
        border-radius: 12px;
        padding: 24px;
        margin-bottom: 32px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
      }

      .quick-nav h3 {
        margin: 0 0 16px;
        font-size: 18px;
        font-weight: 700;
        color: var(--brand-dark);
      }

      .nav-buttons-container {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
      }

      .quick-nav-btn {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 10px 18px;
        background: #f8fafc;
        border: 1.5px solid var(--brand);
        border-radius: 30px;
        color: var(--brand-dark);
        text-decoration: none;
        font-size: 14px;
        font-weight: 700;
        transition: all 0.2s ease;
      }

      .quick-nav-btn:hover {
        background: var(--brand);
        color: #ffffff;
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(194, 163, 73, 0.3);
      }

      .quick-nav-btn .nav-count {
        background: #e2e8f0;
        color: #334155;
        font-size: 12px;
        padding: 2px 8px;
        border-radius: 12px;
        font-weight: 600;
      }

      .quick-nav-btn:hover .nav-count {
        background: rgba(255, 255, 255, 0.25);
        color: #ffffff;
      }

      .sitemap-card {
        background: var(--card-bg);
        border: 1px solid var(--line);
        border-radius: 12px;
        margin-bottom: 32px;
        overflow: hidden;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
        scroll-margin-top: 24px;
      }

      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 18px 24px;
        background: #f1f5f9;
        border-bottom: 1px solid var(--line);
      }

      .card-header h2 {
        margin: 0;
        font-size: 20px;
        font-weight: 700;
        color: var(--brand-dark);
      }

      .badge {
        background: #e2e8f0;
        color: #334155;
        font-size: 13px;
        font-weight: 700;
        padding: 4px 12px;
        border-radius: 20px;
      }

      .links-list {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
        gap: 10px 24px;
        padding: 20px 24px 24px ${isAr ? "24px" : "40px"};
        margin: 0;
      }

      .links-list li {
        margin-bottom: 4px;
      }

      .links-list a {
        color: var(--link);
        text-decoration: none;
        font-size: 14px;
        word-break: break-all;
        transition: color 0.15s ease;
      }

      .links-list a:hover {
        color: var(--brand);
        text-decoration: underline;
      }

      footer.site-footer {
        text-align: center;
        padding: 28px 20px;
        font-size: 14px;
        color: var(--muted);
        border-top: 1px solid var(--line);
        background: #ffffff;
      }
    </style>
  </head>
  <body>
    <header>
      <div class="header-container">
        <h1>${escapeHtml(title)}</h1>
        <div class="subtitle">${escapeHtml(subtitle)} (${urls.length.toLocaleString()} ${isAr ? "رابط" : "links"}) • ${escapeHtml(generatedAt)}</div>
        ${navLinksHtml ? `<div class="nav-bar">\n${navLinksHtml}\n        </div>` : ""}
      </div>
    </header>

    <main>
      <div class="search-box">
        <input type="search" id="sitemapSearch" placeholder="${isAr ? "ابحث في روابط خريطة الموقع... (مثال: دبي، شقق، للبيع)" : "Search sitemap links... (e.g. Dubai, Offplan, Sale)"}" onkeyup="filterSitemapLinks()" />
      </div>

      <nav class="quick-nav" aria-label="Quick Navigation">
        <h3>${isAr ? "انتقل سريعاً إلى أقسام خريطة الموقع" : "Quick Section Navigation"}</h3>
        <div class="nav-buttons-container">
${sectionNav}
        </div>
      </nav>

${sectionsHtml}
    </main>

    <footer class="site-footer">
      &copy; ${new Date().getFullYear()} APIL Properties. ${isAr ? "جميع الحقوق محفوظة." : "All Rights Reserved."}
    </footer>

    <script>
      function filterSitemapLinks() {
        var input = document.getElementById('sitemapSearch');
        var filter = input.value.toLowerCase().trim();
        var items = document.getElementsByClassName('sitemap-link-item');
        var cards = document.getElementsByClassName('sitemap-card');

        for (var i = 0; i < items.length; i++) {
          var text = items[i].textContent || items[i].innerText;
          if (text.toLowerCase().indexOf(filter) > -1) {
            items[i].style.display = "";
          } else {
            items[i].style.display = "none";
          }
        }

        for (var j = 0; j < cards.length; j++) {
          var cardItems = cards[j].getElementsByClassName('sitemap-link-item');
          var visibleCount = 0;
          for (var k = 0; k < cardItems.length; k++) {
            if (cardItems[k].style.display !== "none") {
              visibleCount++;
            }
          }
          if (visibleCount === 0 && filter !== "") {
            cards[j].style.display = "none";
          } else {
            cards[j].style.display = "";
          }
        }
      }
    </script>
  </body>
</html>`;
}

async function writeHtmlFile(filePath, content) {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });

  for (let attempt = 0; attempt < 6; attempt += 1) {
    try {
      await fs.writeFile(filePath, content, "utf8");
      return;
    } catch (error) {
      const isTransient = TRANSIENT_WRITE_ERROR_CODES.has(error?.code);
      if (!isTransient || attempt === 5) throw error;

      await sleep(100 * 2 ** attempt);
    }
  }
}

async function main() {
  const sitemapIndexXml = await fs.readFile(SITEMAP_INDEX_PATH, "utf8");
  const sitemapUrls = extractLocs(sitemapIndexXml);
  const seenUrls = new Set();
  const allParsedUrls = [];

  for (const sitemapUrl of sitemapUrls) {
    const sitemapPath = getLocalSitemapPath(sitemapUrl);
    try {
      const sitemapXml = await fs.readFile(sitemapPath, "utf8");
      const urls = extractLocs(sitemapXml);
      for (const urlVal of urls) {
        if (seenUrls.has(urlVal)) continue;
        seenUrls.add(urlVal);
        const parsed = parseUrl(urlVal);
        if (parsed) {
          allParsedUrls.push(parsed);
        }
      }
    } catch {
      // ignore
    }
  }

  const countries = Array.from(
    new Set(allParsedUrls.map((item) => item.country)),
  );

  // 1. Main English HTML Sitemap (public/sitemap.html & public/sitemap-en.html)
  const enUrls = allParsedUrls.filter((item) => !item.isArabic);
  const enNavLinks = [
    { label: "UAE Sitemap", href: "/uae/sitemap.html" },
    { label: "Greece Sitemap", href: "/greece/sitemap.html" },
  ];

  const mainEnHtml = renderSitemapHtml({
    title: "APIL Properties HTML Sitemap",
    subtitle: "Complete English Directory & Structured Sitemap",
    lang: "en",
    urls: enUrls,
    navLinks: enNavLinks,
  });

  await writeHtmlFile(path.join(PUBLIC_DIR, "sitemap.html"), mainEnHtml);
  await writeHtmlFile(path.join(PUBLIC_DIR, "sitemap-en.html"), mainEnHtml);

  // 2. Main Arabic HTML Sitemap (public/ar/sitemap.html & public/sitemap-ar.html)
  const arUrls = allParsedUrls.filter((item) => item.isArabic);
  const arNavLinks = [
    { label: "خريطة موقع الإمارات", href: "/ar/uae/sitemap.html" },
    { label: "خريطة موقع اليونان", href: "/ar/greece/sitemap.html" },
  ];

  const mainArHtml = renderSitemapHtml({
    title: "خريطة موقع أبيل بروبرتيز",
    subtitle: "دليل ورابط الصفحات المنظمة باللغة العربية",
    lang: "ar",
    urls: arUrls,
    navLinks: arNavLinks,
  });

  await writeHtmlFile(path.join(PUBLIC_DIR, "ar/sitemap.html"), mainArHtml);
  await writeHtmlFile(path.join(PUBLIC_DIR, "sitemap-ar.html"), mainArHtml);

  // 3. Country-specific HTML Sitemaps (EN & AR for each country)
  for (const cSlug of countries) {
    if (cSlug === "global") continue;

    const countryNameEn = titleCase(cSlug);
    const countryNameAr = ARABIC_COUNTRY_LABELS[cSlug] || titleCase(cSlug);

    // English Country HTML Sitemap (includes country-specific & global site pages)
    const countryEnUrls = enUrls.filter(
      (item) => item.country === cSlug || item.country === "global",
    );
    if (countryEnUrls.length) {
      const countryEnNav = [];

      const htmlEn = renderSitemapHtml({
        title: `APIL Properties ${countryNameEn} HTML Sitemap`,
        subtitle: `Page directory and structured links for ${countryNameEn}`,
        lang: "en",
        urls: countryEnUrls,
        navLinks: countryEnNav,
      });

      await writeHtmlFile(
        path.join(PUBLIC_DIR, `${cSlug}/sitemap.html`),
        htmlEn,
      );
      await writeHtmlFile(
        path.join(PUBLIC_DIR, `sitemap-${cSlug}.html`),
        htmlEn,
      );
    }

    // Arabic Country HTML Sitemap (includes country-specific & global site pages)
    const countryArUrls = arUrls.filter(
      (item) => item.country === cSlug || item.country === "global",
    );
    if (countryArUrls.length) {
      const countryArNav = [];

      const htmlAr = renderSitemapHtml({
        title: `خريطة موقع ${countryNameAr} - أبيل بروبرتيز`,
        subtitle: `دليل ورابط الصفحات الخاصة بـ ${countryNameAr} باللغة العربية`,
        lang: "ar",
        urls: countryArUrls,
        navLinks: countryArNav,
      });

      await writeHtmlFile(
        path.join(PUBLIC_DIR, `ar/${cSlug}/sitemap.html`),
        htmlAr,
      );
      await writeHtmlFile(
        path.join(PUBLIC_DIR, `sitemap-ar-${cSlug}.html`),
        htmlAr,
      );
    }
  }

  console.log(
    `[html-sitemap] successfully generated country-wise & language-wise HTML sitemaps:`,
  );
  console.log(` - /sitemap.html (${enUrls.length} English links)`);
  console.log(` - /ar/sitemap.html (${arUrls.length} Arabic links)`);
  console.log(
    ` - Country sitemaps: ${countries
      .filter((c) => c !== "global")
      .map((c) => `/${c}/sitemap.html & /ar/${c}/sitemap.html`)
      .join(", ")}`,
  );
}

main().catch((error) => {
  console.error("[html-sitemap] failed:", error);
  process.exitCode = 1;
});
