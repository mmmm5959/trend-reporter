import { prisma } from '@/lib/prisma';

export default async function HomePage() {
  const [topicCount, reportCount, latestReport] = await Promise.all([
    prisma.topic.count(),
    prisma.report.count(),
    prisma.report.findFirst({ orderBy: { date: 'desc' } }),
  ]);

  return (
    <div>
      <h1>Trend Report Bot</h1>
      <div className="card">
        <div>Topics: {topicCount}</div>
        <div>Reports: {reportCount}</div>
        <div className="small">Latest: {latestReport?.date ?? 'none'}</div>
      </div>
      <div className="card">
        <h3>What this does</h3>
        <ul>
          <li>Manage topics via the web UI</li>
          <li>Collect RSS/news (JA/EN), store articles, generate a daily markdown report</li>
          <li>Post to a Discord channel every morning</li>
          <li>Answer questions in Discord via <code>/ask</code> based on collected info</li>
        </ul>
      </div>
    </div>
  );
}
