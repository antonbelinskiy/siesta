import { describe, expect, it } from "vitest";
import { indexNowBody, pageUrlsFromSitemap } from "./indexnow";

const xml = `<?xml version="1.0"?><urlset>
<url><loc>https://siestakhm.com</loc><image:image><image:loc>https://siestakhm.com/a.jpg</image:loc></image:image></url>
<url><loc>https://siestakhm.com/tours?a=1&amp;b=2</loc></url>
</urlset>`;

describe("indexnow", () => {
  it("takes page urls, not image urls", () => {
    expect(pageUrlsFromSitemap(xml)).toEqual(["https://siestakhm.com", "https://siestakhm.com/tours?a=1&b=2"]);
    expect(pageUrlsFromSitemap("")).toEqual([]);
  });
  it("builds the request body", () => {
    expect(indexNowBody("https://siestakhm.com/", "abc", ["https://siestakhm.com/faq"])).toEqual({
      host: "siestakhm.com",
      key: "abc",
      keyLocation: "https://siestakhm.com/abc.txt",
      urlList: ["https://siestakhm.com/faq"],
    });
  });
});
