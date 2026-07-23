import {
  TextChannel,
  Guild,
  User,
  Client,
  EmbedBuilder,
} from "discord.js";
import { getGuildSettings, insertModLog } from "../db/queries.js";
import { buildModLogEmbed, buildSpamEmbed, ActionType } from "../utils/embed.js";

export async function sendModLog(
  client: Client,
  guild: Guild,
  params: {
    action: ActionType;
    target: User | { id: string; username: string; displayAvatarURL?: () => string };
    moderator: User | { id: string; username: string };
    reason: string;
    evidence?: string;
    duration?: string;
  }
): Promise<void> {
  const settings = await getGuildSettings(guild.id);

  // Save to DB
  const caseId = await insertModLog({
    guildId: guild.id,
    targetUserId: params.target.id,
    targetUsername: params.target.username,
    moderatorId: params.moderator.id,
    moderatorUsername: params.moderator.username,
    action: params.action.toLowerCase(),
    reason: params.reason,
    evidence: params.evidence ?? null,
    duration: params.duration ?? null,
  });

  // Send embed to database channel
  if (!settings.databaseChannelId) return;

  try {
    const channel = await client.channels.fetch(settings.databaseChannelId);
    if (!channel || !(channel instanceof TextChannel)) return;

    const embed = buildModLogEmbed({
      action: params.action,
      target: params.target,
      moderator: params.moderator,
      reason: params.reason,
      evidence: params.evidence,
      duration: params.duration,
      guild,
      caseNumber: caseId,
    });

    await channel.send({ embeds: [embed] });
  } catch {
    // Channel not accessible; skip silently
  }
}

export async function sendSpamLog(
  client: Client,
  guild: Guild,
  target: User,
  messageCount: number,
  windowSeconds: number,
  action: string
): Promise<void> {
  const settings = await getGuildSettings(guild.id);
  if (!settings.databaseChannelId) return;

  try {
    const channel = await client.channels.fetch(settings.databaseChannelId);
    if (!channel || !(channel instanceof TextChannel)) return;

    const embed = buildSpamEmbed({ target, guild, messageCount, windowSeconds, action });
    await channel.send({ embeds: [embed] });
  } catch {
    // skip
  }
}
