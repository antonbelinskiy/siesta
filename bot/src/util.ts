import path from "node:path";

/** гілка коротка, щоб адреса превью Vercel не обрізалась (мітка домену до 63 символів) */
export function branchName(now = new Date(), rand = Math.random().toString(16).slice(2, 6)) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `bot-${p(now.getMonth() + 1)}${p(now.getDate())}-${rand}`;
}

/** адреса гілки на Vercel: <project>-git-<branch>-<team>.vercel.app */
export function previewUrl(branch: string, project: string, team: string) {
  const slug = branch.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `https://${project}-git-${slug}-${team}.vercel.app`;
}

export const parseIds = (v: string | undefined) =>
  new Set(
    (v || "")
      .split(/[,\s]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map(Number)
      .filter(Number.isSafeInteger),
  );

export const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
/** Telegram приймає до 4096 символів */
export const clip = (s: string, n = 3500) => (s.length > n ? s.slice(0, n) + "\n…" : s);

/** рядок "COMMIT: …" з відповіді агента: повідомлення коміту окремо від тексту для Ірини */
export function splitCommit(summary: string): { text: string; commit: string | null } {
  let commit: string | null = null;
  const text = summary
    .split("\n")
    .filter((line) => {
      const m = line.match(/^\s*[`*_]*COMMIT:\s*(.+?)[`*_]*\s*$/i);
      if (m) commit = m[1].replace(/^["'`]|["'`]$/g, "").trim().slice(0, 100) || null;
      return !m;
    })
    .join("\n")
    .trim();
  return { text, commit };
}

/** перший рядок запиту як запасний опис коміту */
export function commitTitle(request: string) {
  const line = request.trim().split("\n")[0].replace(/\s+/g, " ");
  return (line.length > 68 ? line.slice(0, 67) + "…" : line) || "Зміни від бота";
}

/* ---------- що дозволено агенту ---------- */
export type Verdict = { ok: true } | { ok: false; reason: string };
const FILE_TOOLS = new Set(["Read", "Write", "Edit", "MultiEdit", "NotebookEdit", "Glob", "Grep", "LS"]);
/* mcp__siesta__download_image сам перевіряє адресу й шлях (images.ts) */
const SAFE_TOOLS = new Set(["TodoWrite", "Task", "WebSearch", "WebFetch", "ToolSearch", "mcp__siesta__download_image"]);
/** файли, яких агент не торкається навіть у межах репозиторію */
const PRIVATE = [/(^|\/)\.git(\/|$)/, /(^|\/)\.env/, /^bot(\/|$)/, /(^|\/)\.vercel(\/|$)/];
/** команди, які робить сам бот або які виходять за межі задачі */
const BANNED_BASH = [
  /\bgit\s+(push|remote|config|reset\s+--hard\s+origin|checkout\s+main|branch\s+-[dD])\b/,
  /\bssh\b|\bscp\b|\.ssh\b/,
  /\bsudo\b|\bsu\s/,
  /* папки ботів на сервері: .env, журнали, код */
  /\/srv\/(siesta|strength)-bot|\bprintenv\b|\benv\s*$|\/proc\/\d*\/environ/,
  /\.env\b/,
  /\bvercel\b|\bgh\b/,
  /\brm\s+-[a-z]*r[a-z]*f?\s+(\/|~|\.\.)/,
  /\bcurl\b|\bwget\b|\bnc\b/,
];

export function checkTool(tool: string, input: Record<string, unknown>, workspace: string): Verdict {
  if (SAFE_TOOLS.has(tool)) return { ok: true };
  if (FILE_TOOLS.has(tool)) {
    const raw = String(input.file_path ?? input.path ?? input.notebook_path ?? workspace);
    const abs = path.resolve(workspace, raw);
    const rel = path.relative(workspace, abs);
    if (rel.startsWith("..") || path.isAbsolute(rel)) return { ok: false, reason: `Поза репозиторієм: ${raw}` };
    if (PRIVATE.some((re) => re.test(rel))) return { ok: false, reason: `Цей файл недоступний: ${rel}` };
    return { ok: true };
  }
  if (tool === "Bash") {
    const cmd = String(input.command ?? "");
    const hit = BANNED_BASH.find((re) => re.test(cmd));
    return hit ? { ok: false, reason: "Ця команда недоступна. Коміти, пуш і деплой робить бот сам." } : { ok: true };
  }
  return { ok: false, reason: `Інструмент ${tool} недоступний.` };
}

/** короткий статус для Telegram за викликом інструмента */
export function describeTool(tool: string, input: Record<string, unknown>, workspace: string): string | null {
  const rel = (p: unknown) => path.relative(workspace, path.resolve(workspace, String(p ?? ""))) || ".";
  switch (tool) {
    case "Read":
      return `📖 Читаю ${rel(input.file_path)}`;
    case "Edit":
    case "MultiEdit":
    case "Write":
      return `✏️ Правлю ${rel(input.file_path)}`;
    case "Grep":
    case "Glob":
      return "🔎 Шукаю в коді";
    case "Bash": {
      const c = String(input.command ?? "").split("\n")[0];
      return `⚙️ ${c.length > 60 ? c.slice(0, 59) + "…" : c}`;
    }
    case "TodoWrite":
      return "🗒 Планую кроки";
    case "WebSearch":
    case "WebFetch":
      return "🌐 Шукаю в інтернеті";
    case "mcp__siesta__download_image":
      return `🖼 Завантажую фото ${rel(input.dest)}`;
    default:
      return null;
  }
}

/**
 * Середовище для агента: його bash-команди успадковують усе, тож прибираємо секрети,
 * які йому не потрібні. ANTHROPIC_API_KEY лишається: без нього Agent SDK не працює.
 */
export const AGENT_HIDDEN_ENV = ["TELEGRAM_BOT_TOKEN", "OPENAI_API_KEY", "DATABASE_URL"];
export function agentEnv(env: NodeJS.ProcessEnv): Record<string, string | undefined> {
  const out: Record<string, string | undefined> = { ...env };
  for (const k of AGENT_HIDDEN_ENV) delete out[k];
  return out;
}

/** текст задачі для агента зі скріншотами: шляхи відносні до репозиторію */
export function promptWithImages(text: string, paths: string[]) {
  const ask = text.trim() || "Подивись на скріншот і зроби, що на ньому видно або позначено.";
  if (!paths.length) return ask;
  return `${ask}\n\nКористувач надіслав скріншот${paths.length > 1 ? "и" : ""}. Відкрий інструментом Read перед роботою:\n${paths.map((p) => `- ${p}`).join("\n")}`;
}

/* ---------- витрати: власний журнал бота за місяць ---------- */
export const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
const MONTHS = ["січень", "лютий", "березень", "квітень", "травень", "червень", "липень", "серпень", "вересень", "жовтень", "листопад", "грудень"];
/** «за грудень» */
export const monthFor = (key: string) => `за ${MONTHS[Number(key.slice(5, 7)) - 1] ?? "місяць"}`;

/** відсоток ліміту: 0,33% → «0,3%», 2,24% → «2,2%», 37,6% → «38%»; без «<», бо повідомлення йдуть як HTML */
export function pct(usd: number, limit: number) {
  if (!(limit > 0)) return "";
  const p = (usd / limit) * 100;
  if (p <= 0) return "0%";
  if (p < 0.1) return "0,1%";
  if (p < 10) return `${(Math.round(p * 10) / 10).toString().replace(".", ",")}%`;
  return `${Math.round(p)}%`;
}

export type Spend = { month: string; usd: number };
/** додати витрату до місяця; новий місяць починається з нуля */
export const addSpend = (s: Spend | null, usd: number, now = new Date()): Spend => {
  const month = monthKey(now);
  return { month, usd: (s && s.month === month ? s.usd : 0) + Math.max(0, usd) };
};

export const spendLine = (change: number, s: Spend, limit: number) =>
  `Ця зміна: ${pct(change, limit)} місячного ліміту · ${monthFor(s.month)}: ${pct(s.usd, limit)} з 100%`;
