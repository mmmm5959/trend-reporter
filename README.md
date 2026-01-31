# Trend Report Bot (personal)

Web admin + Discord `/ask` + daily 08:00 JST report posting.

## What you get (MVP)
- Web UI (localhost) to manage topics + run report manually
- SQLite storage (topics/articles/reports)
- Daily report generation (Google News RSS search, JA/EN)
- Discord bot:
  - `/ask question` → answers by returning the relevant section from today’s report
  - daily report post via cron (uses bot token to post)

## Requirements
- Linux Mint (or any Linux)
- Node.js 18+

## Setup

```bash
cd trend-report-bot
cp .env.example .env
# edit .env (add your Discord token + IDs + admin password)

npm install
npm run db:push
npm run db:seed
npm run discord:register
```

### Run locally

Terminal 1 (web):
```bash
npm run dev
```
Open: http://localhost:3000

Terminal 2 (discord bot):
```bash
npm run bot:start
```

### Manual daily run (collect + generate + post)
```bash
npm run report:daily
```

## Cron (every day 08:00 JST)

```bash
crontab -e
```

Example:
```cron
0 8 * * * cd /ABS/PATH/trend-report-bot && /usr/bin/env bash -lc 'npm run report:daily >> logs/cron.log 2>&1'
```

Create log dir:
```bash
mkdir -p logs
```

## Discord setup notes
- In Discord Developer Portal:
  - Enable **Message Content Intent** is NOT required for `/ask` (slash commands), but OK to enable.
- Invite URL: OAuth2 → URL Generator
  - Scopes: `bot`, `applications.commands`
  - Permissions: View Channels / Send Messages / Embed Links / Read Message History

## Security
This is for personal/local use. The web admin uses a simple password cookie. Don’t expose it to the public internet as-is.
