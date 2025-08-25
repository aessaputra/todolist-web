'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';

type Task = {
  id: string;
  title: string;
  done: boolean;
  dueDate: string | null;
  tags: string[];
};

export default function TasksPage() {
  const qc = useQueryClient();
  const [filters, setFilters] = useState({
    done: '',
    tag: '',
    sort: '-dueDate',
  });
  const [open, setOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['tasks', filters],
    queryFn: async () => {
      const params: any = {};
      if (filters.done) params.done = filters.done;
      if (filters.tag) params.tag = filters.tag;
      if (filters.sort) params.sort = filters.sort;
      const res = await api.get('/tasks', { params });
      return res.data as { data: Task[]; meta: any };
    },
  });

  const createTask = useMutation({
    mutationFn: async (payload: {
      title: string;
      dueDate?: string | null;
      tags?: string[];
    }) => (await api.post('/tasks', payload)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] });
      setOpen(false);
    },
  });

  const toggleDone = useMutation({
    mutationFn: async ({ id, done }: { id: string; done: boolean }) =>
      (await api.put(`/tasks/${id}`, { done })).data,
    onMutate: async ({ id, done }) => {
      // Optimistic update kecil
      await qc.cancelQueries({ queryKey: ['tasks', filters] });
      const prev = qc.getQueryData<any>(['tasks', filters]);
      qc.setQueryData(['tasks', filters], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          data: old.data.map((t: Task) => (t.id === id ? { ...t, done } : t)),
        };
      });
      return { prev };
    },
    onError: (_e, _vars, ctx) =>
      ctx?.prev && qc.setQueryData(['tasks', filters], ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });

  const removeTask = useMutation({
    mutationFn: async (id: string) => (await api.delete(`/tasks/${id}`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });

  return (
    <div className="p-4 space-y-4">
      {/* Filter bar */}
      <div className="card flex gap-2">
        <select
          className="input"
          value={filters.done}
          onChange={(e) => setFilters((f) => ({ ...f, done: e.target.value }))}
        >
          <option value="">Semua</option>
          <option value="true">Selesai</option>
          <option value="false">Belum</option>
        </select>

        <input
          className="input"
          placeholder="Filter tag (mis. work)"
          value={filters.tag}
          onChange={(e) => setFilters((f) => ({ ...f, tag: e.target.value }))}
        />

        <select
          className="input"
          value={filters.sort}
          onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))}
        >
          <option value="-dueDate">Jatuh tempo terbaru</option>
          <option value="dueDate">Jatuh tempo terlama</option>
          <option value="-createdAt">Terbaru dibuat</option>
          <option value="createdAt">Terlama dibuat</option>
        </select>
      </div>

      {/* List */}
      {isLoading ? (
        <p>Memuat...</p>
      ) : (
        <ul className="space-y-2">
          {data?.data?.map((t: Task) => (
            <li key={t.id} className="card flex items-center gap-3">
              <input
                type="checkbox"
                checked={t.done}
                onChange={(e) =>
                  toggleDone.mutate({ id: t.id, done: e.target.checked })
                }
              />
              <div className="flex-1">
                <p
                  className={`font-medium ${
                    t.done ? 'line-through text-gray-400' : ''
                  }`}
                >
                  {t.title}
                </p>
                <p className="text-xs text-gray-500">
                  {t.dueDate
                    ? `Jatuh tempo: ${dayjs(t.dueDate).format('DD MMM YYYY')}`
                    : 'Tanpa due date'}
                </p>
                {t.tags?.length ? (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {t.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-blue-50 text-blue-700 text-[11px] px-2 py-0.5"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
              <button
                className="btn-ghost"
                onClick={() => removeTask.mutate(t.id)}
              >
                Hapus
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Tombol tersembunyi untuk nav bottom */}
      <button id="fab-open" className="hidden" onClick={() => setOpen(true)} />

      {/* FAB di kanan bawah */}
      <button
        className="fixed bottom-20 right-4 z-10 rounded-full bg-blue-600 text-white w-14 h-14 shadow-lg grid place-items-center text-2xl"
        onClick={() => setOpen(true)}
        aria-label="Tambah Task"
      >
        +
      </button>

      {/* Modal sederhana untuk tambah task */}
      {open && (
        <AddTaskModal
          onClose={() => setOpen(false)}
          onCreate={(payload) => createTask.mutate(payload)}
        />
      )}
    </div>
  );
}

function AddTaskModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (p: any) => void;
}) {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState<string>('');
  const [tags, setTags] = useState<string>('');

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm grid place-items-center p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl p-4 space-y-3">
        <h3 className="text-lg font-semibold">Tambah Task</h3>
        <input
          className="input"
          placeholder="Judul"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          className="input"
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
        <input
          className="input"
          placeholder="Tags (pisahkan koma)"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        />
        <div className="flex gap-2 justify-end">
          <button className="btn-ghost" onClick={onClose}>
            Batal
          </button>
          <button
            className="btn-primary"
            onClick={() =>
              onCreate({
                title,
                dueDate: dueDate || null,
                tags: tags
                  ? tags
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean)
                  : [],
              })
            }
          >
            Simpan
          </button>
        </div>
      </div>
    </div>
  );
}
