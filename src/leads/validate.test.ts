import { describe, expect, it } from "vitest";
import { leadMessage, looksLikeBot, MIN_FILL_MS, normalizePhone, parseLead } from "./validate";

const form = (fields: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
};

describe("normalizePhone", () => {
  it("turns Ukrainian numbers into +380", () => {
    expect(normalizePhone("067 123 45 67")).toBe("+380671234567");
    expect(normalizePhone("(067) 123-45-67")).toBe("+380671234567");
    expect(normalizePhone("+38 067 123 45 67")).toBe("+380671234567");
    expect(normalizePhone("380671234567")).toBe("+380671234567");
  });
  it("keeps foreign numbers with a +", () => expect(normalizePhone("+48 512 345 678")).toBe("+48512345678"));
  it("rejects what is not a phone", () => {
    for (const raw of ["", "12345", "абв", "067 123", "+1 2"]) expect(normalizePhone(raw), raw).toBeNull();
  });
});

describe("parseLead", () => {
  it("needs a name and a phone", () => {
    const r = parseLead(form({ name: " ", phone: "123" }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(["name", "phone"]);
  });
  it("cleans and trims the fields", () => {
    const r = parseLead(form({ name: "  Олена   Петрівна ", phone: "0671234567", destination: "Єгипет", when: "", comment: "2 дорослих\n1 дитина", page: "/contacts" }));
    expect(r).toEqual({
      ok: true,
      lead: { name: "Олена Петрівна", phone: "+380671234567", destination: "Єгипет", when: "", comment: "2 дорослих 1 дитина", page: "/contacts" },
    });
  });
  it("cuts long values and falls back to / for an odd page", () => {
    const r = parseLead(form({ name: "Я".repeat(500), phone: "0671234567", page: "https://evil.example" }));
    expect(r.ok && r.lead.name.length).toBe(80);
    expect(r.ok && r.lead.page).toBe("/");
  });
});

describe("looksLikeBot", () => {
  const now = 1_000_000;
  it("lets a person through", () => expect(looksLikeBot(form({ shown_at: String(now - 20_000) }), now)).toBe(false));
  it("catches the hidden field, a missing time and a too fast form", () => {
    expect(looksLikeBot(form({ website: "http://spam", shown_at: String(now - 20_000) }), now)).toBe(true);
    expect(looksLikeBot(form({}), now)).toBe(true);
    expect(looksLikeBot(form({ shown_at: "0" }), now)).toBe(true);
    expect(looksLikeBot(form({ shown_at: String(now - MIN_FILL_MS + 1) }), now)).toBe(true);
  });
});

describe("leadMessage", () => {
  it("lists only the filled fields", () => {
    expect(leadMessage(7, { name: "Олена", phone: "+380671234567", destination: "Єгипет", when: "", comment: "", page: "/" })).toBe(
      "📝 Заявка з сайту №7\n\nІм'я: Олена\nТелефон: +380671234567\nКуди: Єгипет\nСторінка: /",
    );
  });
});
