import {
  EmbedBuilder,
  ColorResolvable,
  User,
  Guild,
} from "discord.js";

export type ActionType =
  | "BAN"
  | "MUTE"
  | "TIMEOUT"
  | "KICK"
  | "UNBAN"
  | "PHISHING"
  | "PORN"
  | "SPAM";

const ACTION_CONFIG: Record<
  ActionType,
  { color: ColorResolvable; emoji: string; label: string }
> = {
  BAN: { color: "#FF0000", emoji: "🔨", label: "Ban" },
  MUTE: { color: "#FFA500", emoji: "🔇", label: "Mute" },
  TIMEOUT: { color: "#FF6B00", emoji: "⏱️", label: "Timeout" },
  KICK: { color: "#FFCC00", emoji: "👢", label: "Kick" },
  UNBAN: { color: "#00FF88", emoji: "✅", label: "Unban" },
  PHISHING: { color: "#9B59B6", emoji: "🎣", label: "Phishing Link" },
  PORN: { color: "#E91E63", emoji: "🔞", label: "Link +18 / Porn" },
  SPAM: { color: "#E67E22", emoji: "⚠️", label: "Spam Terdeteksi" },
};

export function buildModLogEmbed({
  action,
  target,
  moderator,
  reason,
  evidence,
  duration,
  guild,
  caseNumber,
}: {
  action: ActionType;
  target: User | { id: string; username: string; displayAvatarURL?: () => string };
  moderator: User | { id: string; username: string };
  reason: string;
  evidence?: string;
  duration?: string;
  guild: Guild;
  caseNumber?: number;
}): EmbedBuilder {
  const cfg = ACTION_CONFIG[action];
  const now = new Date();

  const embed = new EmbedBuilder()
    .setColor(cfg.color)
    .setTitle(`${cfg.emoji} ${cfg.label} — ${guild.name}`)
    .setThumbnail(
      typeof target.displayAvatarURL === "function"
        ? target.displayAvatarURL()
        : `https://cdn.discordapp.com/embed/avatars/0.png`
    )
    .addFields(
      {
        name: "👤 Target",
        value: `<@${target.id}>\n\`${target.username}\` (${target.id})`,
        inline: true,
      },
      {
        name: "🛡️ Moderator",
        value: `<@${moderator.id}>\n\`${moderator.username}\``,
        inline: true,
      },
      {
        name: "📋 Aksi",
        value: `\`${cfg.label}\``,
        inline: true,
      },
      {
        name: "📝 Alasan",
        value: reason.length > 1024 ? reason.slice(0, 1021) + "..." : reason,
        inline: false,
      }
    )
    .setTimestamp(now)
    .setFooter({
      text: caseNumber
        ? `Case #${caseNumber} • ${guild.name}`
        : guild.name,
      iconURL: guild.iconURL() ?? undefined,
    });

  if (duration) {
    embed.addFields({
      name: "⏳ Durasi",
      value: `\`${duration}\``,
      inline: true,
    });
  }

  if (evidence) {
    const truncated =
      evidence.length > 1024 ? evidence.slice(0, 1021) + "..." : evidence;
    embed.addFields({
      name: "🔗 Bukti / Link",
      value: truncated,
      inline: false,
    });
  }

  return embed;
}

export function buildSpamEmbed({
  target,
  guild,
  messageCount,
  windowSeconds,
  action,
}: {
  target: User;
  guild: Guild;
  messageCount: number;
  windowSeconds: number;
  action: string;
}): EmbedBuilder {
  const cfg = ACTION_CONFIG["SPAM"];
  return new EmbedBuilder()
    .setColor(cfg.color)
    .setTitle(`${cfg.emoji} Spam Terdeteksi — ${guild.name}`)
    .setThumbnail(target.displayAvatarURL())
    .addFields(
      {
        name: "👤 User",
        value: `<@${target.id}>\n\`${target.tag}\` (${target.id})`,
        inline: true,
      },
      {
        name: "📊 Statistik Spam",
        value: `**${messageCount}** pesan dalam **${windowSeconds}** detik`,
        inline: true,
      },
      {
        name: "📋 Aksi Diambil",
        value: `\`${action.toUpperCase()}\``,
        inline: true,
      }
    )
    .setTimestamp()
    .setFooter({
      text: guild.name,
      iconURL: guild.iconURL() ?? undefined,
    });
}

export function buildInfoEmbed(title: string, description: string): EmbedBuilder {
  return new EmbedBuilder()
    .setColor("#5865F2")
    .setTitle(title)
    .setDescription(description)
    .setTimestamp();
}

export function buildErrorEmbed(description: string): EmbedBuilder {
  return new EmbedBuilder()
    .setColor("#FF0000")
    .setTitle("❌ Error")
    .setDescription(description)
    .setTimestamp();
}

export function buildSuccessEmbed(title: string, description: string): EmbedBuilder {
  return new EmbedBuilder()
    .setColor("#00FF88")
    .setTitle(`✅ ${title}`)
    .setDescription(description)
    .setTimestamp();
}
