import fs from "node:fs";
import { pathToFileURL } from "node:url";

const UPDATE_PREFIX_RE = /^upd:\s*(.+)$/i;

/**
 * Extracts commits from a GitHub push payload whose subject line starts with "upd:".
 */
export function extractUpdateCommits(eventPayload) {
  if (!eventPayload || typeof eventPayload !== "object") return [];
  const rawCommits = Array.isArray(eventPayload.commits) && eventPayload.commits.length > 0
    ? eventPayload.commits
    : (eventPayload.head_commit ? [eventPayload.head_commit] : []);

  const fallbackAuthor = (eventPayload.pusher && eventPayload.pusher.name) || "Neznámý";
  const updates = [];

  for (const commit of rawCommits) {
    if (!commit || typeof commit !== "object") continue;
    const firstLine = String(commit.message || "").split(/\r?\n/)[0].trim();
    const match = firstLine.match(UPDATE_PREFIX_RE);
    if (!match) continue;

    const text = match[1].trim();
    if (!text) continue;

    const author =
      (commit.author && (commit.author.username || commit.author.name)) ||
      fallbackAuthor;

    updates.push({
      id: String(commit.id || ""),
      text,
      author: String(author).trim() || fallbackAuthor
    });
  }

  return updates;
}

/**
 * Builds a Discord Bot REST API message payload with role mention and opt-out button.
 */
export function buildDiscordPayload({ text, author, roleId }) {
  const safeRoleId = String(roleId || "").trim();
  const safeText = String(text || "").trim().slice(0, 1700);
  const safeAuthor = String(author || "Neznámý").trim().slice(0, 80);

  return {
    content: `<@&${safeRoleId}> **UPDATE:** ${safeText}\nod: **${safeAuthor}**`,
    allowed_mentions: {
      parse: [],
      roles: safeRoleId ? [safeRoleId] : []
    },
    components: [
      {
        type: 1,
        components: [
          {
            type: 2,
            style: 2,
            custom_id: "updates_opt_out",
            label: "Nechci dostávat oznámení",
            emoji: { name: "🔕" }
          }
        ]
      }
    ]
  };
}

export async function runCli(env = process.env, fetchImpl = fetch) {
  const {
    DISCORD_BOT_TOKEN,
    DISCORD_UPDATE_CHANNEL_ID,
    DISCORD_UPDATE_ROLE_ID,
    GITHUB_EVENT_PATH
  } = env;

  if (!GITHUB_EVENT_PATH || !fs.existsSync(GITHUB_EVENT_PATH)) {
    throw new Error("Missing GITHUB_EVENT_PATH file.");
  }

  const eventPayload = JSON.parse(fs.readFileSync(GITHUB_EVENT_PATH, "utf8"));
  const updates = extractUpdateCommits(eventPayload);

  if (updates.length === 0) {
    console.log("Žádné commity v tomto pushi nezačínají na 'upd:'. Oznámení se neposílá.");
    return { sent: 0 };
  }

  if (!DISCORD_BOT_TOKEN || !DISCORD_UPDATE_CHANNEL_ID || !DISCORD_UPDATE_ROLE_ID) {
    throw new Error(
      "Missing DISCORD_BOT_TOKEN, DISCORD_UPDATE_CHANNEL_ID, or DISCORD_UPDATE_ROLE_ID in GitHub Secrets/Variables."
    );
  }

  const endpoint = `https://discord.com/api/v10/channels/${encodeURIComponent(DISCORD_UPDATE_CHANNEL_ID.trim())}/messages`;

  for (const upd of updates) {
    const payload = buildDiscordPayload({
      text: upd.text,
      author: upd.author,
      roleId: DISCORD_UPDATE_ROLE_ID
    });

    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bot ${DISCORD_BOT_TOKEN.trim()}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => "");
      throw new Error(`Discord API error (${response.status}): ${errBody}`);
    }

    console.log(`Odesláno na Discord: UPDATE: ${upd.text} (od: ${upd.author})`);
  }

  return { sent: updates.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runCli().catch(err => {
    console.error(err.message);
    process.exit(1);
  });
}
