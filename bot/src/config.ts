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
  /** поки домен не підключено до Vercel, прод живе тут */
  prodUrl: process.env.PROD_URL || "https://siesta-six.vercel.app",
  model: process.env.CLAUDE_MODEL || "claude-opus-5-5",
  /** межа витрат на одне повідомлення, USD */
  maxBudgetUsd: Number(process.env.MAX_BUDGET_USD || 3),
  /** місячний ліміт організації в Console, USD: від нього рахуємо відсотки */
  monthlyLimitUsd: Number(process.env.MONTHLY_LIMIT_USD || 50),
  spendFile: process.env.SPEND_FILE || "/srv/siesta-bot/spend.json",
};
// ANTHROPIC_API_KEY читає сам Agent SDK із середовища
need("ANTHROPIC_API_KEY");
