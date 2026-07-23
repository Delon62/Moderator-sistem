import { Message } from "discord.js";
import { EmbedBuilder } from "discord.js";

export async function handleHelp(message: Message): Promise<void> {
  const embed = new EmbedBuilder()
    .setColor("#5865F2")
    .setTitle("🛡️ Fufufafa — Discord Security Guard Bot")
    .setDescription(
      "Halo! Saya **Fufufafa**, bot moderasi keamanan otomatis yang menjaga server Discord kamu dari ancaman phishing, konten berbahaya, dan spam.\n\u200b"
    )
    .setThumbnail(message.client.user?.displayAvatarURL() ?? null)
    .addFields(
      {
        name: "🎣 Anti-Phishing",
        value:
          "Mendeteksi dan menghapus link phishing secara otomatis.\nPelanggar langsung di-**timeout 10 menit**.",
        inline: false,
      },
      {
        name: "🔞 Anti-Konten Dewasa (+18)",
        value:
          "Mendeteksi dan menghapus link konten pornografi/dewasa.\nPelanggar langsung di-**timeout 10 menit**.",
        inline: false,
      },
      {
        name: "⚠️ Anti-Spam",
        value:
          "Memantau frekuensi pesan per user. Jika melebihi batas, aksi otomatis diambil.\nDefault: **10 pesan / 10 detik** → Timeout.",
        inline: false,
      },
      {
        name: "📋 Log Moderasi",
        value:
          "Seluruh riwayat ban, mute, timeout, kick, dan deteksi link berbahaya dikirim sebagai **embed modern** ke channel database yang sudah diset.",
        inline: false,
      },
      {
        name: "\u200b",
        value: "**⚙️ Slash Commands**",
        inline: false,
      },
      {
        name: "`/set-database #channel`",
        value: "Set channel khusus untuk log moderasi.\n*(Admin / Moderator)*",
        inline: true,
      },
      {
        name: "`/set-spam [second] [chat]`",
        value: "Atur batas spam & aksi yang diambil.\n*(Admin / Moderator)*",
        inline: true,
      },
      {
        name: "`/moderator @role`",
        value: "Set role yang bisa kelola bot.\n*(Admin only)*",
        inline: true,
      },
      {
        name: "\u200b",
        value: "**📌 Prefix Commands**",
        inline: false,
      },
      {
        name: "`!help`",
        value: "Tampilkan halaman bantuan ini.",
        inline: true,
      },
      {
        name: "\u200b",
        value:
          "⚠️ **Catatan:** Role moderator yang sudah diset **tidak kebal** dari tindakan otomatis bot ini.",
        inline: false,
      }
    )
    .setFooter({
      text: `Fufufafa Security Bot • ${message.guild?.name ?? "Discord"}`,
      iconURL: message.client.user?.displayAvatarURL(),
    })
    .setTimestamp();

  await message.reply({ embeds: [embed] });
}
