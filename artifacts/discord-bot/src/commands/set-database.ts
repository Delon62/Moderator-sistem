import {
  SlashCommandBuilder,
  CommandInteraction,
  ChannelType,
  PermissionFlagsBits,
  TextChannel,
} from "discord.js";
import { setDatabaseChannel, getGuildSettings } from "../db/queries.js";
import { buildSuccessEmbed, buildErrorEmbed } from "../utils/embed.js";

export const data = new SlashCommandBuilder()
  .setName("set-database")
  .setDescription("Set channel khusus untuk log moderasi bot")
  .addChannelOption((opt) =>
    opt
      .setName("channel")
      .setDescription("Channel yang akan dijadikan database log moderasi")
      .addChannelTypes(ChannelType.GuildText)
      .setRequired(true)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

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

  const channel = interaction.options.get("channel")?.channel as TextChannel;
  if (!channel) {
    await interaction.reply({
      embeds: [buildErrorEmbed("Channel tidak ditemukan.")],
      ephemeral: true,
    });
    return;
  }

  await setDatabaseChannel(interaction.guild.id, channel.id);

  await interaction.reply({
    embeds: [
      buildSuccessEmbed(
        "Database Channel Diset",
        `Channel database moderasi telah diatur ke <#${channel.id}>\n\nSemua log **ban, mute, timeout, kick, dan deteksi phishing** akan dikirim ke channel tersebut.`
      ),
    ],
    ephemeral: true,
  });
}
