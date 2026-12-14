'use client';

import { useState } from 'react';
import { Check, Trash2, X } from 'lucide-react';
import {
  deleteUserRoleAction,
  updateUserRoleAction,
  UserRoleRow,
} from '@/features/admin/user-actions';

export function UsersManagement({ initialUsers }: { initialUsers: UserRoleRow[] }) {
  const [users, setUsers] = useState<UserRoleRow[]>(
    initialUsers.filter((u) => u.role !== 'admin')
  );
  const [message, setMessage] = useState<string | null>(null);

  const handleStatus = async (userId: string, status: 'approved' | 'rejected') => {
    try {
      await updateUserRoleAction(userId, { status });
      setUsers((prev) => prev.map((u) => (u.user_id === userId ? { ...u, status } : u)));
      setMessage(`Đã cập nhật trạng thái thành ${status}.`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Lỗi cập nhật');
    }
  };

  const handleRole = async (userId: string, role: 'admin' | 'student') => {
    try {
      await updateUserRoleAction(userId, { role });
      setUsers((prev) => prev.map((u) => (u.user_id === userId ? { ...u, role } : u)));
      setMessage(`Đã đổi quyền thành ${role}.`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Lỗi cập nhật');
    }
  };

  const handleDelete = async (userId: string) => {
    try {
      await deleteUserRoleAction(userId);
      setUsers((prev) => prev.filter((u) => u.user_id !== userId));
      setMessage('Đã xóa tài khoản khỏi danh sách.');
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Lỗi xóa');
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-[28px] font-semibold text-[var(--text)]">Quản lý Học viên</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Duyệt tài khoản đăng ký mới, phân quyền hoặc khóa truy cập.
        </p>
      </div>

      {message && (
        <div className="rounded-lg border border-[var(--accent)] bg-[var(--accent)]/10 px-4 py-3 text-sm text-[var(--text)]">
          {message}
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--surface)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border)] text-xs text-[var(--text-muted)]">
            <tr>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Quyền</th>
              <th className="px-4 py-3 font-medium">Trạng thái</th>
              <th className="px-4 py-3 text-right font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {users.map((u) => (
              <tr key={u.user_id} className="hover:bg-[var(--surface-hover)]">
                <td className="px-4 py-3 font-mono text-xs text-[var(--text)]">
                  {u.email || u.user_id}
                </td>
                <td className="px-4 py-3">
                  <select
                    value={u.role}
                    onChange={(e) => handleRole(u.user_id, e.target.value as 'admin' | 'student')}
                    className="h-8 rounded border border-[var(--border)] bg-[var(--bg)] px-2 text-xs text-[var(--text)]"
                  >
                    <option value="student">student</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded px-2 py-0.5 font-mono text-xs ${
                      u.status === 'approved'
                        ? 'bg-[var(--success)]/15 text-[var(--success)]'
                        : u.status === 'pending'
                          ? 'bg-[var(--warning)]/15 text-[var(--warning)]'
                          : 'bg-[var(--error)]/15 text-[var(--error)]'
                    }`}
                  >
                    {u.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1.5">
                    {u.status !== 'approved' && (
                      <button
                        type="button"
                        onClick={() => handleStatus(u.user_id, 'approved')}
                        title="Duyệt tài khoản"
                        className="inline-flex h-8 items-center gap-1 rounded border border-[var(--success)]/40 px-2.5 text-xs text-[var(--success)] hover:bg-[var(--success)]/10"
                      >
                        <Check size={14} />
                        <span>Duyệt</span>
                      </button>
                    )}
                    {u.status !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => handleStatus(u.user_id, 'rejected')}
                        title="Từ chối / Khóa"
                        className="inline-flex h-8 items-center gap-1 rounded border border-[var(--warning)]/40 px-2.5 text-xs text-[var(--warning)] hover:bg-[var(--warning)]/10"
                      >
                        <X size={14} />
                        <span>Khóa</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(u.user_id)}
                      title="Xóa"
                      className="inline-flex h-8 w-8 items-center justify-center rounded border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--error)]"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-sm text-[var(--text-muted)]">
                  Chưa có học viên nào trong bảng user_roles.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
