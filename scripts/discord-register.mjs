import 'dotenv/config';
import { registerSlashCommands } from '../src/lib/discord';

registerSlashCommands()
  .then(() => {
    console.log('Registered /ask (guild)');
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
