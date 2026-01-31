import { REST, Routes } from 'discord.js';
import { env } from './env';

export async function discordRest() {
  const rest = new REST({ version: '10' }).setToken(env.DISCORD_BOT_TOKEN);
  return rest;
}

export async function postToChannel(content: string) {
  const rest = await discordRest();
  await rest.post(Routes.channelMessages(env.DISCORD_CHANNEL_ID), {
    body: {
      content: content.slice(0, 1900),
      allowed_mentions: { parse: [] },
    },
  });
}

export async function registerSlashCommands() {
  const rest = await discordRest();

  const commands = [
    {
      name: 'ask',
      description: 'Ask about today\'s trend report (uses collected sources)',
      options: [
        {
          type: 3, // STRING
          name: 'question',
          description: 'Your question',
          required: true,
        },
      ],
    },
  ];

  await rest.put(Routes.applicationGuildCommands(env.DISCORD_APPLICATION_ID, env.DISCORD_GUILD_ID), {
    body: commands,
  });
}
