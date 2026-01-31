import './globals.css';
import Link from 'next/link';

export const metadata = {
  title: 'Trend Report Bot',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <div className="container">
          <div className="nav">
            <Link href="/">Home</Link>
            <Link href="/topics">Topics</Link>
            <Link href="/reports">Reports</Link>
            <Link href="/run">Run</Link>
            <Link href="/logout">Logout</Link>
          </div>
          {children}
        </div>
      </body>
    </html>
  );
}
