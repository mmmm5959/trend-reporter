import { z } from 'zod';

const EnvSchema = z.object({
  DATABASE_URL: z.string().min(1),
  ADMIN_PASSWORD: z.string().min(1),

  DISCORD_BOT_TOKEN: z.string().min(1),
  DISCORD_APPLICATION_ID: z.string().min(1),
  DISCORD_GUILD_ID: z.string().min(1),
  DISCORD_CHANNEL_ID: z.string().min(1),

  REPORT_TIME_JST: z.string().default('08:00'),
  LANG_RATIO: z.string().default('ja:0.7,en:0.3'),
});

export const env = EnvSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL,
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,

  DISCORD_BOT_TOKEN: process.env.DISCORD_BOT_TOKEN,
  DISCORD_APPLICATION_ID: process.env.DISCORD_APPLICATION_ID,
  DISCORD_GUILD_ID: process.env.DISCORD_GUILD_ID,
  DISCORD_CHANNEL_ID: process.env.DISCORD_CHANNEL_ID,

  REPORT_TIME_JST: process.env.REPORT_TIME_JST,
  LANG_RATIO: process.env.LANG_RATIO,
});

export function parseLangRatio(ratio: string): { ja: number; en: number } {
  const parts = ratio.split(',').map((s) => s.trim());
  const m = Object.fromEntries(
    parts.map((p) => {
      const [k, v] = p.split(':').map((s) => s.trim());
      return [k, Number(v)];
    })
  ) as any;
  const ja = Number(m.ja ?? 0.7);
  const en = Number(m.en ?? 0.3);
  const sum = (isFinite(ja) ? ja : 0) + (isFinite(en) ? en : 0);
  if (!sum) return { ja: 0.7, en: 0.3 };
  return { ja: ja / sum, en: en / sum };
}
