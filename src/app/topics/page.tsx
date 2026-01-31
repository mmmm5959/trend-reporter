import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';

export default async function TopicsPage() {
  const topics = await prisma.topic.findMany({ orderBy: [{ priority: 'desc' }, { name: 'asc' }] });

  async function addTopic(formData: FormData) {
    'use server';
    const name = String(formData.get('name') || '').trim();
    const queryJa = String(formData.get('queryJa') || '').trim();
    const queryEn = String(formData.get('queryEn') || '').trim();
    if (!name || !queryJa || !queryEn) redirect('/topics');

    await prisma.topic.upsert({
      where: { name },
      create: { name, queryJa, queryEn },
      update: { queryJa, queryEn },
    });
    redirect('/topics');
  }

  async function updateTopic(formData: FormData) {
    'use server';
    const id = String(formData.get('id') || '');
    const enabled = String(formData.get('enabled') || '') === 'on';
    const excludeKeywords = String(formData.get('excludeKeywords') || '');
    const priority = Number(formData.get('priority') || 0);
    await prisma.topic.update({ where: { id }, data: { enabled, excludeKeywords, priority } });
    redirect('/topics');
  }

  async function deleteTopic(formData: FormData) {
    'use server';
    const id = String(formData.get('id') || '');
    await prisma.topic.delete({ where: { id } });
    redirect('/topics');
  }

  return (
    <div>
      <h1>Topics</h1>

      <div className="card">
        <h3>Add topic</h3>
        <form action={addTopic}>
          <div className="row">
            <input name="name" placeholder="Name (e.g. 生成AI)" />
            <input name="queryJa" placeholder="Query JA (e.g. 生成AI トレンド)" style={{ width: 280 }} />
            <input name="queryEn" placeholder="Query EN (e.g. generative AI trend)" style={{ width: 280 }} />
            <button type="submit">Add / Update</button>
          </div>
          <div className="small">JA/EN queries are used for RSS/news pulls.</div>
        </form>
      </div>

      {topics.map((t) => (
        <div className="card" key={t.id}>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <strong>{t.name}</strong>
            <span className="small">id: {t.id}</span>
          </div>
          <div className="small">JA: {t.queryJa}</div>
          <div className="small">EN: {t.queryEn}</div>
          <form action={updateTopic}>
            <input type="hidden" name="id" value={t.id} />
            <div className="row">
              <label>
                <input type="checkbox" name="enabled" defaultChecked={t.enabled} /> enabled
              </label>
              <label>
                priority <input name="priority" defaultValue={t.priority} style={{ width: 80 }} />
              </label>
              <label style={{ flex: 1 }}>
                exclude (comma)
                <input name="excludeKeywords" defaultValue={t.excludeKeywords} style={{ width: 420 }} />
              </label>
              <button type="submit">Save</button>
            </div>
          </form>
          <form action={deleteTopic}>
            <input type="hidden" name="id" value={t.id} />
            <button type="submit">Delete</button>
          </form>
        </div>
      ))}
    </div>
  );
}
