'use client';

import { LogOut, UserCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { supabase } from '../lib/supabase';
import { useAuthSession } from '../hooks/useAuthSession';

export default function UserMenu() {
  const router = useRouter();
  const { user } = useAuthSession();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace('/login');
  }

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2 shadow-sm">
      <UserCircle size={18} className="text-red-700" />
      <div className="hidden text-xs sm:block">
        <p className="font-semibold text-slate-900">Manager</p>
        <p className="max-w-48 truncate text-slate-500">{user?.email}</p>
      </div>
      <button
        onClick={handleLogout}
        className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-3 py-2 text-xs font-semibold text-white hover:bg-red-800"
      >
        <LogOut size={14} />
        Salir
      </button>
    </div>
  );
}
