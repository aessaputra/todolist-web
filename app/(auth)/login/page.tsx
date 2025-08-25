'use client';

import { useForm } from 'react-hook-form';
import api from '@/lib/api';
import { saveToken, getToken } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';

type LoginForm = { email?: string; username?: string; password: string };

export default function LoginPage() {
  const router = useRouter();
  const [byEmail, setByEmail] = useState(true);
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<LoginForm>();

  useEffect(() => {
    if (getToken()) router.replace('/tasks');
  }, [router]);

  const onSubmit = async (v: LoginForm) => {
    const payload = byEmail
      ? { email: v.email, password: v.password }
      : { username: v.username, password: v.password };
    const { data } = await api.post('/auth/login', payload);
    saveToken(data.token);
    router.replace('/tasks');
  };

  return (
    <div className="min-h-dvh grid place-items-center p-4">
      <div className="w-full max-w-sm space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Masuk</h1>
          <p className="text-sm text-gray-500">
            Gunakan {byEmail ? 'email' : 'username'} dan password.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {byEmail ? (
            <input
              className="input"
              placeholder="Email"
              type="email"
              {...register('email', { required: true })}
            />
          ) : (
            <input
              className="input"
              placeholder="Username"
              {...register('username', { required: true })}
            />
          )}
          <input
            className="input"
            placeholder="Password"
            type="password"
            {...register('password', { required: true })}
          />

          <button className="btn-primary w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Sebentar...' : 'Login'}
          </button>
        </form>

        <div className="flex justify-between text-sm">
          <button
            className="text-blue-600"
            onClick={() => setByEmail(!byEmail)}
          >
            {byEmail ? 'Pakai username?' : 'Pakai email?'}
          </button>
          <Link className="text-blue-600" href="/register">
            Daftar
          </Link>
        </div>
      </div>
    </div>
  );
}
