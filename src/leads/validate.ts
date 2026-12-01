// Checks for the "Підібрати тур" form (components/LeadForm.tsx). Pure, so the
// server action and tests share them.

export type Lead = {
  name: string;
  phone: string;
  destination: string;
  when: string;
  comment: string;
  /** Page the form was sent from, e.g. "/countries/turkey". */
  page: string;
};

export type LeadErrors = Partial<Record<"name" | "phone", string>>;

const LIMITS = { name: 80, destination: 120, when: 120, comment: 1000, page: 200 };

/** A form filled in faster than this is a script, not a person. */
export const MIN_FILL_MS = 3000;

const text = (v: FormDataEntryValue | null, max: number) =>
  String(v ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

/**
 * Ukrainian numbers become +380XXXXXXXXX; other countries keep their code.
 * Returns null when it cannot be a phone number.
 */
export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (/^0\d{9}$/.test(digits)) return `+38${digits}`;
  if (/^380\d{9}$/.test(digits)) return `+${digits}`;
  if (raw.trim().startsWith("+") && digits.length >= 9 && digits.length <= 15) return `+${digits}`;
  return null;
}

export function parseLead(form: FormData): { ok: true; lead: Lead } | { ok: false; errors: LeadErrors } {
  const name = text(form.get("name"), LIMITS.name);
  const phone = normalizePhone(text(form.get("phone"), 40));
  const errors: LeadErrors = {};
  if (!name) errors.name = "Як до вас звертатися?";
  if (!phone) errors.phone = "Перевірте номер, наприклад 067 123 45 67.";
  if (!name || !phone) return { ok: false, errors };
  const page = text(form.get("page"), LIMITS.page);
  return {
    ok: true,
    lead: {
      name,
      phone,
      destination: text(form.get("destination"), LIMITS.destination),
      when: text(form.get("when"), LIMITS.when),
      comment: text(form.get("comment"), LIMITS.comment),
      page: page.startsWith("/") ? page : "/",
    },
  };
}

/**
 * Spam checks: a hidden field people never see, and the time since the form
 * appeared on screen. A bot gets a normal "thank you" and nothing is sent.
 */
export function looksLikeBot(form: FormData, now = Date.now()): boolean {
  if (text(form.get("website"), 200)) return true;
  const shownAt = Number(form.get("shown_at"));
  return !Number.isFinite(shownAt) || shownAt <= 0 || now - shownAt < MIN_FILL_MS;
}

/** The Telegram message for a new lead. Plain text: the bot appends the status line to it. */
export function leadMessage(id: number, lead: Lead): string {
  const optional = (label: string, value: string) => (value ? [`${label}: ${value}`] : []);
  return [
    `📝 Заявка з сайту №${id}`,
    "",
    `Ім'я: ${lead.name}`,
    `Телефон: ${lead.phone}`,
    ...optional("Куди", lead.destination),
    ...optional("Коли", lead.when),
    ...optional("Коментар", lead.comment),
    `Сторінка: ${lead.page}`,
  ].join("\n");
}
