import { redirect } from 'next/navigation';
import { runDaily } from '@/lib/runDaily';

export default function RunPage() {
  async function runNow() {
    'use server';
    await runDaily({ postToDiscord: true });
    redirect('/reports');
  }

  return (
    <div>
      <h1>Run</h1>
      <div className="card">
        <form action={runNow}>
          <button type="submit">Run collection → generate report → post to Discord</button>
        </form>
        <div className="small">This may take 10-60 seconds depending on feeds.</div>
      </div>
    </div>
  );
}
