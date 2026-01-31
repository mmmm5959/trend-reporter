import { collectAll } from './collector';
import { env } from './env';
import { generateDailyReportMarkdown, jstDateString, upsertDailyReport } from './report';
import { postToChannel } from './discord';

export async function runDaily(opts?: { postToDiscord?: boolean }) {
  const date = jstDateString();

  const collected = await collectAll();
  const md = await generateDailyReportMarkdown({ date, perTopic: 6, langRatio: env.LANG_RATIO });
  await upsertDailyReport(date, md);

  if (opts?.postToDiscord) {
    const header = `【Daily Trend Report】${date}`;
    const note = `Collected: ${Object.entries(collected)
      .map(([k, v]) => `${k}(ja:${v.ja}/en:${v.en})`)
      .join(' / ')}`;
    await postToChannel(`${header}\n${note}\n\n${md}`);
  }

  return { date, collected };
}
