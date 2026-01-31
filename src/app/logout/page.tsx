import { redirect } from 'next/navigation';
import { clearAuthCookie } from '@/lib/auth';

export default function LogoutPage() {
  async function logout() {
    'use server';
    clearAuthCookie();
    redirect('/login');
  }

  return (
    <div className="card">
      <h1>Logout</h1>
      <form action={logout}>
        <button type="submit">Logout</button>
      </form>
    </div>
  );
}
