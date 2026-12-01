import { describe, expect, it } from "vitest";
import { addSpend, branchName, checkTool, commitTitle, parseIds, pct, previewUrl, promptWithImages, spendLine, splitCommit } from "./util";

describe("spend", () => {
  it("formats percent of the limit", () => {
    expect(pct(0, 150)).toBe("0%");
    expect(pct(0.5, 150)).toBe("0,3%");
    expect(pct(0.01, 150)).toBe("0,1%");
    expect(pct(3.3, 150)).toBe("2,2%");
    expect(pct(56.4, 150)).toBe("38%");
  });
  it("adds within a month and resets in a new one", () => {
    const dec = addSpend({ month: "2026-12", usd: 4 }, 1.5, new Date(2026, 11, 5));
    expect(dec).toEqual({ month: "2026-12", usd: 5.5 });
    expect(addSpend(dec, 2, new Date(2027, 0, 1))).toEqual({ month: "2027-01", usd: 2 });
  });
  it("spend line", () => {
    expect(spendLine(3.3, { month: "2026-12", usd: 7.5 }, 150)).toBe("Ця зміна: 2,2% місячного ліміту · за грудень: 5% з 100%");
  });
});

const W = "/srv/siesta-site";

describe("util", () => {
  it("branch name is short and predictable", () => {
    expect(branchName(new Date(2026, 11, 1), "ab12")).toBe("bot-1201-ab12");
  });
  it("preview url follows Vercel branch alias", () => {
    expect(previewUrl("bot-1201-ab12", "siesta", "antonbelinskiys-projects")).toBe(
      "https://siesta-git-bot-1201-ab12-antonbelinskiys-projects.vercel.app",
    );
    const host = new URL(previewUrl("bot-1201-ab12", "siesta", "antonbelinskiys-projects")).hostname.split(".")[0];
    expect(host.length).toBeLessThanOrEqual(63);
  });
  it("parses allowlist", () => expect([...parseIds(" 1, 22 x ")]).toEqual([1, 22]));
  it("commit title", () => expect(commitTitle("  Додай таймер\nдеталі")).toBe("Додай таймер"));
});

describe("checkTool", () => {
  it("allows files inside repo", () => {
    expect(checkTool("Edit", { file_path: `${W}/src/app/page.tsx` }, W).ok).toBe(true);
    expect(checkTool("Read", { file_path: "src/content/countries.ts" }, W).ok).toBe(true);
  });
  it("blocks files outside repo and private ones", () => {
    expect(checkTool("Read", { file_path: "/srv/siesta-bot/.env" }, W).ok).toBe(false);
    expect(checkTool("Read", { file_path: "/srv/strength-bot/.env" }, W).ok).toBe(false);
    expect(checkTool("Read", { file_path: `${W}/../siesta-bot/.env` }, W).ok).toBe(false);
    expect(checkTool("Read", { file_path: `${W}/.env.local` }, W).ok).toBe(false);
    expect(checkTool("Edit", { file_path: `${W}/bot/src/main.ts` }, W).ok).toBe(false);
    expect(checkTool("Write", { file_path: `${W}/.git/config` }, W).ok).toBe(false);
  });
  it("blocks pushes, secrets and network tools in bash", () => {
    for (const c of ["git push origin main", "cat /srv/siesta-bot/.env", "cat /srv/strength-bot/spend.json", "cat ~/.ssh/id_ed25519", "printenv", "curl https://x.io", "sudo ls", "vercel env ls", "git remote -v"])
      expect(checkTool("Bash", { command: c }, W).ok, c).toBe(false);
  });
  it("allows normal dev commands", () => {
    for (const c of ["npm run check", "npm run build", "npm install clsx", "npx next build", "git status", "git diff", "ls src", "npx tsc --noEmit"])
      expect(checkTool("Bash", { command: c }, W).ok, c).toBe(true);
  });
  it("denies unknown tools", () => {
    expect(checkTool("KillShell", {}, W).ok).toBe(false);
    expect(checkTool("mcp__other__download_image", {}, W).ok).toBe(false);
  });
  it("allows the image download tool, which checks its own input", () =>
    expect(checkTool("mcp__siesta__download_image", { url: "https://images.unsplash.com/photo-1", dest: "public/images/a.jpg" }, W).ok).toBe(true));
  it("still blocks downloading through bash", () => {
    for (const c of ["curl -o public/images/a.jpg https://images.unsplash.com/photo-1", "wget https://images.unsplash.com/photo-1"])
      expect(checkTool("Bash", { command: c }, W).ok, c).toBe(false);
  });
});

describe("splitCommit", () => {
  it("takes the commit line out of the summary", () => {
    expect(splitCommit("- Додано анімацію\n\nCOMMIT: feat: smooth accordion animation")).toEqual({ text: "- Додано анімацію", commit: "feat: smooth accordion animation" });
    expect(splitCommit("**COMMIT: `fix: timer`**").commit).toBe("fix: timer");
    expect(splitCommit("Без змін").commit).toBeNull();
  });
});

describe("promptWithImages", () => {
  it("lists screenshots for the agent", () => {
    const p = promptWithImages("Зроби кнопку більшою", [".bot-uploads/a.jpg"]);
    expect(p).toContain("Зроби кнопку більшою");
    expect(p).toContain("- .bot-uploads/a.jpg");
  });
  it("has a default ask when there is no caption", () => expect(promptWithImages("", ["x.png"])).toMatch(/^Подивись/));
  it("plain text stays as is", () => expect(promptWithImages("текст", [])).toBe("текст"));
});
