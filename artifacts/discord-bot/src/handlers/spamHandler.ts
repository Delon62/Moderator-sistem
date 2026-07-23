// In-memory spam tracking per guild+user
// Structure: Map<guildId, Map<userId, number[]>> — timestamps of messages

const spamTracker = new Map<string, Map<string, number[]>>();

export function trackMessage(
  guildId: string,
  userId: string,
  windowSeconds: number,
  maxMessages: number
): { isSpam: boolean; count: number } {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;

  if (!spamTracker.has(guildId)) {
    spamTracker.set(guildId, new Map());
  }
  const guildMap = spamTracker.get(guildId)!;

  if (!guildMap.has(userId)) {
    guildMap.set(userId, []);
  }
  const timestamps = guildMap.get(userId)!;

  // Remove timestamps outside the window
  const cutoff = now - windowMs;
  const fresh = timestamps.filter((t) => t > cutoff);
  fresh.push(now);
  guildMap.set(userId, fresh);

  const isSpam = fresh.length >= maxMessages;
  return { isSpam, count: fresh.length };
}

export function clearUserSpam(guildId: string, userId: string): void {
  spamTracker.get(guildId)?.delete(userId);
}

// Cleanup old entries every 5 minutes
setInterval(() => {
  const cutoff = Date.now() - 60_000;
  for (const [, guildMap] of spamTracker) {
    for (const [userId, timestamps] of guildMap) {
      const fresh = timestamps.filter((t) => t > cutoff);
      if (fresh.length === 0) {
        guildMap.delete(userId);
      } else {
        guildMap.set(userId, fresh);
      }
    }
  }
}, 5 * 60 * 1000);
