# GuardBot — Discord Security Moderator Bot

Bot Discord moderasi otomatis yang melindungi server dari phishing, konten +18, dan spam.

## Run & Operate

- `pnpm --filter @workspace/discord-bot run dev` — jalankan bot (via workflow "Discord Bot - GuardBot")
- `pnpm --filter @workspace/discord-bot run register` — daftarkan ulang slash commands global
- `pnpm --filter @workspace/db run push` — push perubahan skema DB
- Required env: `DATABASE_URL`, `DISCORD_BOT_TOKEN`, `DISCORD_CLIENT_ID`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Discord: discord.js v14
- DB: PostgreSQL + Drizzle ORM (lib/db)
- Runtime: tsx (watch mode)

## Fitur Bot

- 🎣 **Anti-Phishing** — deteksi & hapus link phishing otomatis, timeout 10 menit
- 🔞 **Anti-Porn** — deteksi & hapus link konten dewasa, timeout 10 menit
- ⚠️ **Anti-Spam** — deteksi spam berdasarkan frekuensi pesan, aksi configurable (timeout/mute/ban)
- 📋 **Mod Log** — semua aksi dikirim sebagai embed modern ke channel database
- ✅ Role moderator yang sudah diset tetap terkena tindakan bot (tidak kebal)

## Slash Commands

- `/set-database #channel` — set channel log moderasi (Admin atau Moderator role)
- `/set-spam [second] [chat] [action] [duration]` — atur anti-spam (Admin atau Moderator role)
- `/moderator @role` — set role yang bisa kelola bot (Admin only)

## Where things live

- `artifacts/discord-bot/src/index.ts` — entry point bot
- `artifacts/discord-bot/src/commands/` — slash command handlers
- `artifacts/discord-bot/src/handlers/` — message, phishing, spam, log handlers
- `artifacts/discord-bot/src/utils/phishingDomains.ts` — daftar domain phishing & porn
- `artifacts/discord-bot/src/utils/embed.ts` — builder embed Discord
- `artifacts/discord-bot/src/db/` — DB queries lokal bot
- `lib/db/src/schema/guildSettings.ts` — tabel pengaturan per-server
- `lib/db/src/schema/modLogs.ts` — tabel riwayat moderasi

## Architecture decisions

- Bot menggunakan PostgreSQL untuk menyimpan pengaturan per-guild dan riwayat mod log, bukan in-memory, agar persisten setelah restart.
- Spam tracker menggunakan in-memory sliding window (tidak perlu DB untuk performa real-time).
- Role moderator yang diset TIDAK memberi kekebalan dari aksi otomatis bot — by design.
- Slash commands didaftarkan secara global (bukan per-guild) agar bot bisa diundang ke server manapun.

## User preferences

- Bahasa Indonesia untuk komentar dan pesan bot
- Bot bersifat publik — bisa diundang ke server manapun

## Cara Mengundang Bot ke Server

1. Buka https://discord.com/developers/applications
2. Pilih aplikasi, masuk ke **OAuth2 → URL Generator**
3. Centang scopes: `bot`, `applications.commands`
4. Centang permissions: `Ban Members`, `Kick Members`, `Moderate Members`, `Manage Messages`, `View Channels`, `Send Messages`, `Read Message History`
5. Salin URL dan buka di browser untuk mengundang bot

## Gotchas

- Global slash commands membutuhkan waktu ~1 jam untuk muncul di semua server setelah `/register`
- Bot membutuhkan permission `MESSAGE_CONTENT` intent — aktifkan di Discord Developer Portal → Bot → Privileged Gateway Intents
- Bot harus memiliki role lebih tinggi dari target user agar bisa timeout/ban/kick
