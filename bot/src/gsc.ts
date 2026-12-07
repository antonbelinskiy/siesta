import crypto from "node:crypto";
import fs from "node:fs";

/*
 * Зведення з Google Search Console для /seo і щотижневого повідомлення (main.ts).
 * Сервісний акаунт siesta-bot-gsc має в Search Console доступ «Обмежений» (лише читання);
 * його JSON-ключ лежить на сервері поза репозиторієм (GSC_KEY_FILE). Ключ не логуємо.
 */

const SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
const TOKEN_URL = "https://oauth2.googleapis.com/token";

export type ServiceKey = { client_email: string; private_key: string };
export type Row = { keys: string[]; clicks: number; impressions: number; ctr: number; position: number };
export type Window = { start: string; end: string };

const b64url = (data: string | Buffer) => Buffer.from(data).toString("base64url");

/** JWT для обміну на токен доступу (OAuth для сервісних акаунтів), RS256 */
export function signedJwt(key: ServiceKey, now = Date.now()) {
  const iat = Math.floor(now / 1000);
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64url(JSON.stringify({ iss: key.client_email, scope: SCOPE, aud: TOKEN_URL, iat, exp: iat + 3600 }));
  const signature = crypto.sign("RSA-SHA256", Buffer.from(`${header}.${claims}`), key.private_key);
  return `${header}.${claims}.${b64url(signature)}`;
}

export function readKey(file: string): ServiceKey {
  const key = JSON.parse(fs.readFileSync(file, "utf8")) as Partial<ServiceKey>;
  if (!key.client_email || !key.private_key) throw new Error("У файлі ключа немає client_email або private_key.");
  return { client_email: key.client_email, private_key: key.private_key };
}

async function accessToken(key: ServiceKey) {
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: signedJwt(key) }),
    signal: AbortSignal.timeout(20_000),
  });
  const body = (await res.json()) as { access_token?: string; error_description?: string; error?: string };
  if (!body.access_token) throw new Error(`Google не видав токен (${res.status}): ${body.error_description ?? body.error ?? "невідома причина"}`);
  return body.access_token;
}

/** дні в часовому поясі Києва, рядком YYYY-MM-DD */
const day = (d: Date) => d.toLocaleDateString("sv-SE", { timeZone: "Europe/Kyiv" });
const shift = (d: Date, days: number) => new Date(d.getTime() + days * 864e5);

/**
 * Останні 7 днів з даними та 7 днів перед ними. Search Console віддає дані із запізненням
 * близько двох діб, тож тиждень закінчується позавчора.
 */
export function weekWindows(now = new Date()): { current: Window; previous: Window } {
  const end = shift(now, -2);
  return {
    current: { start: day(shift(end, -6)), end: day(end) },
    previous: { start: day(shift(end, -13)), end: day(shift(end, -7)) },
  };
}

export async function searchAnalytics(token: string, site: string, w: Window, dimensions: string[], rowLimit = 250): Promise<Row[]> {
  const res = await fetch(`https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ startDate: w.start, endDate: w.end, dimensions, rowLimit, type: "web" }),
    signal: AbortSignal.timeout(30_000),
  });
  const body = (await res.json()) as { rows?: Row[]; error?: { message?: string } };
  if (!res.ok) throw new Error(`Search Console відповів ${res.status}: ${body.error?.message ?? ""}`.trim());
  return body.rows ?? [];
}

export type WeekData = { current: Window; previous: Window; totals: [Row | null, Row | null]; queries: [Row[], Row[]] };

/** дані для зведення: підсумки та запити зі сторінками за два тижні */
export async function fetchWeek(keyFile: string, site: string, now = new Date()): Promise<WeekData> {
  const token = await accessToken(readKey(keyFile));
  const { current, previous } = weekWindows(now);
  const [tc, tp, qc, qp] = await Promise.all([
    searchAnalytics(token, site, current, []),
    searchAnalytics(token, site, previous, []),
    searchAnalytics(token, site, current, ["query", "page"]),
    searchAnalytics(token, site, previous, ["query", "page"]),
  ]);
  return { current, previous, totals: [tc[0] ?? null, tp[0] ?? null], queries: [qc, qp] };
}

/* ---------- текст зведення ---------- */
const num = (n: number) => Math.round(n).toLocaleString("uk-UA");
/** "1 показ", "3 покази", "5 показів" */
export function shows(n: number) {
  const v = Math.round(n);
  const ten = v % 10;
  const hundred = v % 100;
  const word = ten === 1 && hundred !== 11 ? "показ" : ten >= 2 && ten <= 4 && (hundred < 12 || hundred > 14) ? "покази" : "показів";
  return `${num(v)} ${word}`;
}
const pos = (n: number) => n.toFixed(1).replace(".", ",");
const dm = (iso: string) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}`;
const delta = (now: number, before: number) => (before ? ` (${now >= before ? "+" : "−"}${num(Math.abs(now - before))})` : now ? " (нове)" : "");
/** "/countries/bulgaria" з повної адреси */
const path = (url: string) => {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
};

export function digestText(d: WeekData, limit = 8): string {
  const [cur, prev] = d.totals;
  const c = cur ?? { clicks: 0, impressions: 0, ctr: 0, position: 0, keys: [] };
  const p = prev ?? { clicks: 0, impressions: 0, ctr: 0, position: 0, keys: [] };
  const lines = [
    `📈 Google, ${dm(d.current.start)}–${dm(d.current.end)}`,
    `Кліки: ${num(c.clicks)}${delta(c.clicks, p.clicks)} · покази: ${num(c.impressions)}${delta(c.impressions, p.impressions)}${c.impressions ? ` · середня позиція ${pos(c.position)}` : ""}`,
  ];
  const [rows, before] = d.queries;
  if (!rows.length) return [...lines, "", "За тиждень запитів ще немає."].join("\n");

  const prevImpr = new Map(before.map((r) => [r.keys.join("\u0000"), r.impressions]));
  const top = [...rows].sort((a, b) => b.impressions - a.impressions).slice(0, limit);
  lines.push("", "Найчастіші запити:");
  for (const r of top)
    lines.push(`• ${r.keys[0]} — ${shows(r.impressions)}, кліків ${num(r.clicks)}, поз. ${pos(r.position)} → ${path(r.keys[1])}`);

  const rising = rows
    .map((r) => ({ r, gain: r.impressions - (prevImpr.get(r.keys.join("\u0000")) ?? 0) }))
    .filter((x) => x.gain >= 5)
    .sort((a, b) => b.gain - a.gain)
    .slice(0, 5);
  if (rising.length) {
    lines.push("", "Зросли за тиждень:");
    for (const { r, gain } of rising) lines.push(`• ${r.keys[0]} +${shows(gain)} → ${path(r.keys[1])}`);
  }

  // Видно в Google, але не клікають: кандидати поліпшити заголовок чи текст сторінки.
  const close = rows
    .filter((r) => r.clicks === 0 && r.impressions >= 5 && r.position >= 4 && r.position <= 20)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 5);
  if (close.length) {
    lines.push("", "Майже в топі, але без кліків (варто підтягнути сторінку):");
    for (const r of close) lines.push(`• ${r.keys[0]} — поз. ${pos(r.position)}, ${shows(r.impressions)} → ${path(r.keys[1])}`);
  }
  return lines.join("\n");
}

/* ---------- «Що зробити цього тижня»: завдання для агента з кнопкою «Доручити» ---------- */
export type Suggestion = {
  /** шлях сторінки, як-от /countries/bulgaria */
  page: string;
  /** коротко для зведення */
  title: string;
  /** повне завдання агенту: звичайна задача бота з превью й «На прод» */
  prompt: string;
};

/**
 * Запити за назвою агентства, разом із набраними не в тій розкладці («ішуіеф», «cbtcnf»).
 * Їх покращують профіль у Google і посилання, а не тексти сторінок, тож завдань для них немає.
 */
export const BRAND = /si[eе]st|сі[єе]ст|сиест|сієст|ішуіеф|cbtcnf/i;

const RULES_FOR_SEO = [
  "Пиши лише перевірені факти, які не застаріють: без цін, візових правил, розкладів і обіцянок.",
  "Тексти українською, у стилі сайту. Не змінюй інших сторінок, окрім посилань на цю.",
].join(" ");

/**
 * До трьох завдань із даних тижня, по одному на сторінку:
 * - сторінка близько до топу (поз. 4–20), є покази, а кліків немає: посилити зміст;
 * - сторінка вже високо (поз. до 4), але її рідко обирають: переписати заголовок і опис для Google.
 * Запити тієї ж сторінки йдуть у завдання разом, щоб агент бачив, що саме шукають.
 */
export function suggestions(d: WeekData, max = 3, skip: ReadonlySet<string> = new Set()): Suggestion[] {
  const [rows] = d.queries;
  const byPage = new Map<string, Row[]>();
  for (const r of rows) if (!BRAND.test(r.keys[0])) byPage.set(r.keys[1], [...(byPage.get(r.keys[1]) ?? []), r]);
  const period = `${dm(d.current.start)}–${dm(d.current.end)}`;

  const pages = [...byPage.entries()]
    .map(([url, list]) => {
      const sorted = [...list].sort((a, b) => b.impressions - a.impressions);
      const impressions = list.reduce((s, r) => s + r.impressions, 0);
      const clicks = list.reduce((s, r) => s + r.clicks, 0);
      const position = list.reduce((s, r) => s + r.position * r.impressions, 0) / (impressions || 1);
      return { url, page: path(url), sorted, impressions, clicks, position };
    })
    .filter((p) => p.impressions >= 5 && !skip.has(p.page))
    .sort((a, b) => b.impressions - a.impressions);

  const out: Suggestion[] = [];
  for (const p of pages) {
    if (out.length >= max) break;
    const main = p.sorted[0].keys[0];
    const queries = p.sorted
      .slice(0, 6)
      .map((r) => `«${r.keys[0]}» (${shows(r.impressions)}, поз. ${pos(r.position)})`)
      .join(", ");
    const facts = `За даними Google Search Console за ${period} сторінка ${p.page} показується за запитами ${queries}; кліків: ${num(p.clicks)}.`;

    if (p.clicks === 0 && p.position >= 4 && p.position <= 20) {
      out.push({
        page: p.page,
        title: `Посилити ${p.page} під «${main}» (поз. ${pos(p.position)}, ${shows(p.impressions)}, 0 кліків)`,
        prompt: [
          "Завдання з тижневого SEO-зведення.",
          facts,
          `Сторінка вже близько до першої сторінки Google, але її не обирають. Посиль її, щоб вона краще відповідала тому, що шукають люди за запитом «${main}»: додай корисні розділи (для країни, наприклад, курорти чи райони, погода й море по місяцях, як дістатися з Хмельницького) і 3–5 питань-відповідей, а також посилання на цю сторінку з 1–2 доречних місць сайту.`,
          RULES_FOR_SEO,
        ].join("\n\n"),
      });
    } else if (p.position < 4 && p.impressions >= 10 && p.clicks / p.impressions < 0.03) {
      out.push({
        page: p.page,
        title: `Заголовок і опис ${p.page}: високо (поз. ${pos(p.position)}), але рідко клікають`,
        prompt: [
          "Завдання з тижневого SEO-зведення.",
          facts,
          `Сторінка вже серед перших у Google, але її рідко обирають. Перепиши для неї заголовок і опис у результатах пошуку (title і description у pageMetadata), щоб вони відповідали запиту «${main}» і пояснювали, чому варто відкрити саме цю сторінку. Заголовок до 60 символів, опис до 155.`,
          RULES_FOR_SEO,
        ].join("\n\n"),
      });
    }
  }
  return out;
}

/** скільки днів не пропонувати сторінку знову після виконаного завдання: Google має її переобійти й зібрати нові дані */
export const COOLDOWN_DAYS = 28;

/**
 * Сторінки, посилені за завданням зі зведення не раніше ніж COOLDOWN_DAYS тому.
 * done: шлях сторінки → коли зміну виклали на прод (ISO).
 */
export function recentlyImproved(done: Record<string, string>, now = new Date()): Map<string, string> {
  const since = now.getTime() - COOLDOWN_DAYS * 86_400_000;
  return new Map(Object.entries(done).filter(([, at]) => Date.parse(at) >= since));
}

/** рядок для зведення про сторінки на паузі, щоб не дивувались, чому їх немає в завданнях */
export function pausedLine(paused: Map<string, string>) {
  if (!paused.size) return "";
  const list = [...paused].map(([page, at]) => `${page} (${dm(at)})`).join(", ");
  return `Уже посилені, чекаємо, поки Google їх оновить (до ${COOLDOWN_DAYS} днів): ${list}.`;
}

/* ---------- розклад: понеділок, 10:00 за Києвом, раз на тиждень ---------- */
/** "2026-W49"-подібний ключ тижня (за понеділком у Києві), щоб не надіслати двічі */
export function weekKey(now = new Date()) {
  const kyiv = new Date(now.toLocaleString("en-US", { timeZone: "Europe/Kyiv" }));
  const monday = shift(kyiv, -((kyiv.getDay() + 6) % 7));
  return `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, "0")}-${String(monday.getDate()).padStart(2, "0")}`;
}

/**
 * Чи настав час щотижневого зведення: цього тижня ще не надсилали і вже минув понеділок 10:00
 * за Києвом. Якщо бот у понеділок не працював, зведення піде при першій перевірці пізніше.
 */
export function digestDue(now: Date, lastSentWeek: string | null) {
  const kyiv = new Date(now.toLocaleString("en-US", { timeZone: "Europe/Kyiv" }));
  const mondayMorning = kyiv.getDay() === 1 && kyiv.getHours() < 10;
  return lastSentWeek !== weekKey(now) && !mondayMorning;
}
