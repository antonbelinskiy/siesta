/*
 * Голосові повідомлення. Claude аудіо не приймає, тож текст отримуємо від OpenAI
 * (POST /v1/audio/transcriptions). Ірина бачить, що бот почув, і лише після кнопки
 * «Виконати» це стає задачею (main.ts).
 */

/** довші голосові не розпізнаємо: задача на п'ять хвилин мови — це вже лист, а не прохання */
export const MAX_VOICE_SECONDS = 5 * 60;
/** Telegram віддає ботам файли до 20 МБ */
export const MAX_VOICE_BYTES = 20 * 1024 * 1024;

/** слова, які розпізнавач інакше пише з помилками: назви сайту, міст, країн */
export const VOICE_HINT =
  "Сієста, Хмельницький, сайт, превью, IT-Tour, гарячі тури, екскурсійні тури, Туреччина, Єгипет, Болгарія, Греція, Мальдіви, Домінікана, Занзібар, Маврикій, Шрі-Ланка, відгук, напрямок.";

/** чи можна розпізнати це голосове; null, якщо так, інакше пояснення для Ірини */
export function voiceProblem(durationSec: number, bytes: number | undefined): string | null {
  if (durationSec > MAX_VOICE_SECONDS) return `Голосове задовге: до ${MAX_VOICE_SECONDS / 60} хвилин. Розбийте на кілька або напишіть текстом.`;
  if ((bytes ?? 0) > MAX_VOICE_BYTES) return "Файл завеликий, Telegram віддає ботам до 20 МБ.";
  return null;
}

export type Transcriber = { apiKey: string; model: string };

/** текст голосового; кидає помилку зі статусом OpenAI, без ключа в тексті */
export async function transcribe(t: Transcriber, audio: Buffer, filename: string): Promise<string> {
  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(audio)]), filename);
  form.append("model", t.model);
  form.append("prompt", VOICE_HINT);
  const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${t.apiKey}` },
    body: form,
    signal: AbortSignal.timeout(120_000),
  });
  const body = await res.text();
  if (!res.ok) {
    let reason = body.slice(0, 300);
    try {
      reason = (JSON.parse(body) as { error?: { message?: string } }).error?.message ?? reason;
    } catch {}
    throw new Error(`Розпізнавання голосу не вдалося (OpenAI ${res.status}): ${reason.replaceAll(t.apiKey, "***")}`);
  }
  return ((JSON.parse(body) as { text?: string }).text ?? "").trim();
}
