// In-memory spam tracking per guild+user
// Structure: Map<guildId, Map<userId, number[]>> — timestamps of messages

const spamTracker = new Map();

export function trackMessage(guildId, userId, windowSeconds, maxMessages) {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;

  if (!spamTracker.has(guildId)) spamTracker.set(guildId, new Map());
  const guildMap = spamTracker.get(guildId);

  if (!guildMap.has(userId)) guildMap.set(userId, []);
  const timestamps = guildMap.get(userId);

  const cutoff = now - windowMs;
  const fresh = timestamps.filter((t) => t > cutoff);
  fresh.push(now);
  guildMap.set(userId, fresh);

  return { isSpam: fresh.length >= maxMessages, count: fresh.length };
}

export function clearUserSpam(guildId, userId) {
  spamTracker.get(guildId)?.delete(userId);
}

// Cleanup old entries every 5 minutes
setInterval(() => {
  const cutoff = Date.now() - 60_000;
  for (const [, guildMap] of spamTracker) {
    for (const [userId, timestamps] of guildMap) {
      const fresh = timestamps.filter((t) => t > cutoff);
      if (fresh.length === 0) guildMap.delete(userId);
      else guildMap.set(userId, fresh);
    }
  }
}, 5 * 60 * 1000);
