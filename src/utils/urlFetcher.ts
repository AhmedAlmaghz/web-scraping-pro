export interface FetchedPage {
  title: string;
  bodyHtml: string;
  finalUrl: string;
}

const PROXIES = [
  (u: string) => `https://api.allorigins.win/raw?url=${encodeURIComponent(u)}`,
  (u: string) => `https://corsproxy.io/?url=${encodeURIComponent(u)}`,
];

export async function fetchExternalPage(rawUrl: string): Promise<FetchedPage> {
  let url = rawUrl.trim();
  if (!/^https?:\/\//i.test(url)) url = "https://" + url;

  for (const buildProxyUrl of PROXIES) {
    try {
      const res = await fetch(buildProxyUrl(url), { method: "GET" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const html = await res.text();
      if (!html || html.length < 20) throw new Error("محتوى فارغ");

      const parser = new DOMParser();
      const doc = parser.parseFromString(html, "text/html");

      // Strip dangerous / irrelevant tags
      doc.querySelectorAll("script, noscript, iframe, object, embed").forEach((n) => n.remove());

      // Make relative links/images absolute where possible
      doc.querySelectorAll("img[src]").forEach((img) => {
        const src = img.getAttribute("src") || "";
        try {
          img.setAttribute("src", new URL(src, url).href);
          img.setAttribute("crossorigin", "anonymous");
          img.removeAttribute("srcset");
        } catch {
          /* ignore malformed url */
        }
      });
      doc.querySelectorAll("a[href]").forEach((a) => {
        const href = a.getAttribute("href") || "";
        try {
          a.setAttribute("href", new URL(href, url).href);
        } catch {
          /* ignore */
        }
      });

      return {
        title: doc.title || url,
        bodyHtml: doc.body ? doc.body.innerHTML : html,
        finalUrl: url,
      };
    } catch (err) {
      console.warn("proxy fetch failed", err);
      continue;
    }
  }
  throw new Error(
    "تعذر جلب الصفحة. قد يمنع الموقع الوصول عبر بروكسي CORS، جرّب رابطًا آخر أو استخدم الصفحة التجريبية."
  );
}
