import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { digestDue, digestText, shows, signedJwt, weekKey, weekWindows, type Row, type WeekData } from "./gsc";

describe("signedJwt", () => {
  it("is an RS256 token for the read-only Search Console scope, verifiable with the public key", () => {
    const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
    const key = { client_email: "bot@x.iam.gserviceaccount.com", private_key: privateKey.export({ type: "pkcs8", format: "pem" }).toString() };
    const jwt = signedJwt(key, Date.UTC(2026, 11, 5, 12));
    const [h, c, sig] = jwt.split(".");
    expect(JSON.parse(Buffer.from(h, "base64url").toString())).toEqual({ alg: "RS256", typ: "JWT" });
    const claims = JSON.parse(Buffer.from(c, "base64url").toString());
    expect(claims).toMatchObject({ iss: key.client_email, scope: "https://www.googleapis.com/auth/webmasters.readonly", aud: "https://oauth2.googleapis.com/token" });
    expect(claims.exp - claims.iat).toBe(3600);
    expect(crypto.verify("RSA-SHA256", Buffer.from(`${h}.${c}`), publicKey, Buffer.from(sig, "base64url"))).toBe(true);
  });
});

describe("weekWindows", () => {
  it("ends two days ago (Search Console lags) and compares with the week before", () => {
    expect(weekWindows(new Date("2026-12-07T09:00:00Z"))).toEqual({
      current: { start: "2026-11-29", end: "2026-12-05" },
      previous: { start: "2026-11-22", end: "2026-11-28" },
    });
  });
});

describe("weekly schedule", () => {
  it("sends once a week, from Monday 10:00 Kyiv", () => {
    const monday9 = new Date("2026-12-07T07:00:00Z"); // 09:00 у Києві
    const monday10 = new Date("2026-12-07T08:05:00Z"); // 10:05 у Києві
    const wednesday = new Date("2026-12-09T12:00:00Z");
    expect(weekKey(monday10)).toBe("2026-12-07");
    expect(weekKey(wednesday)).toBe("2026-12-07");
    expect(digestDue(monday9, "2026-11-30")).toBe(false);
    expect(digestDue(monday10, "2026-11-30")).toBe(true);
    expect(digestDue(monday10, "2026-12-07")).toBe(false);
    // the bot was down on Monday: it catches up later that week
    expect(digestDue(wednesday, "2026-11-30")).toBe(true);
  });
});

const row = (query: string, page: string, impressions: number, clicks: number, position: number): Row => ({
  keys: [query, `https://siestakhm.com${page}`],
  impressions,
  clicks,
  ctr: impressions ? clicks / impressions : 0,
  position,
});

describe("shows", () => {
  it("uses the right Ukrainian plural", () => {
    expect([1, 3, 5, 11, 21, 22, 112, 1004].map(shows)).toEqual(["1 показ", "3 покази", "5 показів", "11 показів", "21 показ", "22 покази", "112 показів", "1\u00a0004 покази"]);
  });
});

describe("digestText", () => {
  const data: WeekData = {
    current: { start: "2026-11-28", end: "2026-12-04" },
    previous: { start: "2026-11-21", end: "2026-11-27" },
    totals: [
      { keys: [], clicks: 5, impressions: 199, ctr: 0.025, position: 11.43 },
      { keys: [], clicks: 0, impressions: 40, ctr: 0, position: 15 },
    ],
    queries: [
      [row("болгарія", "/countries/bulgaria", 55, 0, 11.3), row("маврикій", "/countries/mauritius", 37, 0, 10.7), row("сієста", "/", 10, 2, 3.1)],
      [row("болгарія", "/countries/bulgaria", 20, 0, 14)],
    ],
  };

  it("shows totals with change, top queries with pages, risers and near-top pages without clicks", () => {
    const text = digestText(data);
    expect(text).toContain("📈 Google, 28.11–04.12");
    expect(text).toContain("Кліки: 5 (нове) · покази: 199 (+159) · середня позиція 11,4");
    expect(text).toContain("• болгарія — 55 показів, кліків 0, поз. 11,3 → /countries/bulgaria");
    expect(text).toContain("Зросли за тиждень:\n• маврикій +37 показів → /countries/mauritius\n• болгарія +35 показів");
    expect(text).toContain("Майже в топі, але без кліків");
    // a query with clicks is not a "near top without clicks" candidate
    expect(text.split("Майже в топі")[1]).not.toContain("сієста");
  });

  it("says so when there is nothing yet", () => {
    const empty: WeekData = { ...data, totals: [null, null], queries: [[], []] };
    expect(digestText(empty)).toBe("📈 Google, 28.11–04.12\nКліки: 0 · покази: 0\n\nЗа тиждень запитів ще немає.");
  });
});
