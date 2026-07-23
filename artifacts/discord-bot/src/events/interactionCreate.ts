import { Interaction, CommandInteraction } from "discord.js";
import * as setDatabaseCmd from "../commands/set-database.js";
import * as setSpamCmd from "../commands/set-spam.js";
import * as moderatorCmd from "../commands/moderator.js";
import { buildErrorEmbed } from "../utils/embed.js";

type CommandModule = {
  data: { name: string };
  execute: (interaction: CommandInteraction) => Promise<void>;
};

const commands = new Map<string, CommandModule>([
  [setDatabaseCmd.data.name, setDatabaseCmd],
  [setSpamCmd.data.name, setSpamCmd],
  [moderatorCmd.data.name, moderatorCmd],
]);

export async function onInteractionCreate(interaction: Interaction): Promise<void> {
  if (!interaction.isChatInputCommand()) return;

  const command = commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (err) {
    console.error(`[GuardBot] Error menjalankan /${interaction.commandName}:`, err);
    const errEmbed = buildErrorEmbed("Terjadi error saat menjalankan command. Coba lagi nanti.");
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({ embeds: [errEmbed], ephemeral: true });
    } else {
      await interaction.reply({ embeds: [errEmbed], ephemeral: true });
    }
  }
}
