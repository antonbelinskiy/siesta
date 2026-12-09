/** IndexNow: після «На прод» повідомляємо Bing та іншим рушіям про сторінки сайту. */

/** Адреси сторінок із sitemap.xml: лише <url><loc>, без <image:loc>. */
export function pageUrlsFromSitemap(xml: string): string[] {
  const urls: string[] = [];
  for (const block of xml.match(/<url>[\s\S]*?<\/url>/g) ?? []) {
    const m = block.replace(/<image:image>[\s\S]*?<\/image:image>/g, "").match(/<loc>\s*([^<]+?)\s*<\/loc>/);
    if (m) urls.push(m[1].replace(/&amp;/g, "&"));
  }
  return urls;
}

export function indexNowBody(prodUrl: string, key: string, urlList: string[]) {
  const origin = new URL(prodUrl).origin;
  return { host: new URL(prodUrl).host, key, keyLocation: `${origin}/${key}.txt`, urlList };
}

/** Чекає, поки збереться Vercel, і надсилає всі сторінки з sitemap. Не кидає помилок. */
export async function pingIndexNow(prodUrl: string, key: string, delayMs = 3 * 60_000): Promise<void> {
  try {
    await new Promise((r) => setTimeout(r, delayMs));
    const sitemapUrl = new URL("sitemap.xml", prodUrl).href;
    const res = await fetch(sitemapUrl);
    if (!res.ok) throw new Error(`sitemap ${res.status}`);
    const urls = pageUrlsFromSitemap(await res.text());
    if (!urls.length) throw new Error("sitemap без сторінок");
    const r = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(indexNowBody(prodUrl, key, urls)),
    });
    console.log(`IndexNow: ${urls.length} URL, status ${r.status}`);
  } catch (e) {
    console.error("IndexNow failed:", (e as Error).message);
  }
}
