import { redirect } from 'next/navigation';
import { setAuthCookie } from '@/lib/auth';

export default function LoginPage({ searchParams }: { searchParams: { next?: string } }) {
  async function login(formData: FormData) {
    'use server';
    const pw = String(formData.get('password') || '');
    const admin = process.env.ADMIN_PASSWORD || '';
    if (pw && admin && pw === admin) {
      setAuthCookie();
      redirect(searchParams?.next || '/');
    }
    redirect('/login?error=1');
  }

  return (
    <div className="card">
      <h1>Login</h1>
      <form action={login}>
        <div className="row">
          <input type="password" name="password" placeholder="Admin password" />
          <button type="submit">Login</button>
        </div>
        <div className="small">Local-only. Password comes from ADMIN_PASSWORD in .env</div>
      </form>
    </div>
  );
}
