import { pgTable, text, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const guildSettingsTable = pgTable("guild_settings", {
  guildId: text("guild_id").primaryKey(),
  databaseChannelId: text("database_channel_id"),
  moderatorRoleId: text("moderator_role_id"),
  spamMaxMessages: integer("spam_max_messages").notNull().default(10),
  spamWindowSeconds: integer("spam_window_seconds").notNull().default(10),
  spamAction: text("spam_action").notNull().default("mute"), // mute | ban | timeout
  spamTimeoutDuration: integer("spam_timeout_duration").notNull().default(300), // seconds
  antiPhishing: boolean("anti_phishing").notNull().default(true),
  antiPorn: boolean("anti_porn").notNull().default(true),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertGuildSettingsSchema = createInsertSchema(guildSettingsTable).omit({
  updatedAt: true,
});
export type InsertGuildSettings = z.infer<typeof insertGuildSettingsSchema>;
export type GuildSettings = typeof guildSettingsTable.$inferSelect;
