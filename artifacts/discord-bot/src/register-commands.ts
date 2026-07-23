import { REST, Routes } from "discord.js";
import * as setDatabaseCmd from "./commands/set-database.js";
import * as setSpamCmd from "./commands/set-spam.js";
import * as moderatorCmd from "./commands/moderator.js";

const token = process.env.DISCORD_BOT_TOKEN;
const clientId = process.env.DISCORD_CLIENT_ID;

if (!token || !clientId) {
  throw new Error("DISCORD_BOT_TOKEN dan DISCORD_CLIENT_ID harus diset.");
}

const commands = [
  setDatabaseCmd.data.toJSON(),
  setSpamCmd.data.toJSON(),
  moderatorCmd.data.toJSON(),
];

const rest = new REST({ version: "10" }).setToken(token);

async function registerCommands(): Promise<void> {
  console.log("[GuardBot] Mendaftarkan slash commands secara global...");
  try {
    await rest.put(Routes.applicationCommands(clientId), { body: commands });
    console.log("[GuardBot] Slash commands berhasil didaftarkan:");
    for (const cmd of commands) {
      console.log(`  /${(cmd as any).name}`);
    }
    console.log("\n[GuardBot] Catatan: Global commands membutuhkan waktu ~1 jam untuk muncul di semua server.");
  } catch (err) {
    console.error("[GuardBot] Gagal mendaftarkan commands:", err);
    process.exit(1);
  }
}

registerCommands();
