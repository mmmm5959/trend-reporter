import { prisma } from '@/lib/prisma';

export default async function ReportDetailPage({ params }: { params: { date: string } }) {
  const report = await prisma.report.findUnique({ where: { date: params.date } });
  if (!report) return <div className="card">Not found.</div>;

  return (
    <div>
      <h1>Report {report.date}</h1>
      <div className="card">
        <pre>{report.markdown}</pre>
      </div>
    </div>
  );
}
