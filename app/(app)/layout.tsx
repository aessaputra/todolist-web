'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { clearToken, getToken } from '@/lib/auth';
import { LogOut, ListTodo, PlusCircle, User } from 'lucide-react';
import { useEffect } from 'react';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const t = getToken();
    if (!t) router.replace('/login');
  }, [router]);

  const active = (href: string) =>
    pathname?.startsWith(href) ? 'text-blue-600' : 'text-gray-500';

  return (
    <div className="mx-auto max-w-md min-h-dvh bg-white shadow-sm">
      <main className="pb-16">{children}</main>

      {/* Bottom nav mobile */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md border-t bg-white">
        <div className="grid grid-cols-4 h-14">
          <Link
            href="/tasks"
            className="flex items-center justify-center gap-1 text-sm"
          >
            <ListTodo size={20} className={active('/tasks')} />
            <span className={active('/tasks')}>Tasks</span>
          </Link>

          <button
            onClick={() =>
              (
                document.getElementById('fab-open') as HTMLButtonElement
              )?.click()
            }
            className="flex items-center justify-center gap-1 text-sm"
          >
            <PlusCircle size={20} className="text-gray-500" />
            <span>Tambah</span>
          </button>

          <button
            onClick={() => alert('Profil sederhana—nanti bisa ditambah 😄')}
            className="flex items-center justify-center gap-1 text-sm"
          >
            <User size={20} className="text-gray-500" />
            <span>Profil</span>
          </button>

          <button
            onClick={() => {
              clearToken();
              router.replace('/login');
            }}
            className="flex items-center justify-center gap-1 text-sm"
          >
            <LogOut size={20} className="text-gray-500" />
            <span>Keluar</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
