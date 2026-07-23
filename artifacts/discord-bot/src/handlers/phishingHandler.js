import { PermissionFlagsBits, TextChannel } from "discord.js";
import { extractUrls, isPhishingUrl, isPornUrl } from "../utils/phishingDomains.js";
import { getGuildSettings } from "../db/queries.js";
import { sendModLog } from "./logHandler.js";

const BOT_ID = process.env.DISCORD_CLIENT_ID;

export async function handlePhishing(message) {
  if (!message.guild || !message.member) return false;

  const settings = await getGuildSettings(message.guild.id);
  const urls = extractUrls(message.content);
  if (urls.length === 0) return false;

  let detectedPhishing = false;
  let detectedPorn = false;
  const flaggedUrls = [];

  for (const url of urls) {
    if (settings.antiPhishing && isPhishingUrl(url)) {
      detectedPhishing = true;
      flaggedUrls.push(url);
    } else if (settings.antiPorn && isPornUrl(url)) {
      detectedPorn = true;
      flaggedUrls.push(url);
    }
  }

  if (!detectedPhishing && !detectedPorn) return false;

  // Delete the message
  try { await message.delete(); } catch { /* already deleted or no permission */ }

  const action = detectedPhishing ? "PHISHING" : "PORN";
  const reason = detectedPhishing
    ? "Mengirim link phishing yang terdeteksi"
    : "Mengirim link konten dewasa (+18)";

  // Timeout the user for 10 minutes
  try {
    const me = message.guild.members.me;
    if (me?.permissions.has(PermissionFlagsBits.ModerateMembers) && message.member.moderatable) {
      await message.member.timeout(10 * 60 * 1000, reason);
    }
  } catch { /* insufficient permissions */ }

  // Warn in channel (auto-delete after 8s)
  try {
    const warnMsg = await message.channel.send({
      content: `🚨 <@${message.author.id}> **${
        detectedPhishing ? "Link phishing" : "Konten +18"
      } terdeteksi dan dihapus!** Kamu telah di-timeout 10 menit.`,
    });
    setTimeout(() => warnMsg.delete().catch(() => {}), 8000);
  } catch { /* no permission to send */ }

  // Log to database channel
  const botUser = { id: BOT_ID, username: "GuardBot [AUTO]" };
  await sendModLog(message.client, message.guild, {
    action,
    target: message.author,
    moderator: botUser,
    reason,
    evidence: flaggedUrls.slice(0, 3).join("\n"),
    duration: "10 menit",
  });

  return true;
}
