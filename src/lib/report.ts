import { format } from 'date-fns';
import { prisma } from './prisma';
import { parseLangRatio } from './env';

export function jstDateString(d = new Date()): string {
  // Convert to JST date without bringing in heavy tz libs.
  const jst = new Date(d.getTime() + 9 * 60 * 60 * 1000);
  return format(jst, 'yyyy-MM-dd');
}

function pickLangCount(total: number, ratio: { ja: number; en: number }) {
  const ja = Math.max(0, Math.round(total * ratio.ja));
  const en = Math.max(0, total - ja);
  return { ja, en };
}

export async function generateDailyReportMarkdown(opts: { date: string; perTopic: number; langRatio: string }) {
  const topics = await prisma.topic.findMany({ where: { enabled: true }, orderBy: [{ priority: 'desc' }, { name: 'asc' }] });
  const ratio = parseLangRatio(opts.langRatio);
  const { ja: jaN, en: enN } = pickLangCount(opts.perTopic, ratio);

  let md = `# Daily Trend Report (${opts.date})\n\n`;
  md += `Generated from RSS/news pulls.\n\n`;

  for (const t of topics) {
    md += `## ${t.name}\n\n`;

    const since = new Date(Date.now() - 1000 * 60 * 60 * 48);

    const [ja, en] = await Promise.all([
      prisma.article.findMany({
        where: { topicId: t.id, lang: 'ja', OR: [{ publishedAt: { gte: since } }, { publishedAt: null }] },
        orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
        take: jaN,
      }),
      prisma.article.findMany({
        where: { topicId: t.id, lang: 'en', OR: [{ publishedAt: { gte: since } }, { publishedAt: null }] },
        orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
        take: enN,
      }),
    ]);

    const items = [...ja, ...en];
    if (items.length === 0) {
      md += `- (no recent items found)\n\n`;
      continue;
    }

    for (const a of items) {
      const langTag = a.lang === 'ja' ? 'JA' : 'EN';
      md += `- [${langTag}] ${a.title}\n  - ${a.url}\n`;
    }
    md += `\n`;
  }

  md += `---\n`;
  md += `\nTip: Ask in Discord with /ask (e.g. "/ask 生成AIで今日重要なことは？")\n`;

  return md;
}

export async function upsertDailyReport(date: string, markdown: string) {
  return prisma.report.upsert({
    where: { date },
    create: { date, markdown },
    update: { markdown },
  });
}
