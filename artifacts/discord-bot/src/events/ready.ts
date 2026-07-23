import { Client, ActivityType } from "discord.js";

export async function onReady(client: Client): Promise<void> {
  if (!client.user) return;

  client.user.setPresence({
    activities: [
      {
        name: "🛡️ Melindungi server dari ancaman",
        type: ActivityType.Watching,
      },
    ],
    status: "online",
  });

  console.log(`[GuardBot] Online sebagai ${client.user.tag}`);
  console.log(`[GuardBot] Melayani ${client.guilds.cache.size} server`);
}
