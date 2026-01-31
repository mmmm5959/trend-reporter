import 'dotenv/config';
import { prisma } from '../src/lib/prisma';

const defaults = [
  {
    name: '機械学習',
    queryJa: '機械学習 トレンド',
    queryEn: 'machine learning trend',
    priority: 3,
  },
  {
    name: '生成AI',
    queryJa: '生成AI トレンド',
    queryEn: 'generative AI trend',
    priority: 4,
  },
  {
    name: 'DX',
    queryJa: 'DX デジタルトランスフォーメーション トレンド',
    queryEn: 'digital transformation trend',
    priority: 2,
  },
  {
    name: 'フィジカルAI',
    queryJa: 'フィジカルAI ロボティクス トレンド',
    queryEn: 'physical AI robotics trend',
    priority: 1,
  },
];

for (const t of defaults) {
  await prisma.topic.upsert({
    where: { name: t.name },
    create: {
      name: t.name,
      queryJa: t.queryJa,
      queryEn: t.queryEn,
      priority: t.priority,
    },
    update: {
      queryJa: t.queryJa,
      queryEn: t.queryEn,
      priority: t.priority,
    },
  });
}

console.log('Seeded topics');
