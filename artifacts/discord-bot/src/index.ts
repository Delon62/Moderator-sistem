import {
  Client,
  GatewayIntentBits,
  Partials,
} from "discord.js";
import { onReady } from "./events/ready.js";
import { onInteractionCreate } from "./events/interactionCreate.js";
import { handleMessage } from "./handlers/messageHandler.js";

const token = process.env.DISCORD_BOT_TOKEN;
if (!token) {
  throw new Error("DISCORD_BOT_TOKEN tidak diset. Periksa konfigurasi environment.");
}

// ─── Bot Client ───────────────────────────────────────────────────────────────
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildModeration,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.GuildMember],
});

// ─── Events ───────────────────────────────────────────────────────────────────
client.once("clientReady", () => onReady(client));
client.on("interactionCreate", (interaction) =>
  onInteractionCreate(interaction).catch((err) =>
    console.error("[GuardBot] Interaction error:", err)
  )
);
client.on("messageCreate", (message) =>
  handleMessage(message).catch((err) =>
    console.error("[GuardBot] Message handler error:", err)
  )
);

// ─── Error Handling ───────────────────────────────────────────────────────────
client.on("error", (err) => console.error("[GuardBot] Client error:", err));
client.on("warn", (msg) => console.warn("[GuardBot] Warning:", msg));

process.on("unhandledRejection", (err) =>
  console.error("[GuardBot] Unhandled rejection:", err)
);

// ─── Login ────────────────────────────────────────────────────────────────────
console.log("[GuardBot] Menghubungkan ke Discord...");
client.login(token).catch((err) => {
  console.error("[GuardBot] Gagal login:", err.message);
  process.exit(1);
});
