const { WebSocketServer, WebSocket } = require('ws');

/**
 * Attaches the /ws/stream WebSocket server to an existing HTTP server.
 * Implements presence tracking and broadcast semantics compatible with stream.html.
 * @param {import('http').Server} httpServer
 */
function attachStreamWebSocket(httpServer) {
  const wss = new WebSocketServer({ server: httpServer, path: '/ws/stream' });

  /** @type {Map<import('ws').WebSocket, { key: string, presence: object | null }>} */
  const clients = new Map();

  function buildPresenceState() {
    const state = {};
    for (const meta of clients.values()) {
      if (!meta.key || !meta.presence) continue;
      if (!state[meta.key]) state[meta.key] = [];
      state[meta.key].push(meta.presence);
    }
    return state;
  }

  function broadcastPresenceSync() {
    const payload = JSON.stringify({
      type: 'presence_sync',
      state: buildPresenceState()
    });
    for (const client of wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    }
  }

  // Heartbeat to clean up stale connections
  const heartbeatInterval = setInterval(() => {
    for (const ws of wss.clients) {
      if (ws.isAlive === false) {
        ws.terminate();
        continue;
      }
      ws.isAlive = false;
      ws.ping();
    }
  }, 25000);

  wss.on('close', () => {
    clearInterval(heartbeatInterval);
  });

  wss.on('connection', (ws) => {
    ws.isAlive = true;
    clients.set(ws, { key: null, presence: null });

    ws.on('pong', () => {
      ws.isAlive = true;
    });

    ws.on('message', (raw) => {
      let msg;
      try {
        msg = JSON.parse(raw.toString('utf8'));
      } catch {
        return;
      }
      if (!msg || typeof msg !== 'object') return;

      const meta = clients.get(ws);
      if (!meta) return;

      if (msg.type === 'join') {
        meta.key = typeof msg.key === 'string' && msg.key ? msg.key : null;
        ws.send(JSON.stringify({
          type: 'presence_sync',
          state: buildPresenceState()
        }));
        return;
      }

      if (msg.type === 'track') {
        if (msg.key && typeof msg.key === 'string') {
          meta.key = msg.key;
        }
        if (msg.payload && typeof msg.payload === 'object') {
          meta.presence = msg.payload;
          if (!meta.key && msg.payload.tabId) {
            meta.key = String(msg.payload.tabId);
          }
          broadcastPresenceSync();
        }
        return;
      }

      if (msg.type === 'broadcast' && typeof msg.event === 'string') {
        const out = JSON.stringify({
          type: 'broadcast',
          event: msg.event,
          payload: msg.payload || {}
        });
        for (const client of wss.clients) {
          if (client !== ws && client.readyState === WebSocket.OPEN) {
            client.send(out);
          }
        }
      }
    });

    ws.on('close', () => {
      const meta = clients.get(ws);
      const hadPresence = !!(meta && meta.presence);
      clients.delete(ws);
      if (hadPresence) {
        broadcastPresenceSync();
      }
    });
  });

  return wss;
}

module.exports = { attachStreamWebSocket };
