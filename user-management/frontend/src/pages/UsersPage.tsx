import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUsers } from '../hooks/useUsers';
import SearchBar from '../components/SearchBar';
import UserTable from '../components/UserTable';
import Pagination from '../components/Pagination';
import ConfirmDialog from '../components/ConfirmDialog';
import type { User } from '../types/user.types';

function UsersPage() {
  const navigate = useNavigate();
  const { users, pagination, loading, params, setPage, setSearch, deleteUser } = useUsers();

  const [target, setTarget] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);

  const confirmDelete = async () => {
    if (!target) return;
    setDeleting(true);
    const ok = await deleteUser(target.id);
    setDeleting(false);
    if (ok) setTarget(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Users</h1>
          <p className="text-sm text-gray-500">Manage your application users.</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/users/new')}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
        >
          + Add User
        </button>
      </div>

      <SearchBar onSearch={setSearch} initialValue={params.search} />

      <UserTable
        users={users}
        loading={loading}
        onEdit={(id) => navigate(`/users/${id}/edit`)}
        onDelete={setTarget}
      />

      <Pagination pagination={pagination} onPageChange={setPage} />

      <ConfirmDialog
        open={target !== null}
        title="Delete user?"
        message={
          target
            ? `Are you sure you want to delete "${target.name}"? This can't be undone.`
            : ''
        }
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setTarget(null)}
      />
    </div>
  );
}

export default UsersPage;
