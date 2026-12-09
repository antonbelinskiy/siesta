import "dotenv/config";
import { parseIds } from "./util";

const need = (k: string) => {
  const v = process.env[k];
  if (!v) throw new Error(`Не задано ${k} у .env`);
  return v;
};

export const config = {
  telegramToken: need("TELEGRAM_BOT_TOKEN"),
  allowed: parseIds(need("ALLOWED_USER_IDS")),
  workspace: process.env.WORKSPACE || "/srv/siesta-site",
  stateFile: process.env.STATE_FILE || "/srv/siesta-bot/state.json",
  vercelProject: process.env.VERCEL_PROJECT || "siesta",
  vercelTeam: process.env.VERCEL_TEAM_SLUG || "antonbelinskiys-projects",
  /** адреса сайту, яку бот показує після «На прод» */
  prodUrl: process.env.PROD_URL || "https://siestakhm.com/",
  /** ключ IndexNow (публічний за задумом); файл public/<ключ>.txt на сайті */
  indexNowKey: process.env.INDEXNOW_KEY || "db9787d8269999a6a6e1466cc55c073e",
  model: process.env.CLAUDE_MODEL || "claude-opus-5-5",
  /** межа витрат на одне повідомлення, USD */
  maxBudgetUsd: Number(process.env.MAX_BUDGET_USD || 3),
  /** місячний ліміт організації в Console, USD: від нього рахуємо відсотки */
  monthlyLimitUsd: Number(process.env.MONTHLY_LIMIT_USD || 50),
  spendFile: process.env.SPEND_FILE || "/srv/siesta-bot/spend.json",
  /** розпізнавання голосових (voice.ts); без ключа бот просить писати текстом */
  openaiApiKey: process.env.OPENAI_API_KEY || "",
  transcribeModel: process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-transcribe",
  /** база заявок з сайту (leads.ts); без неї кнопки й /zayavky кажуть, що заявки не налаштовані */
  databaseUrl: process.env.DATABASE_URL || "",
  /** зведення з Search Console (gsc.ts): ключ сервісного акаунта, ресурс, кому щопонеділка */
  gscKeyFile: process.env.GSC_KEY_FILE || "/srv/siesta-bot/gsc-key.json",
  gscSite: process.env.GSC_SITE || "https://siestakhm.com/",
  seoChatIds: parseIds(process.env.SEO_CHAT_IDS),
  seoStateFile: process.env.SEO_STATE_FILE || "/srv/siesta-bot/seo.json",
  /** завдання з кнопок «Доручити» у зведенні: id → текст завдання */
  seoTasksFile: process.env.SEO_TASKS_FILE || "/srv/siesta-bot/seo-tasks.json",
  /** виконані завдання: сторінка → коли виклали на прод; такі сторінки 4 тижні не пропонуємо */
  seoDoneFile: process.env.SEO_DONE_FILE || "/srv/siesta-bot/seo-done.json",
};
// ANTHROPIC_API_KEY читає сам Agent SDK із середовища
need("ANTHROPIC_API_KEY");
