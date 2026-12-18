const crypto = require('crypto');
const fs = require('fs');
const http = require('http');
const path = require('path');
const { exec } = require('child_process');
const express = require('express');
const dotenv = require('dotenv');
const { attachStreamWebSocket } = require('./ws/stream-ws');

dotenv.config({ path: path.join(__dirname, '.env') });

const ROOT_DIR = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT) || 3000;
const DEPLOY_STATUS_FILE = path.join('/tmp', 'well-ops-last-deploy.json');

const BLOCKED_PREFIXES = ['/server', '/.git', '/.agents', '/.github', '/discord-bot'];

function loadVercelConfig() {
  const cfgPath = path.join(ROOT_DIR, 'vercel.json');
  try {
    return JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  } catch (err) {
    console.warn('[SERVER] Could not load vercel.json:', err.message);
    return { cleanUrls: true, rewrites: [], redirects: [] };
  }
}

function compileRouteRule(rule) {
  // Convert Vercel path pattern like /praxe/(.*) or /hry/(.*)/games.html into regex
  const regexStr = '^' + rule.source + '$';
  return {
    regex: new RegExp(regexStr),
    destination: rule.destination,
    permanent: Boolean(rule.permanent)
  };
}

const vercelConfig = loadVercelConfig();
const compiledRedirects = (vercelConfig.redirects || []).map(compileRouteRule);
const compiledRewrites = (vercelConfig.rewrites || []).map(compileRouteRule);

function applyDestination(destination, match) {
  return destination.replace(/\$(\d+)/g, (_, idx) => match[Number(idx)] || '');
}

function isPathBlocked(urlPath) {
  const lower = urlPath.toLowerCase();
  if (lower.includes('/.env') || lower.endsWith('.env')) return true;
  return BLOCKED_PREFIXES.some((prefix) => lower === prefix || lower.startsWith(prefix + '/'));
}

function resolveStaticFile(urlPath) {
  let cleanPath;
  try {
    cleanPath = decodeURIComponent(urlPath);
  } catch {
    return null;
  }

  if (isPathBlocked(cleanPath)) return null;

  const relPath = cleanPath.replace(/^\/+/, '');
  const candidate = path.resolve(ROOT_DIR, relPath);

  // Prevent path traversal outside ROOT_DIR
  if (candidate !== ROOT_DIR && !candidate.startsWith(ROOT_DIR + path.sep)) {
    return null;
  }

  try {
    const stat = fs.statSync(candidate);
    if (stat.isFile()) return candidate;
    if (stat.isDirectory()) {
      const idx = path.join(candidate, 'index.html');
      if (fs.existsSync(idx) && fs.statSync(idx).isFile()) return idx;
    }
  } catch {
    // Not found directly, try cleanUrls below
  }

  if (vercelConfig.cleanUrls && !path.extname(candidate)) {
    const htmlCandidate = candidate + '.html';
    if (htmlCandidate.startsWith(ROOT_DIR + path.sep)) {
      try {
        if (fs.statSync(htmlCandidate).isFile()) return htmlCandidate;
      } catch {
        // Ignore
      }
    }
  }

  return null;
}

function execAsync(cmd, cwd) {
  return new Promise((resolve, reject) => {
    exec(cmd, { cwd, maxBuffer: 1024 * 1024 * 5 }, (err, stdout, stderr) => {
      if (err) {
        err.stdout = stdout;
        err.stderr = stderr;
        return reject(err);
      }
      resolve({ stdout, stderr });
    });
  });
}

let rebuildInProgress = false;

async function runAutoRebuild(commitInfo) {
  if (rebuildInProgress) {
    console.log('[WEBHOOK] Rebuild already in progress, skipping duplicate trigger.');
    return;
  }
  rebuildInProgress = true;
  const startedAt = new Date().toISOString();

  try {
    const { stdout: beforeSha } = await execAsync('git rev-parse HEAD', ROOT_DIR);
    await execAsync('git pull --ff-only origin main', ROOT_DIR);
    const { stdout: afterSha } = await execAsync('git rev-parse HEAD', ROOT_DIR);

    await execAsync('node pos/md-index.js && node kyber/otahalik/md-index.js', ROOT_DIR);

    let changedFiles = '';
    if (beforeSha.trim() !== afterSha.trim()) {
      const diffRes = await execAsync(`git diff --name-only ${beforeSha.trim()} ${afterSha.trim()}`, ROOT_DIR);
      changedFiles = diffRes.stdout || '';
    }

    const pkgChanged = /^server\/package(-lock)?\.json$/m.test(changedFiles);
    if (pkgChanged) {
      console.log('[WEBHOOK] server/package.json changed, running npm install...');
      await execAsync('npm install --omit=dev', __dirname);
    }

    const serverChanged = /^(server\/|vercel\.json$)/m.test(changedFiles);
    fs.writeFileSync(DEPLOY_STATUS_FILE, JSON.stringify({
      status: 'ok',
      startedAt,
      finishedAt: new Date().toISOString(),
      commit: afterSha.trim().slice(0, 7),
      message: commitInfo || '',
      restarted: serverChanged
    }, null, 2));

    console.log(`[WEBHOOK] Rebuild completed (${afterSha.trim().slice(0, 7)}). Restart needed: ${serverChanged}`);

    if (serverChanged) {
      setTimeout(() => {
        console.log('[WEBHOOK] Exiting for systemd restart...');
        process.exit(0);
      }, 300);
    }
  } catch (err) {
    console.error('[WEBHOOK] Rebuild failed:', err.message, err.stderr || '');
    try {
      fs.writeFileSync(DEPLOY_STATUS_FILE, JSON.stringify({
        status: 'error',
        startedAt,
        finishedAt: new Date().toISOString(),
        error: err.message
      }, null, 2));
    } catch {}
  } finally {
    rebuildInProgress = false;
  }
}

const app = express();
app.disable('x-powered-by');

app.get('/health', (_req, res) => {
  res.json({ ok: true, uptime: Math.floor(process.uptime()) });
});

// /api/submit-doc (migrated from api/submit-doc.js)
app.options('/api/submit-doc', (_req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.status(200).end();
});

app.post('/api/submit-doc', async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  const webhookUrl = process.env.DOCS_WEBHOOK_URL;
  if (!webhookUrl) {
    console.error('[SUBMIT-DOC] DOCS_WEBHOOK_URL is not configured in server/.env');
    return res.status(500).json({
      error: 'DOCS_WEBHOOK_URL neni nastaveno v konfiguraci serveru!'
    });
  }

  try {
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(chunk);
    }
    const bodyBuffer = Buffer.concat(chunks);

    const discordResponse = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'content-type': req.headers['content-type'] || 'application/json'
      },
      body: bodyBuffer
    });

    const responseText = await discordResponse.text();
    if (!discordResponse.ok) {
      console.error(`[SUBMIT-DOC] Discord returned ${discordResponse.status}:`, responseText);
      return res.status(discordResponse.status).send(responseText);
    }

    res.setHeader('Content-Type', 'application/json');
    try {
      return res.status(200).json(JSON.parse(responseText));
    } catch {
      return res.status(200).json({ success: true, message: responseText || 'OK' });
    }
  } catch (error) {
    console.error('[SUBMIT-DOC] Error forwarding to Discord:', error);
    return res.status(502).json({
      error: 'Chyba pri preposilani dat na Discord Webhook.',
      details: error.message
    });
  }
});

// GitHub Webhook for automatic pull + md-index rebuild
app.post('/api/github-webhook', express.raw({ type: 'application/json', limit: '2mb' }), (req, res) => {
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  if (!secret) {
    return res.status(500).json({ error: 'GITHUB_WEBHOOK_SECRET is not configured' });
  }

  const sigHeader = req.get('X-Hub-Signature-256') || '';
  const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from('');
  const expectedSig = 'sha256=' + crypto.createHmac('sha256', secret).update(rawBody).digest('hex');

  const sigBuf = Buffer.from(sigHeader);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  const event = req.get('X-GitHub-Event');
  if (event === 'ping') {
    return res.status(200).json({ ok: true, pong: true });
  }

  let payload = {};
  try {
    payload = JSON.parse(rawBody.toString('utf8'));
  } catch {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }

  if (event === 'push' && payload.ref === 'refs/heads/main') {
    const commitMsg = payload.head_commit && payload.head_commit.message ? payload.head_commit.message.split('\n')[0] : '';
    res.status(200).json({ ok: true, status: 'rebuild_started' });
    setImmediate(() => runAutoRebuild(commitMsg));
    return;
  }

  return res.status(200).json({ ok: true, ignored: true, event, ref: payload.ref || null });
});

// Vercel-compatible redirects, rewrites, cleanUrls, and static file serving
app.use((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).send('Method Not Allowed');
  }

  const reqPath = req.path || '/';

  // 1. Redirects
  for (const rule of compiledRedirects) {
    const match = rule.regex.exec(reqPath);
    if (match) {
      const target = applyDestination(rule.destination, match);
      return res.redirect(rule.permanent ? 308 : 307, target);
    }
  }

  // 2. Rewrites
  let targetPath = reqPath;
  for (const rule of compiledRewrites) {
    const match = rule.regex.exec(reqPath);
    if (match) {
      targetPath = applyDestination(rule.destination, match);
      break;
    }
  }

  // 3. Static file + cleanUrls resolution
  const filePath = resolveStaticFile(targetPath);
  if (filePath) {
    return res.sendFile(filePath);
  }

  // 4. Fallback 404.html
  const notFoundFile = path.join(ROOT_DIR, '404.html');
  if (fs.existsSync(notFoundFile)) {
    return res.status(404).sendFile(notFoundFile);
  }
  return res.status(404).send('404 Not Found');
});

const httpServer = http.createServer(app);
attachStreamWebSocket(httpServer);

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`[WELL_OPS] Local server listening on http://localhost:${PORT}`);
});
