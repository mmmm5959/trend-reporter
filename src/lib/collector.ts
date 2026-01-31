import Parser from 'rss-parser';
import crypto from 'crypto';
import { prisma } from './prisma';

const parser = new Parser();

function sha256(s: string) {
  return crypto.createHash('sha256').update(s).digest('hex');
}

function googleNewsRssUrl(query: string, lang: 'ja' | 'en') {
  const q = encodeURIComponent(query);
  if (lang === 'ja') {
    return `https://news.google.com/rss/search?q=${q}&hl=ja&gl=JP&ceid=JP:ja`;
  }
  return `https://news.google.com/rss/search?q=${q}&hl=en-US&gl=US&ceid=US:en`;
}

export async function collectForTopic(opts: { topicId: string; lang: 'ja' | 'en' }) {
  const topic = await prisma.topic.findUnique({ where: { id: opts.topicId } });
  if (!topic || !topic.enabled) return { added: 0 };

  const query = opts.lang === 'ja' ? topic.queryJa : topic.queryEn;
  const rssUrl = googleNewsRssUrl(query, opts.lang);

  const exclude = (topic.excludeKeywords || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const feed = await parser.parseURL(rssUrl);

  let added = 0;
  for (const item of feed.items.slice(0, 30)) {
    const title = item.title?.trim();
    const url = (item.link || '').trim();
    if (!title || !url) continue;

    const hay = `${title} ${url}`;
    if (exclude.some((k) => hay.includes(k))) continue;

    const h = sha256(url);

    try {
      await prisma.article.create({
        data: {
          topicId: topic.id,
          title,
          url,
          source: feed.title || 'Google News RSS',
          lang: opts.lang,
          publishedAt: item.isoDate ? new Date(item.isoDate) : null,
          summary: '',
          content: '',
          hash: h,
        },
      });
      added++;
    } catch (e: any) {
      // unique violation -> already exists
    }
  }

  return { added };
}

export async function collectAll() {
  const topics = await prisma.topic.findMany({ where: { enabled: true }, orderBy: [{ priority: 'desc' }, { name: 'asc' }] });
  const results: Record<string, { ja: number; en: number }> = {};

  for (const t of topics) {
    const ja = await collectForTopic({ topicId: t.id, lang: 'ja' });
    const en = await collectForTopic({ topicId: t.id, lang: 'en' });
    results[t.name] = { ja: ja.added, en: en.added };
  }

  return results;
}
