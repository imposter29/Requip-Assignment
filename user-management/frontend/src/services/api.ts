import axios, { AxiosError } from 'axios';
import type {
  ApiResponse,
  CreateUserPayload,
  PaginatedResponse,
  UpdateUserPayload,
  User,
  UserListParams,
} from '../types/user.types';

const baseURL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export interface NormalizedError extends Error {
  errors?: Array<{ field?: string; message: string }>;
  status?: number;
}

export const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Unwrap backend error envelope into a normalized Error.
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiResponse<unknown>>) => {
    const data = error.response?.data;
    const message =
      data?.message || error.message || 'An unexpected error occurred';

    const normalized: NormalizedError = new Error(message);
    normalized.name = 'ApiError';
    normalized.errors = data?.errors;
    normalized.status = error.response?.status;

    return Promise.reject(normalized);
  }
);

function buildListParams(params: Partial<UserListParams>) {
  const query: Record<string, string | number> = {};
  if (params.page != null) query.page = params.page;
  if (params.limit != null) query.limit = params.limit;
  if (params.search) query.search = params.search;
  if (params.sortBy) query.sortBy = params.sortBy;
  if (params.sortOrder) query.sortOrder = params.sortOrder;
  return query;
}

export const userApi = {
  async getAll(
    params: Partial<UserListParams>
  ): Promise<PaginatedResponse<User>> {
    const res = await api.get<ApiResponse<PaginatedResponse<User>>>('/users', {
      params: buildListParams(params),
    });
    return res.data.data;
  },

  async getById(id: string): Promise<User> {
    const res = await api.get<ApiResponse<User>>(`/users/${id}`);
    return res.data.data;
  },

  async create(payload: CreateUserPayload): Promise<User> {
    const res = await api.post<ApiResponse<User>>('/users', payload);
    return res.data.data;
  },

  async update(id: string, payload: UpdateUserPayload): Promise<User> {
    const res = await api.patch<ApiResponse<User>>(`/users/${id}`, payload);
    return res.data.data;
  },

  async remove(id: string): Promise<void> {
    await api.delete<ApiResponse<null>>(`/users/${id}`);
  },
};

export default userApi;
