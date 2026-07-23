import {
  SlashCommandBuilder,
  CommandInteraction,
  PermissionFlagsBits,
  Role,
} from "discord.js";
import { setModeratorRole, getGuildSettings } from "../db/queries.js";
import { buildSuccessEmbed, buildErrorEmbed } from "../utils/embed.js";

export const data = new SlashCommandBuilder()
  .setName("moderator")
  .setDescription("Set role moderator yang bisa mengelola bot ini")
  .addRoleOption((opt) =>
    opt
      .setName("role")
      .setDescription("Role yang diberikan akses moderasi bot")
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

  // Only server administrators can set the moderator role
  const member = interaction.guild.members.cache.get(interaction.user.id);
  if (!member?.permissions.has(PermissionFlagsBits.Administrator)) {
    await interaction.reply({
      embeds: [buildErrorEmbed("Hanya **Administrator** server yang bisa mengatur role moderator.")],
      ephemeral: true,
    });
    return;
  }

  const role = interaction.options.get("role")?.role as Role;
  if (!role) {
    await interaction.reply({
      embeds: [buildErrorEmbed("Role tidak ditemukan.")],
      ephemeral: true,
    });
    return;
  }

  await setModeratorRole(interaction.guild.id, role.id);

  await interaction.reply({
    embeds: [
      buildSuccessEmbed(
        "Role Moderator Diset",
        `Role <@&${role.id}> sekarang dapat mengelola semua pengaturan bot.\n\n` +
          `**Catatan penting:** Meskipun memiliki role moderator, user tetap akan terkena **ban/mute/timeout/kick** otomatis jika melanggar aturan.\n\n` +
          `Role ini memberi akses ke:\n` +
          `• \`/set-database\` — Atur channel log\n` +
          `• \`/set-spam\` — Atur pengaturan anti-spam`
      ),
    ],
    ephemeral: false,
  });
}
