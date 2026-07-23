import {
  SlashCommandBuilder,
  CommandInteraction,
  PermissionFlagsBits,
} from "discord.js";
import { setSpamSettings, getGuildSettings } from "../db/queries.js";
import { buildSuccessEmbed, buildErrorEmbed } from "../utils/embed.js";
import { eq } from "drizzle-orm";
import { db, guildSettingsTable } from "../db/index.js";

export const data = new SlashCommandBuilder()
  .setName("set-spam")
  .setDescription("Atur pengaturan anti-spam server")
  .addIntegerOption((opt) =>
    opt
      .setName("second")
      .setDescription("Jendela waktu dalam detik untuk pengecekan spam (contoh: 10)")
      .setRequired(true)
      .setMinValue(1)
      .setMaxValue(60)
  )
  .addIntegerOption((opt) =>
    opt
      .setName("chat")
      .setDescription("Maksimum pesan dalam jendela waktu sebelum dianggap spam (contoh: 10)")
      .setRequired(true)
      .setMinValue(2)
      .setMaxValue(50)
  )
  .addStringOption((opt) =>
    opt
      .setName("action")
      .setDescription("Aksi yang diambil saat spam terdeteksi")
      .setRequired(false)
      .addChoices(
        { name: "⏱️ Timeout (default)", value: "timeout" },
        { name: "🔇 Mute (timeout panjang)", value: "mute" },
        { name: "🔨 Ban Permanen", value: "ban" }
      )
  )
  .addIntegerOption((opt) =>
    opt
      .setName("duration")
      .setDescription("Durasi timeout/mute dalam detik (default: 300 = 5 menit)")
      .setRequired(false)
      .setMinValue(10)
      .setMaxValue(2419200) // 28 days
  );

export async function execute(interaction: CommandInteraction): Promise<void> {
  if (!interaction.guild) {
    await interaction.reply({
      embeds: [buildErrorEmbed("Command ini hanya bisa digunakan di server.")],
      ephemeral: true,
    });
    return;
  }

  const settings = await getGuildSettings(interaction.guild.id);
  const member = interaction.guild.members.cache.get(interaction.user.id);
  const hasPerms =
    member?.permissions.has(PermissionFlagsBits.Administrator) ||
    (settings.moderatorRoleId && member?.roles.cache.has(settings.moderatorRoleId));

  if (!hasPerms) {
    await interaction.reply({
      embeds: [buildErrorEmbed("Kamu tidak memiliki izin untuk menggunakan command ini.")],
      ephemeral: true,
    });
    return;
  }

  const windowSeconds = interaction.options.get("second")?.value as number;
  const maxMessages = interaction.options.get("chat")?.value as number;
  const action = (interaction.options.get("action")?.value as string) ?? settings.spamAction;
  const duration = (interaction.options.get("duration")?.value as number) ?? settings.spamTimeoutDuration;

  await setSpamSettings(interaction.guild.id, windowSeconds, maxMessages);

  // Update action and duration too
  await db
    .update(guildSettingsTable)
    .set({ spamAction: action, spamTimeoutDuration: duration, updatedAt: new Date() })
    .where(eq(guildSettingsTable.guildId, interaction.guild.id));

  const actionLabel =
    action === "ban"
      ? "🔨 Ban Permanen"
      : action === "mute"
      ? "🔇 Mute"
      : "⏱️ Timeout";

  await interaction.reply({
    embeds: [
      buildSuccessEmbed(
        "Pengaturan Spam Diperbarui",
        `**Konfigurasi Anti-Spam:**\n\n` +
          `⏱️ **Jendela Waktu:** ${windowSeconds} detik\n` +
          `💬 **Maks Pesan:** ${maxMessages} pesan\n` +
          `📋 **Aksi:** ${actionLabel}\n` +
          `⏳ **Durasi:** ${formatDuration(duration)}\n\n` +
          `Bot akan ${actionLabel} user yang mengirim lebih dari **${maxMessages} pesan** dalam **${windowSeconds} detik**.`
      ),
    ],
    ephemeral: false,
  });
}

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds} detik`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)} menit`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} jam`;
  return `${Math.floor(seconds / 86400)} hari`;
}
