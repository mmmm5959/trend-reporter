import 'dotenv/config';
import { Client, GatewayIntentBits } from 'discord.js';
import { prisma } from '../src/lib/prisma';
import { jstDateString } from '../src/lib/report';

function extractSections(md) {
  const parts = md.split('\n## ');
  const out = {};
  for (let i = 1; i < parts.length; i++) {
    const chunk = parts[i];
    const firstLineEnd = chunk.indexOf('\n');
    const title = (firstLineEnd === -1 ? chunk : chunk.slice(0, firstLineEnd)).trim();
    const body = (firstLineEnd === -1 ? '' : chunk.slice(firstLineEnd + 1)).trim();
    out[title] = body;
  }
  return out;
}

async function answer(question) {
  const date = jstDateString();
  const report = await prisma.report.findUnique({ where: { date } });
  if (!report) {
    return `今日(${date})のレポートがまだありません。Webの /run で生成するか、cron実行を待ってください。`;
  }

  const sections = extractSections(report.markdown);
  const topicNames = Object.keys(sections);

  // naive topic match
  const hit = topicNames.find((t) => question.includes(t));
  if (hit) {
    const body = sections[hit];
    const trimmed = body.length > 1400 ? body.slice(0, 1400) + '\n…(truncated)' : body;
    return `【${date} / ${hit}】\n${trimmed}`;
  }

  // fallback: show topic list + hint
  return `【${date}】どのトピックについて聞きたい？\n` + topicNames.map((t) => `- ${t}`).join('\n') + `\n\n例: /ask 生成AIで今日重要な話題は？`;
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on('interactionCreate', async (interaction) => {
  try {
    if (!interaction.isChatInputCommand()) return;
    if (interaction.commandName !== 'ask') return;

    const question = interaction.options.getString('question', true);

    await interaction.deferReply({ ephemeral: false });
    const text = await answer(question);
    await interaction.editReply(text);
  } catch (err) {
    console.error(err);
    try {
      if (interaction.deferred || interaction.replied) {
        await interaction.editReply('エラーが起きました。ログを確認してください。');
      } else {
        await interaction.reply('エラーが起きました。ログを確認してください。');
      }
    } catch {}
  }
});

client.login(process.env.DISCORD_BOT_TOKEN);
