import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const modLogsTable = pgTable("mod_logs", {
  id: serial("id").primaryKey(),
  guildId: text("guild_id").notNull(),
  targetUserId: text("target_user_id").notNull(),
  targetUsername: text("target_username").notNull(),
  moderatorId: text("moderator_id").notNull(),
  moderatorUsername: text("moderator_username").notNull(),
  action: text("action").notNull(), // ban | mute | timeout | kick | phishing | porn
  reason: text("reason").notNull(),
  evidence: text("evidence"), // URL or message content
  duration: text("duration"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertModLogSchema = createInsertSchema(modLogsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertModLog = z.infer<typeof insertModLogSchema>;
export type ModLog = typeof modLogsTable.$inferSelect;
