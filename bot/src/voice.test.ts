import { afterEach, describe, expect, it, vi } from "vitest";
import { agentEnv } from "./util";
import { transcribe, voiceProblem } from "./voice";

describe("voiceProblem", () => {
  it("accepts normal voice messages", () => expect(voiceProblem(45, 300_000)).toBeNull());
  it("rejects long or huge ones", () => {
    expect(voiceProblem(6 * 60, 1000)).toMatch(/задовге/);
    expect(voiceProblem(60, 25 * 1024 * 1024)).toMatch(/20 МБ/);
  });
});

describe("transcribe", () => {
  afterEach(() => vi.unstubAllGlobals());
  const KEY = "sk-test-secret-123";

  it("sends the audio with model and hint, returns the text", async () => {
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      const form = init.body as FormData;
      expect(form.get("model")).toBe("gpt-transcribe");
      expect(String(form.get("prompt"))).toContain("Сієста");
      expect((form.get("file") as File).name).toBe("voice.ogg");
      expect((init.headers as Record<string, string>).Authorization).toBe(`Bearer ${KEY}`);
      return new Response(JSON.stringify({ text: "  Додай Шрі-Ланку як новий напрямок " }), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);
    await expect(transcribe({ apiKey: KEY, model: "gpt-transcribe" }, Buffer.from("OggS"), "voice.ogg")).resolves.toBe("Додай Шрі-Ланку як новий напрямок");
    expect(fetchMock.mock.calls[0][0]).toBe("https://api.openai.com/v1/audio/transcriptions");
  });

  it("explains an API error without leaking the key", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ error: { message: `Incorrect API key provided: ${KEY}` } }), { status: 401 })),
    );
    const err = await transcribe({ apiKey: KEY, model: "m" }, Buffer.from("x"), "voice.ogg").catch((e: Error) => e);
    expect(err).toBeInstanceOf(Error);
    expect((err as Error).message).toMatch(/OpenAI 401/);
    expect((err as Error).message).not.toContain(KEY);
  });
});

describe("agentEnv", () => {
  it("hides the Telegram token and the OpenAI key from the agent, keeps the Anthropic key", () => {
    const env = agentEnv({ TELEGRAM_BOT_TOKEN: "t", OPENAI_API_KEY: "o", ANTHROPIC_API_KEY: "a", PATH: "/usr/bin" });
    expect(env).toEqual({ ANTHROPIC_API_KEY: "a", PATH: "/usr/bin" });
  });
});
