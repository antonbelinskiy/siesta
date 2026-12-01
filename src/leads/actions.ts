"use server";

import { createHash } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { headers } from "next/headers";
import { site } from "@/config/site";
import { leadMessage, looksLikeBot, parseLead, type LeadErrors } from "./validate";

// The "Підібрати тур" form. A lead is stored in Postgres (Neon) and sent to
// Telegram through siesta-bot, whose buttons set its status (bot/src/leads.ts
// handles them and owns the table schema).
//
// Env, set in Vercel for Production only:
//   DATABASE_URL        Neon connection string (the same one is in the bot's .env)
//   TELEGRAM_BOT_TOKEN  siesta-bot's token
//   LEADS_CHAT_IDS      Telegram ids to notify, comma separated
// Previews and local dev never store or send: the form says so instead.

/** What the visitor typed. React resets a form after its action, so the form puts these back. */
export type LeadValues = Record<"name" | "phone" | "destination" | "when" | "comment", string>;

export type LeadState =
  | { status: "idle" }
  | { status: "invalid"; errors: LeadErrors; values: LeadValues }
  | { status: "sent"; dryRun: boolean }
  | { status: "error"; message: string; values: LeadValues };

const typed = (form: FormData): LeadValues => {
  const get = (key: string) => String(form.get(key) ?? "").slice(0, 1000);
  return { name: get("name"), phone: get("phone"), destination: get("destination"), when: get("when"), comment: get("comment") };
};

/** at most this many leads from one address in RATE_WINDOW */
const RATE_LIMIT = 3;
const RATE_WINDOW = "15 minutes";

/** Status buttons under each lead; bot/src/leads.ts reads the same "lead:<id>:<status>" data. */
const statusKeyboard = (id: number) => ({
  inline_keyboard: [
    [
      { text: "📞 Зв'язались", callback_data: `lead:${id}:contacted` },
      { text: "✅ Заброньовано", callback_data: `lead:${id}:booked` },
      { text: "✖️ Відмова", callback_data: `lead:${id}:declined` },
    ],
  ],
});

const PHONE = site.phones[0].label;
const CALL_US = `Не вдалося надіслати заявку. Зателефонуйте нам, будь ласка: ${PHONE}.`;

export async function submitLead(_prev: LeadState, form: FormData): Promise<LeadState> {
  const parsed = parseLead(form);
  if (!parsed.ok) return { status: "invalid", errors: parsed.errors, values: typed(form) };
  // A bot gets the same answer as a person, so it learns nothing.
  if (looksLikeBot(form)) return { status: "sent", dryRun: false };

  const { DATABASE_URL, TELEGRAM_BOT_TOKEN, LEADS_CHAT_IDS, VERCEL_ENV } = process.env;
  if (VERCEL_ENV !== "production") return { status: "sent", dryRun: true };
  if (!DATABASE_URL || !TELEGRAM_BOT_TOKEN || !LEADS_CHAT_IDS) {
    console.error("leads: DATABASE_URL, TELEGRAM_BOT_TOKEN or LEADS_CHAT_IDS is not set");
    return { status: "error", message: CALL_US, values: typed(form) };
  }

  const lead = parsed.lead;
  const sql = neon(DATABASE_URL);
  const ip = ((await headers()).get("x-forwarded-for") ?? "").split(",")[0].trim();
  const ipHash = createHash("sha256").update(ip).digest("hex").slice(0, 32);

  let id: number;
  try {
    const [recent] = await sql`
      select count(*)::int as n from leads
      where ip_hash = ${ipHash} and created_at > now() - ${RATE_WINDOW}::interval`;
    if (recent.n >= RATE_LIMIT)
      return { status: "error", message: `Ви вже надіслали кілька заявок. Ми зателефонуємо, або подзвоніть нам: ${PHONE}.`, values: typed(form) };
    const [row] = await sql`
      insert into leads (name, phone, destination, travel_when, comment, page, ip_hash)
      values (${lead.name}, ${lead.phone}, ${lead.destination}, ${lead.when}, ${lead.comment}, ${lead.page}, ${ipHash})
      returning id`;
    id = row.id;
  } catch (error) {
    console.error("leads: database", error);
    return { status: "error", message: CALL_US, values: typed(form) };
  }

  // The lead is stored; Telegram is the notification. If it fails, /zayavky in the bot still shows the lead.
  const sent: { chat: number; message: number }[] = [];
  for (const chat of LEADS_CHAT_IDS.split(/[,\s]+/).filter(Boolean)) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chat, text: leadMessage(id, lead), reply_markup: statusKeyboard(id) }),
        signal: AbortSignal.timeout(10_000),
      });
      const body = (await res.json()) as { ok: boolean; result?: { message_id: number; chat: { id: number } } };
      if (body.ok && body.result) sent.push({ chat: body.result.chat.id, message: body.result.message_id });
      else console.error("leads: telegram refused for one chat", res.status);
    } catch (error) {
      console.error("leads: telegram", (error as Error).message);
    }
  }
  // Kept so a status change can update the message in every chat.
  await sql`update leads set tg_messages = ${JSON.stringify(sent)}::jsonb where id = ${id}`.catch((error) =>
    console.error("leads: saving message ids", error),
  );
  return { status: "sent", dryRun: false };
}
