import { TextChannel } from "discord.js";
import { getGuildSettings, insertModLog } from "../db/queries.js";
import { buildModLogEmbed, buildSpamEmbed } from "../utils/embed.js";

export async function sendModLog(client, guild, params) {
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

export async function sendSpamLog(client, guild, target, messageCount, windowSeconds, action) {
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
