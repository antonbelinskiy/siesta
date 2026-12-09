import fs from "node:fs";
import path from "node:path";
import { Bot, InlineKeyboard, type Context } from "grammy";
import { runAgent } from "./agent";
import { config } from "./config";
import { pingIndexNow } from "./indexnow";
import { changedFiles, commitAndPush, dropBranch, gate, guardProblems, hasChanges, shipToMain, startBranch, useBranch } from "./git";
import { addSpend, branchName, clip, commitTitle, esc, monthKey, previewUrl, promptWithImages, spendLine, type Spend } from "./util";
import { transcribe, voiceProblem } from "./voice";
import { leadSummary, leadsDb, statusLine as leadStatusLine, STATUSES, withStatus, type LeadStatus } from "./leads";
import { digestDue, digestText, fetchWeek, pausedLine, recentlyImproved, suggestions, weekKey, type Suggestion } from "./gsc";

/* ---------- стан: одна задача за раз, переживає перезапуск ---------- */
type State = {
  phase: "idle" | "working" | "review";
  branch: string | null;
  sessionId: string | null;
  requests: string[];
  costUsd: number;
};
const IDLE: State = { phase: "idle", branch: null, sessionId: null, requests: [], costUsd: 0 };
function load(): State {
  try {
    const s = JSON.parse(fs.readFileSync(config.stateFile, "utf8")) as State;
    return s.phase === "working" ? { ...s, phase: s.branch ? "review" : "idle" } : s;
  } catch {
    return { ...IDLE };
  }
}
let state = load();
const save = () => fs.writeFileSync(config.stateFile, JSON.stringify(state, null, 2));
let abort: AbortController | null = null;

/* журнал витрат за місяць: від нього рахуємо відсоток ліміту */
let spend: Spend = (() => {
  try {
    return JSON.parse(fs.readFileSync(config.spendFile, "utf8")) as Spend;
  } catch {
    return { month: monthKey(), usd: 0 };
  }
})();
/** SDK повертає накопичену суму сесії: у журнал іде лише приріст */
function account(sessionTotal: number) {
  const delta = Math.max(0, sessionTotal - state.costUsd);
  state.costUsd = Math.max(state.costUsd, sessionTotal);
  spend = addSpend(spend, delta);
  fs.writeFileSync(config.spendFile, JSON.stringify(spend));
}
const spendText = () => spendLine(state.costUsd, addSpend(spend, 0), config.monthlyLimitUsd);

const bot = new Bot(config.telegramToken);
const HTML = { parse_mode: "HTML" as const, link_preview_options: { is_disabled: true } };
const reviewKeyboard = () => new InlineKeyboard().text("✅ На прод", "ship").text("✖️ Скасувати", "cancel");

/* лише Ірина і Антон; решту мовчки ігноруємо */
bot.use(async (ctx, next) => {
  if (ctx.from && config.allowed.has(ctx.from.id)) return next();
  console.log(`ігнорую ${ctx.from?.id} ${ctx.from?.username ?? ""}`);
});

bot.command("start", (ctx) =>
  ctx.reply(
    [
      "<b>Вітаю!</b> Я змінюю сайт «Сієсти» за вашими словами.",
      "",
      "Напишіть, що зробити, наприклад: <i>«Додай відгук від Олени: …»</i> або <i>«На сторінці Туреччини зроби фото більшими»</i>.",
      "Я внесу зміни, перевірю, що сайт збирається, і надішлю посилання на превью. Відвідувачі сайту нічого не побачать, доки ви не натиснете <b>«На прод»</b>.",
      "",
      "Можна надсилати скріншоти: підпис до фото стане завданням, кілька фото альбомом підуть разом.",
      "Можна надиктувати голосове: я покажу, що почув, і візьмуся до роботи після кнопки <b>«Виконати»</b>.",
      "Поки превью відкрите, наступні повідомлення доповнюють ту саму зміну.",
      "/status: що зараз відбувається · /stop: зупинити роботу · /zayavky: заявки з сайту · /seo: Google за тиждень",
    ].join("\n"),
    HTML,
  ),
);

bot.command("status", (ctx) => {
  const s = state;
  const text =
    s.phase === "idle"
      ? "Вільний. Напишіть, що змінити."
      : s.phase === "working"
        ? "Працюю над змінами. /stop, щоб зупинити."
        : `Чекаю рішення щодо превью:\n${previewUrl(s.branch!, config.vercelProject, config.vercelTeam)}\nНапишіть, що ще змінити, або натисніть кнопку.`;
  return ctx.reply(`${text}\n\n${spendText()}`, s.phase === "review" ? { reply_markup: reviewKeyboard() } : {});
});

bot.command("stop", async (ctx) => {
  if (state.phase !== "working" || !abort) return ctx.reply("Зараз нічого не виконується.");
  abort.abort();
  return ctx.reply("Зупиняю…");
});

bot.callbackQuery("ship", async (ctx) => {
  await ctx.answerCallbackQuery();
  if (state.phase !== "review" || !state.branch) return ctx.reply("Немає змін, що чекають на прод.");
  await ctx.editMessageReplyMarkup().catch(() => {});
  const msg = await ctx.reply("🚀 Викладаю на прод…");
  try {
    await shipToMain(config.workspace, state.branch);
    markSeoDone(state.requests);
    state = { ...IDLE };
    save();
    void pingIndexNow(config.prodUrl, config.indexNowKey);
    await ctx.api.editMessageText(msg.chat.id, msg.message_id, `✅ Готово. Через 1–2 хвилини зміни будуть тут:\n${config.prodUrl}`, HTML);
  } catch (e) {
    await ctx.api.editMessageText(msg.chat.id, msg.message_id, `⚠️ Не вдалося викласти.\n<pre>${esc(clip((e as Error).message, 1500))}</pre>`, HTML);
  }
});

bot.callbackQuery("cancel", async (ctx) => {
  await ctx.answerCallbackQuery();
  if (state.phase !== "review" || !state.branch) return ctx.reply("Скасовувати нічого.");
  await ctx.editMessageReplyMarkup().catch(() => {});
  await dropBranch(config.workspace, state.branch);
  state = { ...IDLE };
  save();
  return ctx.reply("Скасовано. На проді нічого не змінилось.");
});

/* ---------- заявки з сайту: статус кнопками, список /zayavky (leads.ts) ---------- */
const leads = config.databaseUrl ? leadsDb(config.databaseUrl) : null;
const whoIs = (ctx: Context) => ctx.from?.first_name || ctx.from?.username || "хтось";

bot.callbackQuery(/^lead:(\d+):(contacted|booked|declined)$/, async (ctx) => {
  if (!leads) return ctx.answerCallbackQuery({ text: "База заявок не налаштована." });
  const [, rawId, rawStatus] = ctx.match;
  const status = rawStatus as LeadStatus;
  const by = whoIs(ctx);
  const lead = await leads.setStatus(Number(rawId), status, by);
  if (!lead) return ctx.answerCallbackQuery({ text: "Такої заявки немає." });
  await ctx.answerCallbackQuery({ text: STATUSES[status] });
  // те саме повідомлення в усіх чатах, куди прийшла заявка; кнопки лишаються, щоб змінити статус
  const text = withStatus(ctx.callbackQuery.message?.text ?? `Заявка №${lead.id}`, leadStatusLine(status, by, new Date()));
  const markup = ctx.callbackQuery.message?.reply_markup;
  const targets = lead.tg_messages.length
    ? lead.tg_messages
    : ctx.callbackQuery.message
      ? [{ chat: ctx.callbackQuery.message.chat.id, message: ctx.callbackQuery.message.message_id }]
      : [];
  for (const t of targets) await ctx.api.editMessageText(t.chat, t.message, text, { reply_markup: markup }).catch(() => {});
});

bot.command("zayavky", async (ctx) => {
  if (!leads) return ctx.reply("База заявок ще не налаштована.");
  const { fresh, latest } = await leads.list();
  const parts = [
    fresh.length ? `<b>Необроблені: ${fresh.length}</b>\n\n${fresh.map((l) => esc(leadSummary(l))).join("\n\n")}` : "Необроблених заявок немає.",
    latest.length ? `<b>Останні оброблені</b>\n\n${latest.map((l) => esc(leadSummary(l))).join("\n\n")}` : "",
  ].filter(Boolean);
  return ctx.reply(clip(parts.join("\n\n—\n\n")), HTML);
});

/* ---------- Google Search Console: /seo і щопонеділка (gsc.ts) ---------- */
const gscReady = () => fs.existsSync(config.gscKeyFile);

/* завдання з кнопок «Доручити»: зберігаємо у файл, щоб кнопки працювали й після перезапуску */
type SeoTask = Omit<Suggestion, "page"> & { page?: string; createdAt: string };
function loadTasks(): Record<string, SeoTask> {
  try {
    return JSON.parse(fs.readFileSync(config.seoTasksFile, "utf8")) as Record<string, SeoTask>;
  } catch {
    return {};
  }
}
function saveTasks(list: Suggestion[]) {
  const all = loadTasks();
  const ids = list.map((t) => {
    const id = Math.random().toString(36).slice(2, 10);
    all[id] = { ...t, createdAt: new Date().toISOString() };
    return id;
  });
  // лишаємо останні 30, старі кнопки просто застаріють
  const kept = Object.entries(all).sort((x, y) => y[1].createdAt.localeCompare(x[1].createdAt)).slice(0, 30);
  fs.writeFileSync(config.seoTasksFile, JSON.stringify(Object.fromEntries(kept), null, 2));
  return ids;
}

/* виконані завдання зі зведення: сторінка → коли виклали на прод; такі сторінки якийсь час не пропонуємо */
function loadDone(): Record<string, string> {
  try {
    return JSON.parse(fs.readFileSync(config.seoDoneFile, "utf8")) as Record<string, string>;
  } catch {
    return {};
  }
}
/** після «На прод»: якщо зміна почалась із кнопки «Доручити», запам'ятати її сторінку */
function markSeoDone(requests: string[]) {
  // завдання, збережені до появи поля page, мають шлях лише в тексті
  const pages = Object.values(loadTasks())
    .filter((t) => requests.includes(t.prompt))
    .map((t) => t.page ?? /сторінка (\/\S*) показується/.exec(t.prompt)?.[1])
    .filter((p): p is string => !!p);
  if (!pages.length) return;
  try {
    const done = loadDone();
    for (const p of pages) done[p] = new Date().toISOString();
    fs.writeFileSync(config.seoDoneFile, JSON.stringify(done, null, 2));
    console.log(`seo: виконано ${pages.join(", ")}`);
  } catch (e) {
    console.error("seo done", (e as Error).message);
  }
}

/** зведення з блоком «Що зробити цього тижня» і кнопками «Доручити» */
async function seoDigest() {
  const data = await fetchWeek(config.gscKeyFile, config.gscSite);
  const paused = recentlyImproved(loadDone());
  const tasks = suggestions(data, 3, new Set(paused.keys()));
  let text = digestText(data);
  if (paused.size) text += `\n\n⏳ ${pausedLine(paused)}`;
  if (!tasks.length) return { text: clip(text), keyboard: undefined };
  text += `\n\n🛠 Що зробити цього тижня:\n${tasks.map((t, i) => `${i + 1}. ${t.title}`).join("\n")}\n\nКнопка «Доручити» запускає звичайну зміну: я внесу правки й надішлю превью, на прод — лише після вашої кнопки.`;
  const ids = saveTasks(tasks);
  const keyboard = new InlineKeyboard();
  ids.forEach((id, i) => keyboard.text(`🛠 ${i + 1}. Доручити`, `seo:${id}`).row());
  return { text: clip(text, 3800), keyboard };
}

bot.command("seo", async (ctx) => {
  if (!gscReady()) return ctx.reply("Зведення з Google ще не налаштоване.");
  const msg = await ctx.reply("📈 Збираю дані з Google…");
  try {
    const { text, keyboard } = await seoDigest();
    await ctx.api.editMessageText(msg.chat.id, msg.message_id, text, { link_preview_options: { is_disabled: true }, reply_markup: keyboard });
  } catch (e) {
    console.error("seo", (e as Error).message);
    await ctx.api.editMessageText(msg.chat.id, msg.message_id, `⚠️ ${clip((e as Error).message, 500)}`);
  }
});

bot.callbackQuery(/^seo:(\w+)$/, async (ctx) => {
  const task = loadTasks()[ctx.match[1]];
  if (!task) return ctx.answerCallbackQuery({ text: "Це завдання застаріло. Надішліть /seo ще раз." });
  if (state.phase === "working") return ctx.answerCallbackQuery({ text: "Ще працюю над попереднім. Натисніть, коли закінчу." });
  if (state.phase === "review")
    return ctx.answerCallbackQuery({ text: "Спершу завершіть поточну зміну: «На прод» або «Скасувати».", show_alert: true });
  await ctx.answerCallbackQuery({ text: "Беру в роботу" });
  // прибираємо лише натиснуту кнопку, інші завдання лишаються
  const rows = (ctx.callbackQuery.message?.reply_markup?.inline_keyboard ?? []).filter(
    (row) => !row.some((b) => "callback_data" in b && b.callback_data === ctx.callbackQuery.data),
  );
  await ctx.editMessageReplyMarkup({ reply_markup: rows.length ? { inline_keyboard: rows } : undefined }).catch(() => {});
  await ctx.reply(`🛠 Доручено: ${task.title}`);
  return submit(ctx, task.prompt, []);
});

/** щотижневе зведення тим, хто в SEO_CHAT_IDS; позначку «вже надіслано» тримаємо у файлі */
async function weeklySeo() {
  if (!config.seoChatIds.size || !gscReady()) return;
  let last: string | null = null;
  try {
    last = (JSON.parse(fs.readFileSync(config.seoStateFile, "utf8")) as { week?: string }).week ?? null;
  } catch {}
  const now = new Date();
  if (!digestDue(now, last)) return;
  const { text, keyboard } = await seoDigest();
  for (const chat of config.seoChatIds)
    await bot.api.sendMessage(chat, text, { link_preview_options: { is_disabled: true }, reply_markup: keyboard }).catch((e) => console.error("seo send", e.message));
  fs.writeFileSync(config.seoStateFile, JSON.stringify({ week: weekKey(now) }));
  console.log(`seo: зведення надіслано (${[...config.seoChatIds].join(", ")})`);
}
const runWeeklySeo = () => void weeklySeo().catch((e) => console.error("seo weekly", (e as Error).message));
// перша перевірка через хвилину після старту, далі кожні 15 хвилин
setTimeout(runWeeklySeo, 60_000);
setInterval(runWeeklySeo, 15 * 60_000);

bot.on("message:text", async (ctx) => {
  const text = ctx.message.text.trim();
  if (text.startsWith("/")) return ctx.reply("Невідома команда. /start: як мною користуватись.");
  return submit(ctx, text, []);
});

/* ---------- скріншоти: фото або файл-картинка; альбом збираємо в одну задачу ---------- */
const albums = new Map<string, { ctx: Context; caption: string; files: string[]; timer: NodeJS.Timeout }>();
function onImage(ctx: Context, fileId: string) {
  const m = ctx.message!;
  const caption = (m.caption ?? "").trim();
  if (!m.media_group_id) return void submit(ctx, caption, [fileId]);
  const a = albums.get(m.media_group_id);
  if (a) {
    a.files.push(fileId);
    if (caption) a.caption = caption;
    return;
  }
  const entry = {
    ctx,
    caption,
    files: [fileId],
    timer: setTimeout(() => {
      albums.delete(m.media_group_id!);
      void submit(entry.ctx, entry.caption, entry.files);
    }, 1500),
  };
  albums.set(m.media_group_id, entry);
}
bot.on("message:photo", (ctx) => onImage(ctx, ctx.message.photo.at(-1)!.file_id));
bot.on("message:document", (ctx) => {
  const d = ctx.message.document;
  if (!d.mime_type?.startsWith("image/")) return ctx.reply("Я розумію текст, голосові й картинки (скріншоти). Інші файли поки не читаю.");
  if ((d.file_size ?? 0) > 20 * 1024 * 1024) return ctx.reply("Картинка завелика, максимум 20 МБ.");
  onImage(ctx, d.file_id);
});

/** вміст файлу з Telegram і його шлях на серверах Telegram (для розширення) */
async function telegramFile(fileId: string) {
  const f = await bot.api.getFile(fileId);
  const r = await fetch(`https://api.telegram.org/file/bot${config.telegramToken}/${f.file_path}`);
  if (!r.ok) throw new Error(`Не вдалося завантажити файл з Telegram (${r.status})`);
  return { data: Buffer.from(await r.arrayBuffer()), filePath: f.file_path ?? "" };
}

/* ---------- голосові: розпізнаємо, показуємо текст, виконуємо після «Виконати» ---------- */
/** розпізнані, але ще не підтверджені голосові; після перезапуску бота кнопки застарівають */
const heard = new Map<string, string>();
async function onVoice(ctx: Context, fileId: string, durationSec: number, bytes: number | undefined, filename: string) {
  if (!config.openaiApiKey) return ctx.reply("Голосові поки не налаштовані. Напишіть, будь ласка, текстом.");
  const problem = voiceProblem(durationSec, bytes);
  if (problem) return ctx.reply(problem);
  const msg = await ctx.reply("🎙 Слухаю голосове…");
  const edit = (text: string, extra: object = {}) => ctx.api.editMessageText(msg.chat.id, msg.message_id, text, { ...HTML, ...extra });
  try {
    const { data } = await telegramFile(fileId);
    const text = await transcribe({ apiKey: config.openaiApiKey, model: config.transcribeModel }, data, filename);
    if (!text) return edit("Не розчув слів. Спробуйте ще раз або напишіть текстом.");
    const id = Math.random().toString(36).slice(2, 10);
    heard.set(id, text);
    const keyboard = new InlineKeyboard().text("✅ Виконати", `voice:${id}:go`).text("✖️ Скасувати", `voice:${id}:no`);
    return edit(`🎙 Я почув:\n\n<i>${esc(clip(text, 3000))}</i>\n\nВиконати? Якщо почув не так, скасуйте й надиктуйте або напишіть ще раз.`, { reply_markup: keyboard });
  } catch (e) {
    console.error("voice", (e as Error).message);
    return edit(`⚠️ ${esc(clip((e as Error).message, 500))}\nНапишіть, будь ласка, текстом.`);
  }
}
bot.on("message:voice", (ctx) => onVoice(ctx, ctx.message.voice.file_id, ctx.message.voice.duration, ctx.message.voice.file_size, "voice.ogg"));
bot.on("message:audio", (ctx) => {
  const a = ctx.message.audio;
  return onVoice(ctx, a.file_id, a.duration, a.file_size, a.file_name || "audio.mp3");
});
bot.callbackQuery(/^voice:(\w+):(go|no)$/, async (ctx) => {
  await ctx.answerCallbackQuery();
  await ctx.editMessageReplyMarkup().catch(() => {});
  const [, id, choice] = ctx.match;
  const text = heard.get(id);
  heard.delete(id);
  if (!text) return ctx.reply("Ця кнопка застаріла. Надиктуйте або напишіть ще раз.");
  if (choice === "no") return ctx.reply("Добре, не виконую. Надиктуйте ще раз або напишіть текстом.");
  return submit(ctx, text, []);
});

const UPLOADS = ".bot-uploads";
/** завантажити файли з Telegram у робочу копію; повертає шляхи відносно репозиторію */
async function download(fileIds: string[]) {
  const dir = path.join(config.workspace, UPLOADS);
  fs.mkdirSync(dir, { recursive: true });
  // старі скріншоти прибираємо через тиждень
  for (const f of fs.readdirSync(dir)) {
    const full = path.join(dir, f);
    if (Date.now() - fs.statSync(full).mtimeMs > 7 * 864e5) fs.rmSync(full, { force: true });
  }
  const out: string[] = [];
  for (const [i, id] of fileIds.entries()) {
    const { data, filePath } = await telegramFile(id);
    const ext = path.extname(filePath).toLowerCase() || ".jpg";
    const name = `${Date.now()}-${i + 1}${ext}`;
    fs.writeFileSync(path.join(dir, name), data);
    out.push(`${UPLOADS}/${name}`);
  }
  return out;
}

function submit(ctx: Context, text: string, files: string[]) {
  if (state.phase === "working") return ctx.reply("Ще працюю над попереднім. Зачекайте або /stop.");
  // довга робота: не блокуємо обробку /stop та кнопок
  void work(ctx, text, files).catch(async (e) => {
    console.error(e);
    state.phase = state.branch ? "review" : "idle";
    save();
    await ctx.reply(`⚠️ Помилка: ${esc(clip((e as Error).message, 1500))}`, HTML).catch(() => {});
  });
}

/** статус-повідомлення, яке оновлюється не частіше ніж раз на 2,5 с */
async function statusLine(ctx: Context) {
  const msg = await ctx.reply("⏳ Беруся до роботи…");
  let last = "",
    at = 0,
    pending: NodeJS.Timeout | null = null;
  const push = (s: string) => ctx.api.editMessageText(msg.chat.id, msg.message_id, s).catch(() => {});
  return {
    set(s: string) {
      last = s;
      const wait = 2000 - (Date.now() - at);
      if (pending) return;
      pending = setTimeout(
        () => {
          pending = null;
          at = Date.now();
          void push(last);
        },
        Math.max(0, wait),
      );
    },
    async done(s: string) {
      if (pending) clearTimeout(pending);
      await push(s);
    },
  };
}

/** чекаємо, поки Vercel збере превью; статус оновлюється кожні 3 с незалежно від запитів */
async function waitForPreview(url: string, onTick: (s: string) => void) {
  const started = Date.now();
  const tick = setInterval(() => onTick(`🚀 Vercel збирає превью… ${Math.round((Date.now() - started) / 1000)} с`), 3000);
  try {
    while (Date.now() - started < 10 * 60_000) {
      try {
        const r = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(8000) });
        if (r.status === 200) return true;
      } catch {}
      await new Promise((r) => setTimeout(r, 5000));
    }
    return false;
  } finally {
    clearInterval(tick);
  }
}

async function work(ctx: Context, text: string, files: string[] = []) {
  const fresh = state.phase === "idle";
  const asked = files.length ? `${text || "(без підпису)"} [скріншотів: ${files.length}]` : text;
  state = fresh ? { ...IDLE, phase: "working", branch: branchName(), requests: [asked] } : { ...state, phase: "working", requests: [...state.requests, asked] };
  save();
  const status = await statusLine(ctx);
  if (fresh) await startBranch(config.workspace, state.branch!);
  else await useBranch(config.workspace, state.branch!);

  if (files.length) status.set("🖼 Завантажую скріншоти…");
  const images = files.length ? await download(files) : [];

  abort = new AbortController();
  let run = await runAgent(promptWithImages(text, images), { resume: state.sessionId, abort, onStatus: status.set });
  let commitMsg = run.commit;
  state.sessionId = run.sessionId;
  account(run.costUsd);
  save();

  if (abort.signal.aborted) {
    abort = null;
    state.phase = "review";
    save();
    await status.done("⏹ Зупинено. Напишіть, що робити далі, або скасуйте зміну.");
    return ctx.reply("Що далі?", { reply_markup: reviewKeyboard() });
  }

  const changed = (await hasChanges(config.workspace)) || (await changedFiles(config.workspace)).length > 0;
  if (!changed) {
    abort = null;
    if (fresh) {
      await dropBranch(config.workspace, state.branch!);
      state = { ...IDLE };
    } else state.phase = "review";
    save();
    await status.done(run.error ? `⚠️ ${run.error}` : "💬 Відповідь без змін у коді");
    return ctx.reply(clip(run.summary || run.error || "Готово."), state.phase === "review" ? { reply_markup: reviewKeyboard() } : {});
  }

  // захист: знищення вмісту і масове видалення коду не відправляємо
  const blocked = await guardProblems(config.workspace);
  if (blocked.length) {
    abort = null;
    state.phase = "review";
    save();
    await status.done("🛑 Зміну заблоковано");
    console.log("blocked", state.branch, blocked);
    return ctx.reply(
      [
        "Ця зміна видаляє вміст або велику частину сайту, тому я її не відправляю.",
        "",
        ...blocked.map((b) => `• ${esc(clip(b, 300))}`),
        "",
        "Таке робить лише Антон вручну. Напишіть, як зробити без видалення, або скасуйте.",
      ].join("\n"),
      { ...HTML, reply_markup: reviewKeyboard() },
    );
  }

  // перевірка: типи, лінт і збірка; одна спроба виправити
  status.set("🧪 Перевіряю, що сайт збирається…");
  let check = await gate(config.workspace);
  if (!check.ok && !abort.signal.aborted) {
    status.set("🔧 Перевірка не пройшла, виправляю…");
    run = await runAgent(`Перевірка впала. Виправ, будь ласка:\n\n${check.log}`, { resume: state.sessionId, abort, onStatus: status.set });
    commitMsg = run.commit || commitMsg;
    state.sessionId = run.sessionId;
    account(run.costUsd);
    save();
    status.set("🧪 Перевіряю ще раз…");
    check = await gate(config.workspace);
  }
  abort = null;
  if (!check.ok) {
    state.phase = "review";
    save();
    await status.done("❌ Сайт не збирається з цією зміною");
    return ctx.reply(`Не вдалося довести зміну до робочого стану. Напишіть уточнення або скасуйте.\n<pre>${esc(clip(check.log, 1500))}</pre>`, {
      ...HTML,
      reply_markup: reviewKeyboard(),
    });
  }

  if (await hasChanges(config.workspace)) {
    status.set("📤 Надсилаю зміни…");
    await commitAndPush(config.workspace, state.branch!, commitMsg || commitTitle(state.requests[0] ?? (text || "Зміни за скріншотом")), state.requests.join("\n\n"));
  }
  const url = previewUrl(state.branch!, config.vercelProject, config.vercelTeam);
  const ready = await waitForPreview(url, status.set);
  state.phase = "review";
  save();
  await status.done(ready ? "✅ Превью готове" : "⌛ Превью ще збирається");
  const html = [
    clip(esc(run.summary || "Зміни внесено.")),
    "",
    `<b>Превью:</b> ${url}`,
    ready ? "" : "Vercel ще збирає, відкрийте посилання за хвилину.",
    esc(spendText()),
    "",
    "Напишіть, що ще змінити, або натисніть кнопку.",
  ]
    .filter((l, i, a) => l || a[i - 1])
    .join("\n");
  /* якщо Telegram не прийняв розмітку, головне (посилання й кнопки) все одно має дійти */
  return ctx.reply(html, { ...HTML, reply_markup: reviewKeyboard() }).catch(() =>
    ctx.reply(html.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"), { reply_markup: reviewKeyboard() }),
  );
}

bot.catch((e) => console.error("bot error", e.error));
await bot.api.setMyCommands([
  { command: "start", description: "Як користуватись" },
  { command: "status", description: "Що зараз відбувається" },
  { command: "stop", description: "Зупинити роботу" },
  { command: "zayavky", description: "Заявки з сайту" },
  { command: "seo", description: "Google за тиждень" },
]);
if (leads) await leads.ensureSchema().then(() => console.log("leads: таблиця готова"), (e) => console.error("leads: схема", e));
console.log(`siesta-bot: старт, дозволені ${[...config.allowed].join(", ")}`);
await bot.start({ drop_pending_updates: false });
