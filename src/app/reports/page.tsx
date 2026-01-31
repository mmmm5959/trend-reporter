import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export default async function ReportsPage() {
  const reports = await prisma.report.findMany({ orderBy: { date: 'desc' }, take: 30 });

  return (
    <div>
      <h1>Reports</h1>
      {reports.length === 0 ? (
        <div className="card">No reports yet.</div>
      ) : (
        reports.map((r) => (
          <div className="card" key={r.id}>
            <Link href={`/reports/${r.date}`}>{r.date}</Link>
          </div>
        ))
      )}
    </div>
  );
}
