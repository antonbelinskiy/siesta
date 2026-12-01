/* Перевірка змін перед відправкою: те, що може знищити вміст чи сайт, бот не пушить. */

/** SQL і виклики, які видаляють дані. Перевіряємо лише код, що виконується під час збірки на проді. */
const DESTRUCTIVE = [
  /\bDROP\s+(TABLE|COLUMN|SCHEMA|DATABASE|TYPE|VIEW|INDEX)\b/i,
  /\bTRUNCATE\b/i,
  /\bDELETE\s+FROM\b/i,
  /\bALTER\s+TABLE\b[^;]*\bDROP\b/i,
  /\.delete\(\s*(schema\.)?\w+\s*\)/,
];
/**
 * Код, що працює з даними: заявки з сайту (src/leads, таблиця leads у Neon), а також
 * скрипти збірки й міграції, якщо з'являться. Видалення даних тут бот не пушить.
 */
export const DATA_DIRS = ["src/leads", "scripts", "migrations", "drizzle"];
const DATA_CODE = new RegExp(`^(${DATA_DIRS.join("|")})/`);

export type Added = { file: string; line: string };

export function destructiveChanges(added: Added[]): string[] {
  const hits = added.filter((a) => DATA_CODE.test(a.file) && DESTRUCTIVE.some((re) => re.test(a.line)));
  return [...new Set(hits.map((h) => `${h.file}: ${h.line.trim().slice(0, 120)}`))];
}

/** папки й файли, без яких сайту немає: сторінки, компоненти, вміст, фото, бренд, документація */
export const PROTECTED = [
  "src",
  "src/app",
  "src/components",
  "src/config",
  "src/content",
  "src/leads",
  "public",
  "public/images",
  "brand",
  "docs",
  "docs/company-info.md",
  "CLAUDE.md",
  "package.json",
  "next.config.ts",
];
export const MAX_DELETED = 15;

/**
 * deleted: файли, видалені відносно main; before/after: списки файлів у main і зараз.
 * Повертає опис проблеми або null.
 */
export function massDeletion(deleted: string[], before: string[], after: string[]): string | null {
  const has = (list: string[], p: string) => list.some((f) => f === p || f.startsWith(p + "/"));
  const gone = PROTECTED.filter((p) => has(before, p) && !has(after, p));
  if (gone.length) return `видалено ${gone.join(", ")}`;
  if (deleted.length > MAX_DELETED) return `видалено ${deleted.length} файлів (дозволено до ${MAX_DELETED})`;
  return null;
}
