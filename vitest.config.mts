import { defineConfig } from "vitest/config";

// Site tests only; the Telegram bot in bot/ has its own package and tests.
export default defineConfig({
  test: { include: ["src/**/*.test.ts"] },
});
