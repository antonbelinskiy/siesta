import { describe, expect, it } from "vitest";
import { destructiveChanges, massDeletion } from "./guard";
import { leadSummary, statusLine, withStatus, type LeadRow } from "./leads";
import { agentEnv } from "./util";

const at = new Date("2026-12-01T15:30:00Z"); // 17:30 у Києві

describe("lead status line", () => {
  const message = "📝 Заявка з сайту №7\n\nІм'я: Олена\nТелефон: +380671234567\nСторінка: /";
  it("is appended once and replaced on the next change", () => {
    const first = withStatus(message, statusLine("contacted", "Ірина", at));
    expect(first).toBe(`${message}\n\nСтатус: 📞 Зв'язались · Ірина, 01.12, 17:30`);
    const second = withStatus(first, statusLine("booked", "Ірина", at));
    expect(second).toBe(`${message}\n\nСтатус: ✅ Заброньовано · Ірина, 01.12, 17:30`);
  });
});

describe("leadSummary", () => {
  const row: LeadRow = { id: 7, created_at: at, name: "Олена", phone: "+380671234567", destination: "Єгипет", travel_when: "лютий", status: "new", status_by: null, tg_messages: [] };
  it("shows number, time, status, contact and wishes", () => {
    expect(leadSummary(row)).toBe("№7 · 01.12, 17:30 · 🆕 Нова\nОлена, +380671234567\nЄгипет, лютий");
    expect(leadSummary({ ...row, destination: "", travel_when: "" })).toBe("№7 · 01.12, 17:30 · 🆕 Нова\nОлена, +380671234567");
  });
});

describe("leads are protected from the agent", () => {
  it("blocks deleting leads in the lead code", () => {
    expect(destructiveChanges([{ file: "src/leads/actions.ts", line: "await sql`DELETE FROM leads`;" }])).toHaveLength(1);
    expect(destructiveChanges([{ file: "src/leads/actions.ts", line: "await sql`drop table leads`;" }])).toHaveLength(1);
  });
  it("blocks removing the lead code", () => {
    const before = ["src/leads/actions.ts", "src/leads/validate.ts", "src/app/page.tsx"];
    expect(massDeletion(["src/leads/actions.ts", "src/leads/validate.ts"], before, ["src/app/page.tsx"])).toMatch(/src\/leads/);
  });
  it("keeps the database address out of the agent's environment", () => {
    expect(agentEnv({ DATABASE_URL: "postgres://x", PATH: "/bin" })).toEqual({ PATH: "/bin" });
  });
});
