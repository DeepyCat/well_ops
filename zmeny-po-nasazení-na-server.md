# Walkthrough: Lokální hosting `well_ops`

## Co bylo provedeno
1. **Instalace prostředí:**
   - Nainstalován **Node.js v20.20.2** (`npm 10.8.2`) a **cloudflared 2026.12.2**.
   - Vygenerovány indexy markdownů přes `node pos/md-index.js` (`10 souborů`) a `node kyber/otahalik/md-index.js` (`1 soubor`).
2. **Lokální Node.js server (`server/`):**
   - [index.js](file:///home/ubuntu/well_ops/server/index.js):
     - Plná podpora pravidel z [vercel.json](file:///home/ubuntu/well_ops/vercel.json) (`redirects`, `rewrites`, `cleanUrls: true`, fallback na [404.html](file:///home/ubuntu/well_ops/404.html), blokování citlivých složek `server/`, `.git/`, `.env`).
     - Endpoint `POST /api/submit-doc` (přeposílání na `DOCS_WEBHOOK_URL`).
     - Endpoint `POST /api/github-webhook` s HMAC SHA-256 ověřením (`X-Hub-Signature-256`), který při pushi na `main` spustí `git pull --ff-only origin main`, `md-index.js`, případný `npm install` a čistý restart přes `systemd`.
     - Endpoint `GET /health`.
   - [stream-ws.js](file:///home/ubuntu/well_ops/server/ws/stream-ws.js): WebSocket server na `/ws/stream` s podporou `presence_sync` a `broadcast`.
   - [package.json](file:///home/ubuntu/well_ops/server/package.json), [.env.example](file:///home/ubuntu/well_ops/server/.env.example) a aktualizace [.gitignore](file:///home/ubuntu/well_ops/.gitignore).
3. **Úprava [stream.html](file:///home/ubuntu/well_ops/stream.html):**
   - Odstraněna závislost na externím `@supabase/supabase-js` CDN a nahrazena nativním WebSocketem připojeným na `/ws/stream` s automatickým reconnectem.
   - Databáze Supabase (`player_stats`, `player_auth`, `exams`) v [ops-stats.js](file:///home/ubuntu/well_ops/js/ops-stats.js) a [index.html](file:///home/ubuntu/well_ops/index.html) zůstala beze změn a je plně kompatibilní.
4. **Systemd služba & MOTD dashboard:**
   - [install-services.sh](file:///home/ubuntu/well_ops/server/install-services.sh) nastavil `/etc/systemd/system/well-ops.service` (`Restart=always`, povoleno při startu systému) a MOTD skript `/etc/update-motd.d/99-well-ops`.

## Výsledky ověření
- **Systemd & MOTD:** `well-ops.service` je `active (running)` na portu `3000`; MOTD dashboard zobrazuje stav `well-ops`, `cloudflared`, `/health`, Git commit, poslední auto-rebuild a příkazy pro správu.
- **Routing (`vercel.json`):** Ověřeno `200` pro `/`, `/health`, `/praxe.html`, `/praxe/00/tasks.js`, `/praxe/00/_zadani`, `/teorie.html`, `/kasino`, `/gd`, `/mc`, `/stream`; `308` redirect pro `/games.html`; `404` pro `/server/index.js`, `/server/.env` i neexistující cesty.
- **GitHub Webhook:** Neplatný podpis vrátil `401`, platný `ping` vrátil `200 {"ok":true,"pong":true}`.
- **WebSocket `/ws/stream`:** Ověřeno propojení dvou klientů, `presence_sync` i doručení `broadcast` zprávy.
