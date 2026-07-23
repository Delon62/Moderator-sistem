// Known phishing patterns and domains
// Combined from multiple threat intelligence sources

export const PHISHING_DOMAINS: ReadonlySet<string> = new Set([
  // Discord phishing
  "discordapp.gift",
  "discord.gift.com",
  "discord-nitro.ru",
  "discordnitro.gift",
  "freenitroo.com",
  "discord-free.com",
  "nitrogift.com",
  "steamcommunity.ru",
  "steamsecure.com",
  "steam-trade.com",
  "steamgifts.ru",
  "steamgift.ru",
  "free-steam.com",
  "epicgames.gift",
  "epicgames-free.com",
  "roblox-free.com",
  "robloxfree.net",
  "claimnitro.com",
  "getnitro.net",
  "discord.club",
  "discords.com",
  "discordapp.io",
  "discord-giveaway.com",
  "discordairdrop.com",
]);

export const PHISHING_PATTERNS: RegExp[] = [
  // Typosquatting Discord
  /disc[o0]rd[.-]?n[i1]tr[o0]/i,
  /free[.-]?n[i1]tr[o0]/i,
  /d[i1]sc[o0]rd[.-]?(g[i1]ft|g[i1]ve)/i,
  /d[i1]sc[o0]rdapp\.(ru|xyz|tk|ml|ga|cf)/i,
  // Steam phishing
  /st[e3]am[.-]?(g[i1]ft|tr[a4]d[e3]|s[e3]cur[e3])/i,
  /steamc[o0]mmun[i1]ty\.(ru|xyz|tk)/i,
  // General phishing patterns
  /[a-z0-9-]+\.(xyz|tk|ml|ga|cf|pw|top|click|download|win|loan|racing|trade|party|cricket|review|accountant|work|date|faith|bid|science|link|gq)\//i,
  // IP-based links (often phishing)
  /https?:\/\/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/,
  // Free gift / giveaway bait
  /(free|gift|giveaway|airdrop)[.-]?(discord|nitro|steam|robux|vbuck)/i,
  // URL shorteners used in phishing (when combined with suspicious content)
];

export const PORN_DOMAINS: ReadonlySet<string> = new Set([
  "pornhub.com",
  "xvideos.com",
  "xnxx.com",
  "xhamster.com",
  "redtube.com",
  "youporn.com",
  "tube8.com",
  "spankbang.com",
  "eporner.com",
  "tnaflix.com",
  "fapster.xxx",
  "beeg.com",
  "hclips.com",
  "drtuber.com",
  "nuvid.com",
  "ok.xxx",
  "4tube.com",
  "slutload.com",
  "porntrex.com",
  "fux.com",
  "hdporn.net",
  "ixxx.com",
  "xcafe.com",
  "sexvid.xxx",
  "fuq.com",
  "porntube.com",
  "megatube.xxx",
  "hdtube.porn",
  "onlyfans.com",
  "fansly.com",
  "manyvids.com",
]);

export const PORN_PATTERNS: RegExp[] = [
  /\.(xxx|porn|adult|sex)\//i,
  /(porn|xxx|hentai|nude|naked|nsfw|lewd|erotic|adult.?content)/i,
];

export const URL_REGEX = /https?:\/\/[^\s<>"{}|\\^`\[\]]+/gi;

export function extractUrls(content: string): string[] {
  return content.match(URL_REGEX) ?? [];
}

export function extractDomain(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function isPhishingUrl(url: string): boolean {
  const domain = extractDomain(url);
  if (!domain) return false;

  if (PHISHING_DOMAINS.has(domain)) return true;

  for (const pattern of PHISHING_PATTERNS) {
    if (pattern.test(url)) return true;
  }

  return false;
}

export function isPornUrl(url: string): boolean {
  const domain = extractDomain(url);
  if (!domain) return false;

  if (PORN_DOMAINS.has(domain)) return true;
  // Check if domain ends with a porn domain (subdomains)
  for (const pornDomain of PORN_DOMAINS) {
    if (domain === pornDomain || domain.endsWith(`.${pornDomain}`)) return true;
  }

  for (const pattern of PORN_PATTERNS) {
    if (pattern.test(url)) return true;
  }

  return false;
}
