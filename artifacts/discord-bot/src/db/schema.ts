import {
  pgTable,
  text,
  integer,
  timestamp,
  boolean,
  serial,
} from "drizzle-orm/pg-core";

export const guildSettingsTable = pgTable("guild_settings", {
  guildId: text("guild_id").primaryKey(),
  databaseChannelId: text("database_channel_id"),
  moderatorRoleId: text("moderator_role_id"),
  spamMaxMessages: integer("spam_max_messages").notNull().default(10),
  spamWindowSeconds: integer("spam_window_seconds").notNull().default(10),
  spamAction: text("spam_action").notNull().default("timeout"),
  spamTimeoutDuration: integer("spam_timeout_duration").notNull().default(300),
  antiPhishing: boolean("anti_phishing").notNull().default(true),
  antiPorn: boolean("anti_porn").notNull().default(true),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const modLogsTable = pgTable("mod_logs", {
  id: serial("id").primaryKey(),
  guildId: text("guild_id").notNull(),
  targetUserId: text("target_user_id").notNull(),
  targetUsername: text("target_username").notNull(),
  moderatorId: text("moderator_id").notNull(),
  moderatorUsername: text("moderator_username").notNull(),
  action: text("action").notNull(),
  reason: text("reason").notNull(),
  evidence: text("evidence"),
  duration: text("duration"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
