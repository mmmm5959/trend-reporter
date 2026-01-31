import 'dotenv/config';
import { runDaily } from '../src/lib/runDaily';

runDaily({ postToDiscord: true })
  .then((r) => {
    console.log('OK', r);
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
