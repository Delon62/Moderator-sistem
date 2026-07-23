import { PermissionFlagsBits, TextChannel } from "discord.js";
import { getGuildSettings } from "../db/queries.js";
import { trackMessage, clearUserSpam } from "./spamHandler.js";
import { handlePhishing } from "./phishingHandler.js";
import { sendModLog, sendSpamLog } from "./logHandler.js";
import { handleHelp } from "../commands/help.js";

const BOT_ID = process.env.DISCORD_CLIENT_ID;

export async function handleMessage(message) {
  // Ignore bots, DMs, and system messages
  if (message.author.bot || !message.guild || !message.member) return;

  // ─── 0. Prefix Commands ───────────────────────────────────────────────────
  if (message.content.trim().toLowerCase() === "!help") {
    await handleHelp(message);
    return;
  }

  // ─── 1. Phishing / Porn Detection ────────────────────────────────────────
  const wasPhishing = await handlePhishing(message);
  if (wasPhishing) return;

  // ─── 2. Spam Detection ───────────────────────────────────────────────────
  const settings = await getGuildSettings(message.guild.id);
  const { isSpam, count } = trackMessage(
    message.guild.id,
    message.author.id,
    settings.spamWindowSeconds,
    settings.spamMaxMessages
  );

  if (!isSpam) return;

  clearUserSpam(message.guild.id, message.author.id);

  const action = settings.spamAction;
  const botUser = { id: BOT_ID, username: "GuardBot [AUTO]" };
  const reason = `Spam terdeteksi: ${count} pesan dalam ${settings.spamWindowSeconds} detik`;

  // Bulk delete user's recent messages
  try {
    const msgs = await message.channel.messages.fetch({ limit: 10 });
    const userMsgs = msgs.filter((m) => m.author.id === message.author.id);
    if (message.channel instanceof TextChannel && userMsgs.size > 1) {
      await message.channel.bulkDelete(userMsgs);
    } else {
      await message.delete().catch(() => {});
    }
  } catch {
    await message.delete().catch(() => {});
  }

  const me = message.guild.members.me;
  let durationLabel;

  try {
    if (action === "ban") {
      if (me?.permissions.has(PermissionFlagsBits.BanMembers) && message.member.bannable) {
        await message.member.ban({ reason });
        durationLabel = "Permanen";
      }
    } else {
      // timeout / mute
      if (me?.permissions.has(PermissionFlagsBits.ModerateMembers) && message.member.moderatable) {
        const duration = settings.spamTimeoutDuration * 1000;
        await message.member.timeout(Math.min(duration, 28 * 24 * 60 * 60 * 1000), reason);
        durationLabel = formatDuration(settings.spamTimeoutDuration);
      }
    }
  } catch { /* insufficient permissions */ }

  // Warn in channel
  try {
    const warnMsg = await message.channel.send({
      content: `⚠️ <@${message.author.id}> **Spam terdeteksi!** Aksi: \`${action.toUpperCase()}\``,
    });
    setTimeout(() => warnMsg.delete().catch(() => {}), 8000);
  } catch { /* skip */ }

  const actionType = action === "ban" ? "BAN" : "TIMEOUT";
  await sendModLog(message.client, message.guild, {
    action: actionType,
    target: message.author,
    moderator: botUser,
    reason,
    duration: durationLabel,
  });

  await sendSpamLog(message.client, message.guild, message.author, count, settings.spamWindowSeconds, action);
}

function formatDuration(seconds) {
  if (seconds < 60) return `${seconds} detik`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} menit`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} jam`;
  return `${Math.floor(seconds / 86400)} hari`;
}
