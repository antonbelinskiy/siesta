import { describe, expect, it } from "vitest";
import { destructiveChanges, massDeletion } from "./guard";

describe("destructiveChanges", () => {
  it("flags dropping and wiping in build scripts and migrations, if they ever appear", () => {
    const hits = destructiveChanges([
      { file: "migrations/0003_x.sql", line: 'DROP TABLE "requests";' },
      { file: "drizzle/0003_x.sql", line: 'ALTER TABLE "leads" DROP COLUMN "email";' },
      { file: "scripts/cleanup.ts", line: "await db.delete(schema.leads);" },
      { file: "scripts/x.ts", line: "await sql`TRUNCATE leads`;" },
      { file: "scripts/y.mjs", line: "DELETE FROM reviews" },
    ]);
    expect(hits).toHaveLength(5);
  });
  it("ignores site code and additive migrations", () => {
    expect(
      destructiveChanges([
        { file: "migrations/0003_x.sql", line: 'ALTER TABLE "leads" ADD COLUMN "note" text;' },
        { file: "src/content/faq.ts", line: '  answer: "DELETE FROM — це не про нас",' },
      ]),
    ).toEqual([]);
  });
});

describe("massDeletion", () => {
  const before = [
    "src/app/page.tsx",
    "src/components/SiteHeader.tsx",
    "src/config/site.ts",
    "src/content/countries.ts",
    "public/images/countries/turkey/hero.jpg",
    "brand/brandbook.html",
    "docs/company-info.md",
    "docs/ui.md",
    "CLAUDE.md",
    "package.json",
    "next.config.ts",
  ];
  it("blocks removing a protected folder or file", () => {
    expect(massDeletion(["src/content/countries.ts"], before, before.filter((f) => !f.startsWith("src/content")))).toMatch(/src\/content/);
    expect(massDeletion(["public/images/countries/turkey/hero.jpg"], before, before.filter((f) => !f.startsWith("public")))).toMatch(/public\/images/);
    expect(massDeletion(["docs/company-info.md"], before, before.filter((f) => f !== "docs/company-info.md"))).toMatch(/company-info/);
  });
  it("blocks deleting many files", () => {
    const deleted = Array.from({ length: 16 }, (_, i) => `public/images/countries/greece/${i}.jpg`);
    expect(massDeletion(deleted, before, before)).toMatch(/16 файлів/);
  });
  it("allows a normal change", () => {
    expect(massDeletion(["src/components/OldBanner.tsx"], before, before)).toBeNull();
  });
});
