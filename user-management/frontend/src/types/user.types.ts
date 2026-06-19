export interface User {
  id: string;
  name: string;
  email: string;
  primaryMobile: string;
  secondaryMobile?: string | null;
  aadhaar?: string | null;
  pan?: string | null;
  dateOfBirth?: string | null;
  placeOfBirth?: string | null;
  currentAddress?: string | null;
  permanentAddress?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserPayload {
  name: string;
  email: string;
  primaryMobile: string;
  secondaryMobile?: string | null;
  aadhaar?: string | null;
  pan?: string | null;
  dateOfBirth?: string | null;
  placeOfBirth?: string | null;
  currentAddress?: string | null;
  permanentAddress?: string | null;
}

export type UpdateUserPayload = Partial<CreateUserPayload>;

export interface ApiError {
  field?: string;
  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: ApiError[];
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: Pagination;
}

export type SortBy = 'name' | 'email' | 'created_at' | 'updated_at';
export type SortOrder = 'ASC' | 'DESC';

export interface UserListParams {
  page: number;
  limit: number;
  search: string;
  sortBy: SortBy;
  sortOrder: SortOrder;
}
