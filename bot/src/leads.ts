import { neon } from "@neondatabase/serverless";

/*
 * Заявки з сайту. Сайт (src/leads/actions.ts) записує заявку в таблицю leads і надсилає
 * її в Telegram від імені цього бота з кнопками "lead:<id>:<status>". Бот ставить статус,
 * оновлює повідомлення в усіх чатах і показує список командою /zayavky.
 * Схема таблиці живе тут: бот створює її при старті.
 */

export const LEADS_SCHEMA = [
  `create table if not exists leads (
    id serial primary key,
    created_at timestamptz not null default now(),
    name text not null,
    phone text not null,
    destination text not null default '',
    travel_when text not null default '',
    comment text not null default '',
    page text not null default '/',
    ip_hash text not null default '',
    status text not null default 'new',
    status_by text,
    status_at timestamptz,
    tg_messages jsonb not null default '[]'::jsonb
  )`,
  `create index if not exists leads_created_at on leads (created_at desc)`,
  `create index if not exists leads_ip_hash on leads (ip_hash, created_at)`,
];

export const STATUSES = {
  new: "🆕 Нова",
  contacted: "📞 Зв'язались",
  booked: "✅ Заброньовано",
  declined: "✖️ Відмова",
} as const;
export type LeadStatus = keyof typeof STATUSES;

export type LeadRow = {
  id: number;
  created_at: string | Date;
  name: string;
  phone: string;
  destination: string;
  travel_when: string;
  status: LeadStatus;
  status_by: string | null;
  tg_messages: { chat: number; message: number }[];
};

const time = (d: string | Date) =>
  new Date(d).toLocaleString("uk-UA", { timeZone: "Europe/Kyiv", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

/** рядок статусу під заявкою */
export const statusLine = (status: LeadStatus, by: string, at: Date) => `Статус: ${STATUSES[status]} · ${by}, ${time(at)}`;

/** текст повідомлення з новим статусом: попередній рядок статусу замінюється */
export function withStatus(text: string, line: string) {
  return `${text.replace(/\n\nСтатус: .*$/s, "")}\n\n${line}`;
}

/** коротко про заявку для списку /zayavky */
export function leadSummary(l: LeadRow) {
  const where = [l.destination, l.travel_when].filter(Boolean).join(", ");
  return `№${l.id} · ${time(l.created_at)} · ${STATUSES[l.status]}\n${l.name}, ${l.phone}${where ? `\n${where}` : ""}`;
}

export function leadsDb(url: string) {
  const sql = neon(url);
  return {
    async ensureSchema() {
      for (const statement of LEADS_SCHEMA) await sql.query(statement);
    },
    /** ставить статус; повертає заявку або null, якщо такої немає */
    async setStatus(id: number, status: LeadStatus, by: string) {
      const rows = (await sql`
        update leads set status = ${status}, status_by = ${by}, status_at = now()
        where id = ${id}
        returning id, created_at, name, phone, destination, travel_when, status, status_by, tg_messages`) as LeadRow[];
      return rows[0] ?? null;
    },
    /** нові (необроблені) і кілька останніх */
    async list(recent = 10) {
      const fresh = (await sql`
        select id, created_at, name, phone, destination, travel_when, status, status_by, tg_messages
        from leads where status = 'new' order by created_at desc limit 30`) as LeadRow[];
      const latest = (await sql`
        select id, created_at, name, phone, destination, travel_when, status, status_by, tg_messages
        from leads where status <> 'new' order by created_at desc limit ${recent}`) as LeadRow[];
      return { fresh, latest };
    },
  };
}
