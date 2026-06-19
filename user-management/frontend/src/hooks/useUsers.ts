import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { userApi } from '../services/api';
import type {
  Pagination,
  SortBy,
  SortOrder,
  User,
  UserListParams,
} from '../types/user.types';

const DEFAULT_PARAMS: UserListParams = {
  page: 1,
  limit: 10,
  search: '',
  sortBy: 'created_at',
  sortOrder: 'DESC',
};

const DEFAULT_PAGINATION: Pagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
  hasNext: false,
  hasPrev: false,
};

export interface UseUsersResult {
  users: User[];
  pagination: Pagination;
  loading: boolean;
  error: string | null;
  params: UserListParams;
  fetchUsers: () => Promise<void>;
  refetch: () => Promise<void>;
  setPage: (page: number) => void;
  setSearch: (search: string) => void;
  setSort: (sortBy: SortBy, sortOrder: SortOrder) => void;
  deleteUser: (id: string) => Promise<boolean>;
}

export function useUsers(): UseUsersResult {
  const [params, setParams] = useState<UserListParams>(DEFAULT_PARAMS);
  const [users, setUsers] = useState<User[]>([]);
  const [pagination, setPagination] = useState<Pagination>(DEFAULT_PAGINATION);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await userApi.getAll(params);
      setUsers(result.data);
      setPagination(result.pagination);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load users';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  const setPage = useCallback((page: number) => {
    setParams((prev) => ({ ...prev, page }));
  }, []);

  const setSearch = useCallback((search: string) => {
    // Reset to first page whenever the search term changes.
    setParams((prev) => ({ ...prev, search, page: 1 }));
  }, []);

  const setSort = useCallback((sortBy: SortBy, sortOrder: SortOrder) => {
    setParams((prev) => ({ ...prev, sortBy, sortOrder, page: 1 }));
  }, []);

  const deleteUser = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        await userApi.remove(id);
        toast.success('User deleted successfully');
        await fetchUsers();
        return true;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to delete user';
        toast.error(message);
        return false;
      }
    },
    [fetchUsers]
  );

  return {
    users,
    pagination,
    loading,
    error,
    params,
    fetchUsers,
    refetch: fetchUsers,
    setPage,
    setSearch,
    setSort,
    deleteUser,
  };
}

export default useUsers;
