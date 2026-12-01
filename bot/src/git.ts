import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);

/** команда в робочій копії; повертає stdout або кидає помилку з stderr */
export async function sh(cwd: string, cmd: string, args: string[], timeoutMs = 10 * 60_000) {
  try {
    /* без NODE_ENV=production: інакше npm ci викидає devDependencies (typescript, eslint) */
    const { NODE_ENV: _drop, ...env } = process.env;
    void _drop;
    const { stdout } = await run(cmd, args, { cwd, timeout: timeoutMs, maxBuffer: 20 * 1024 * 1024, env: { ...env, CI: "1" } });
    return stdout.trim();
  } catch (e) {
    const err = e as { stdout?: string; stderr?: string; message: string };
    throw new Error([err.stderr, err.stdout].filter(Boolean).join("\n").trim() || err.message);
  }
}
export const git = (cwd: string, ...args: string[]) => sh(cwd, "git", args, 120_000);

/** нова гілка від свіжого main; робоча копія очищується від усього незакоміченого */
export async function startBranch(cwd: string, branch: string) {
  await git(cwd, "fetch", "--prune", "origin");
  await git(cwd, "checkout", "-f", "main");
  await git(cwd, "reset", "--hard", "origin/main");
  await git(cwd, "clean", "-fd", "-e", "node_modules", "-e", ".next", "-e", ".bot-uploads");
  await git(cwd, "checkout", "-b", branch);
}

/** продовжити існуючу гілку (після перезапуску бота) */
export async function useBranch(cwd: string, branch: string) {
  const cur = await git(cwd, "rev-parse", "--abbrev-ref", "HEAD");
  if (cur !== branch) await git(cwd, "checkout", branch);
}

export async function hasChanges(cwd: string) {
  return (await git(cwd, "status", "--porcelain")).length > 0;
}

export async function commitAndPush(cwd: string, branch: string, title: string, body: string) {
  await git(cwd, "add", "-A");
  await git(cwd, "commit", "-m", title, "-m", body);
  await git(cwd, "push", "-u", "origin", branch);
  return git(cwd, "rev-parse", "--short", "HEAD");
}

export async function changedFiles(cwd: string) {
  const out = await git(cwd, "diff", "--name-only", "origin/main...HEAD");
  return out ? out.split("\n") : [];
}

/** влити гілку в main і запушити; якщо main пішов уперед, спершу перебазувати */
export async function shipToMain(cwd: string, branch: string) {
  await git(cwd, "fetch", "origin");
  await useBranch(cwd, branch);
  try {
    await git(cwd, "rebase", "origin/main");
  } catch (e) {
    await git(cwd, "rebase", "--abort").catch(() => {});
    throw new Error("Конфлікт із свіжими змінами в main. Скасуйте цю гілку й попросіть зробити заново.\n" + (e as Error).message);
  }
  await git(cwd, "push", "--force-with-lease", "origin", branch);
  await git(cwd, "push", "origin", `${branch}:main`);
  await git(cwd, "push", "origin", "--delete", branch).catch(() => {});
  await git(cwd, "checkout", "-f", "main");
  await git(cwd, "reset", "--hard", "origin/main");
  await git(cwd, "fetch", "origin");
  await git(cwd, "reset", "--hard", "origin/main");
  await git(cwd, "branch", "-D", branch).catch(() => {});
}

export async function dropBranch(cwd: string, branch: string) {
  await git(cwd, "checkout", "-f", "main").catch(() => {});
  await git(cwd, "reset", "--hard", "origin/main").catch(() => {});
  await git(cwd, "branch", "-D", branch).catch(() => {});
  await git(cwd, "push", "origin", "--delete", branch).catch(() => {});
}

/**
 * Перевірка перед пушем: залежності за package-lock.json, типи й лінт (npm run check), збірка.
 * Тестів у сайту немає; збірка ловить і биті сторінки, і помилки в статичних даних.
 * Повертає хвіст логу при помилці.
 */
export async function gate(cwd: string): Promise<{ ok: true } | { ok: false; log: string }> {
  try {
    await sh(cwd, "npm", ["ci", "--prefer-offline", "--no-audit", "--no-fund"], 5 * 60_000);
    await sh(cwd, "npm", ["run", "check"], 5 * 60_000);
    await sh(cwd, "npx", ["next", "build"], 10 * 60_000);
    return { ok: true };
  } catch (e) {
    return { ok: false, log: (e as Error).message.split("\n").slice(-60).join("\n") };
  }
}

/** що змінено відносно main, включно з незакоміченим: для перевірки перед пушем */
export async function guardProblems(cwd: string): Promise<string[]> {
  const { BUILD_TIME_DIRS, destructiveChanges, massDeletion } = await import("./guard");
  const fs = await import("node:fs");
  const path = await import("node:path");
  const status = (await git(cwd, "diff", "--name-status", "origin/main")).split("\n").filter(Boolean);
  const deleted = status.filter((l) => l.startsWith("D")).map((l) => l.split("\t")[1]);
  const before = (await git(cwd, "ls-tree", "-r", "--name-only", "origin/main")).split("\n").filter(Boolean);
  const after = (await git(cwd, "ls-files", "-co", "--exclude-standard")).split("\n").filter((f) => f && fs.existsSync(path.join(cwd, f)));
  // додані рядки в міграціях і скриптах збірки, з урахуванням нових файлів
  const added: { file: string; line: string }[] = [];
  let file = "";
  for (const l of (await git(cwd, "diff", "-U0", "origin/main", "--", ...BUILD_TIME_DIRS)).split("\n")) {
    if (l.startsWith("+++ ")) file = l.replace(/^\+\+\+ (b\/)?/, "");
    else if (l.startsWith("+") && !l.startsWith("+++")) added.push({ file, line: l.slice(1) });
  }
  for (const f of (await git(cwd, "ls-files", "--others", "--exclude-standard", "--", ...BUILD_TIME_DIRS)).split("\n").filter(Boolean))
    for (const line of fs.readFileSync(path.join(cwd, f), "utf8").split("\n")) added.push({ file: f, line });
  const out = destructiveChanges(added).map((h) => `Видалення даних: ${h}`);
  const mass = massDeletion(deleted, before, after);
  if (mass) out.push(`Масове видалення: ${mass}`);
  return out;
}
