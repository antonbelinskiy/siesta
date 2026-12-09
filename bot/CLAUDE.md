# siesta-bot

Telegram bot that lets Iryna (the agency owner) change the site by chatting. Runs on the VPS 45.32.155.178 as the
systemd service `siesta-bot`, user `siesta-bot`. The same server runs `strength-bot` for another project: never
touch its service, user or files in `/srv/strength-bot` and `/srv/strength-diary`.

## How it works

1. A message from an allowed Telegram id (`ALLOWED_USER_IDS`) starts a task: branch `bot-<mmdd>-<rand>` from
   `origin/main` in the workspace `/srv/siesta-site` (`git.ts` `startBranch`).
2. `agent.ts` runs the Claude Agent SDK (`claude-opus-5-5`) in that workspace with the rules for Iryna (Ukrainian,
   no invented facts, never delete the site or its content). `canUseTool` → `checkTool` (`util.ts`) denies files
   outside the repo, `.env`, `.git`, `.vercel`, `bot/`, and bash with push/ssh/sudo/curl/vercel/gh or the bots'
   server folders. The agent ends its answer with `COMMIT: <message>`; `splitCommit` takes it out.
   Photos: bash has no network, so the agent downloads images only through its own tool
   `mcp__siesta__download_image` (`agent.ts`, checks in `images.ts`): https from Unsplash, Pexels or Wikimedia
   Commons only (redirects too), a real JPEG/PNG/WebP up to 15 MB, saved only under `public/images/`; it returns
   width and height for the code.
3. `guardProblems()` (`guard.ts`) blocks the change before any push if a protected path disappears (`src`,
   `src/app`, `src/components`, `src/config`, `src/content`, `public/images`, `brand`, `docs`,
   `docs/company-info.md`, `CLAUDE.md`, `package.json`, `next.config.ts`), if more than 15 files are deleted, or if
   build-time scripts or migrations (`scripts/`, `migrations/`, `drizzle/`; none exist yet) drop or delete data.
   Such changes are done by Anton by hand.
4. `gate()` runs `npm ci`, `npm run check` (types, lint), `npx next build`; one automatic fix-up round if it fails.
5. Commit (authored as Anton Belinskyi, GitHub noreply email) and push; wait for the Vercel branch preview; buttons
   «На прод» (`shipToMain`: rebase on main, push to main) and «Скасувати» (`dropBranch`).
6. While a preview is open, new messages continue the same branch and the same SDK session (`resume`).
   Screenshots (photos, image files, albums) are saved to `.bot-uploads/` in the workspace and passed to the agent.
7. Voice and audio messages (`voice.ts`): up to 5 minutes, transcribed by OpenAI (`OPENAI_API_KEY`,
   `OPENAI_TRANSCRIBE_MODEL`, default `gpt-transcribe`) with a hint of site words. The bot shows «Я почув: …» with
   «Виконати» / «Скасувати»; only «Виконати» turns the text into a task. Audio is not stored. Without the key the bot
   asks for text. OpenAI cost is not in the spend ledger.

State survives restarts in `/srv/siesta-bot/state.json`. Monthly spend (for "% of limit", `MONTHLY_LIMIT_USD`,
default 50) is the bot's own ledger in `/srv/siesta-bot/spend.json`: the SDK reports a cumulative session cost, only
the increase is added. The API key belongs to a separate Anthropic organization with a $50 monthly limit, so the
ledger counts everything on that key (except runs that crash before reporting a cost).
The agent's environment has no `TELEGRAM_BOT_TOKEN` or `OPENAI_API_KEY` (`agentEnv` in `util.ts`): its bash
commands inherit the environment, and it needs neither (nor `DATABASE_URL`).

## Leads from the site

The site's form (`src/leads/actions.ts`) stores a lead in the Neon table `leads` and sends it through this bot's
token to `LEADS_CHAT_IDS` with buttons `lead:<id>:contacted|booked|declined`. `src/leads.ts` creates the table on
start (`DATABASE_URL` in `.env`, the same database as in Vercel), sets the status and edits the message in every
chat (`tg_messages`), and `/zayavky` lists new and recent leads. Only `ALLOWED_USER_IDS` can press the buttons, so
every id in `LEADS_CHAT_IDS` must be in it. The guard blocks data-deleting lines and removal of `src/leads`.

## Search Console digest

`src/gsc.ts` signs a JWT with the service account key (`GSC_KEY_FILE`, `/srv/siesta-bot/gsc-key.json`, 600, outside
the repo; the Google Cloud project is `siesta-seo-bot`, the account `siesta-bot-gsc@siesta-seo-bot.iam.gserviceaccount.com`
with "Restricted" access in Search Console) and reads the Search Analytics API for `GSC_SITE`. `/seo` shows the last
7 days with data (ending 2 days ago) against the 7 before: totals, top queries with their pages, risers, and pages
near the top without clicks. Every Monday from 10:00 Kyiv (checked a minute after start and every 15 minutes) the same goes to `SEO_CHAT_IDS`; `/srv/siesta-bot/seo.json`
remembers the week it was sent.
The digest ends with «Що зробити цього тижня»: up to 3 tasks from `suggestions()` (a page near the top without
clicks → strengthen its content; a page high up but rarely clicked → rewrite its title and description). Each has a
«Доручити» button (`seo:<id>`, tasks kept in `/srv/siesta-bot/seo-tasks.json`): it starts a normal task with the
task text as the request, so it goes through the same checks, preview and «На прод». Not while a task runs or a
preview is open. Brand searches (`BRAND` in `gsc.ts`) get no tasks: the Google profile and links help those.
When a change that started from «Доручити» goes to prod, its page is written to `/srv/siesta-bot/seo-done.json`
(page → time); for 28 days (`COOLDOWN_DAYS`) that page gets no new task and the digest lists it as waiting for Google.

## IndexNow

After «На прод» succeeds, `pingIndexNow` (`indexnow.ts`) runs in the background: waits 3 minutes for Vercel, reads
`sitemap.xml` on `PROD_URL`, and POSTs every page URL to `api.indexnow.org` with `INDEXNOW_KEY` (default in `config.ts`;
the key file is `public/<key>.txt` on the site). The result goes to the log only; a failure never touches the ship reply.

## Files

`src/main.ts` Telegram handlers and the task flow · `src/agent.ts` Agent SDK call and the agent's rules ·
`src/git.ts` git and the check gate · `src/guard.ts` what is never pushed · `src/util.ts` pure helpers ·
`src/config.ts` env (`.env.example` lists every variable).

## On the server

- Code: `/srv/siesta-bot/repo` (a clone of this repo; the bot runs from `bot/`). Secrets: `/srv/siesta-bot/.env` (600).
- Workspace: `/srv/siesta-site`. GitHub access: deploy key `~siesta-bot/.ssh/siesta_deploy` with write access.
- Deploy a bot change: push to main, then
  `ssh root@45.32.155.178 'su - siesta-bot -c "cd /srv/siesta-bot/repo && git pull -q && cd bot && pnpm install --frozen-lockfile" && systemctl restart siesta-bot'`.
  Check first that `/srv/siesta-bot/state.json` is not `"phase": "working"`, or you kill a running task.
- Logs: `journalctl -u siesta-bot -f`.

## Rules

- `pnpm test` and `pnpm typecheck` in `bot/` before pushing. The bot uses pnpm 12 (`packageManager`), the site uses npm. pnpm refuses packages younger than 24 hours and runs only the build scripts listed in `pnpm-workspace.yaml` `allowBuilds` (esbuild, for tsx).
- Anything that widens what the agent may do (`checkTool`) needs a test for the new allowed and denied cases.
- Never log or echo secrets; the bot only checks that they are set.
