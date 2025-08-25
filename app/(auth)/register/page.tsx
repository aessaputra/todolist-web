'use client';

import { useForm } from 'react-hook-form';
import api from '@/lib/api';
import { saveToken, getToken } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

type RegisterForm = { username: string; email: string; password: string };

export default function RegisterPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<RegisterForm>();

  useEffect(() => {
    if (getToken()) router.replace('/tasks');
  }, [router]);

  const onSubmit = async (v: RegisterForm) => {
    const { data } = await api.post('/auth/register', v);
    saveToken(data.token); // auto-login
    router.replace('/tasks');
  };

  return (
    <div className="min-h-dvh grid place-items-center p-4">
      <div className="w-full max-w-sm space-y-6">
        <h1 className="text-2xl font-semibold">Daftar</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input
            className="input"
            placeholder="Username"
            {...register('username', { required: true })}
          />
          <input
            className="input"
            placeholder="Email"
            type="email"
            {...register('email', { required: true })}
          />
          <input
            className="input"
            placeholder="Password"
            type="password"
            {...register('password', { required: true, minLength: 6 })}
          />
          <button className="btn-primary w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Sebentar...' : 'Daftar'}
          </button>
        </form>
      </div>
    </div>
  );
}
