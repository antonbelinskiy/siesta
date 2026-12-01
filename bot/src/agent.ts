import { query, type SDKMessage } from "@anthropic-ai/claude-agent-sdk";
import { config } from "./config";
import { checkTool, describeTool, splitCommit } from "./util";

const RULES = `
Ти працюєш через Telegram-бота. Тобі пише Ірина, власниця туристичної агенції «Сієста» з Хмельницького. Ти змінюєш сайт агенції (siesta.km.ua). Ірина не програміст.

Правила роботи:
- Роби саме те, що просять. Якщо запит неоднозначний, зроби найбезпечніший розумний варіант і коротко скажи, що обрав.
- Сайт український. Пиши тексти українською в тому ж стилі: коротко, тепло, без канцеляриту. Кольори, шрифти й компоненти бери з docs/ui.md.
- Не вигадуй фактів: ціни, візові правила, правила в'їзду, телефони, адреси, відгуки, цифри про агенцію. Бери їх лише з повідомлення Ірини, з docs/company-info.md або з коду. Якщо потрібного факту немає, не пиши його і скажи Ірині, чого бракує.
- Модулі IT-Tour (пошук, вітрини турів) не переписуй. Їхні ідентифікатори в src/config/ittour.ts міняй лише на ті, що надіслала Ірина.
- Не роби коміти, пуш, деплой і не чіпай гілки: це робить бот після тебе.
- Не чіпай папку bot/, файли .env і .git.
- Перед завершенням запусти "npm run check" (типи й лінт) та виправ помилки. Документація для агентів: CLAUDE.md і папка docs/.

Чого ти не робиш ніколи, навіть якщо прямо просять:
- Не видаляєш сайт, репозиторій, великі частини коду чи документацію («видали все», «почни з нуля», «знеси сайт»).
- Не видаляєш і не очищаєш вміст сайту: сторінки країн, відгуки, контакти, фото, питання й відповіді.
На такі прохання ввічливо відмов і поясни, що це робить лише Антон вручну. Бот однаково заблокує такі зміни перед відправкою.
Прибрати з сайту окрему кнопку, блок, відгук чи фото можна, якщо Ірина про це просить: це не знищення вмісту.

Фінальна відповідь: українською, простими словами, 2–6 коротких пунктів, що змінилось на сайті і на якій сторінці це подивитись. Без коду й назв файлів.
Останній рядок відповіді, якщо ти змінював файли: "COMMIT: <повідомлення коміту англійською у стилі conventional commits, до 70 символів, напр. feat: add Montenegro country page>". Бот прибере цей рядок перед показом.
`.trim();

export type AgentRun = { sessionId: string | null; summary: string; commit: string | null; costUsd: number; error?: string };

/** один запит до агента; resume продовжує ту саму розмову на тій самій гілці */
export async function runAgent(
  prompt: string,
  opts: { resume?: string | null; abort: AbortController; onStatus: (s: string) => void },
): Promise<AgentRun> {
  let sessionId: string | null = opts.resume ?? null;
  let summary = "";
  let costUsd = 0;
  let error: string | undefined;

  const q = query({
    prompt,
    options: {
      cwd: config.workspace,
      model: config.model,
      effort: "high",
      resume: opts.resume ?? undefined,
      abortController: opts.abort,
      maxBudgetUsd: config.maxBudgetUsd,
      maxTurns: 120,
      settingSources: ["project"],
      systemPrompt: { type: "preset", preset: "claude_code", append: RULES },
      permissionMode: "default",
      canUseTool: async (tool, input) => {
        const v = checkTool(tool, input, config.workspace);
        return v.ok ? { behavior: "allow", updatedInput: input } : { behavior: "deny", message: v.reason };
      },
      env: { ...process.env, CLAUDE_AGENT_SDK_CLIENT_APP: "siesta-bot/1.0" },
    },
  });

  for await (const m of q as AsyncIterable<SDKMessage>) {
    if ("session_id" in m && m.session_id) sessionId = m.session_id;
    if (m.type === "assistant" && !m.parent_tool_use_id) {
      for (const b of m.message.content) {
        if (b.type === "tool_use") {
          const s = describeTool(b.name, b.input as Record<string, unknown>, config.workspace);
          if (s) opts.onStatus(s);
        }
      }
    }
    if (m.type === "result") {
      costUsd = m.total_cost_usd;
      if (m.subtype === "success") summary = m.result;
      else error = m.subtype === "error_max_budget_usd" ? `Досягнуто межі витрат ($${config.maxBudgetUsd}) на один запит.` : `Агент зупинився: ${m.subtype}`;
    }
  }
  const { text, commit } = splitCommit(summary);
  return { sessionId, summary: text, commit, costUsd, error };
}
