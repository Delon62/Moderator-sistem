import { eq } from "drizzle-orm";
import { db, guildSettingsTable, modLogsTable } from "./index.js";

export type GuildSettings = typeof guildSettingsTable.$inferSelect;
export type InsertModLog = typeof modLogsTable.$inferInsert;

// ─── Guild Settings ───────────────────────────────────────────────────────────

export async function getGuildSettings(guildId: string): Promise<GuildSettings> {
  const existing = await db
    .select()
    .from(guildSettingsTable)
    .where(eq(guildSettingsTable.guildId, guildId))
    .limit(1);

  if (existing.length > 0) return existing[0]!;

  // Auto-create default settings for new guilds
  const [created] = await db
    .insert(guildSettingsTable)
    .values({ guildId })
    .returning();
  return created!;
}

export async function setDatabaseChannel(
  guildId: string,
  channelId: string
): Promise<void> {
  await db
    .insert(guildSettingsTable)
    .values({ guildId, databaseChannelId: channelId })
    .onConflictDoUpdate({
      target: guildSettingsTable.guildId,
      set: { databaseChannelId: channelId, updatedAt: new Date() },
    });
}

export async function setModeratorRole(
  guildId: string,
  roleId: string
): Promise<void> {
  await db
    .insert(guildSettingsTable)
    .values({ guildId, moderatorRoleId: roleId })
    .onConflictDoUpdate({
      target: guildSettingsTable.guildId,
      set: { moderatorRoleId: roleId, updatedAt: new Date() },
    });
}

export async function setSpamSettings(
  guildId: string,
  spamWindowSeconds: number,
  spamMaxMessages: number
): Promise<void> {
  await db
    .insert(guildSettingsTable)
    .values({ guildId, spamWindowSeconds, spamMaxMessages })
    .onConflictDoUpdate({
      target: guildSettingsTable.guildId,
      set: { spamWindowSeconds, spamMaxMessages, updatedAt: new Date() },
    });
}

// ─── Mod Logs ─────────────────────────────────────────────────────────────────

export async function insertModLog(data: InsertModLog): Promise<number> {
  const [row] = await db.insert(modLogsTable).values(data).returning();
  return row!.id;
}

export async function getRecentLogs(guildId: string, limit = 10) {
  return db
    .select()
    .from(modLogsTable)
    .where(eq(modLogsTable.guildId, guildId))
    .orderBy(modLogsTable.createdAt)
    .limit(limit);
}
