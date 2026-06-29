'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuthSession } from '../hooks/useAuthSession';

export default function AuthGate({ children }) {
  const router = useRouter();
  const { session, loading } = useAuthSession();

  useEffect(() => {
    if (!loading && !session) {
      router.replace('/login');
    }
  }, [loading, session, router]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="rounded-3xl border border-slate-200 bg-white px-8 py-6 text-sm font-medium text-slate-600 shadow-sm">
          Cargando Juliao Decision Intelligence...
        </div>
      </main>
    );
  }

  if (!session) return null;

  return children;
}
