/**
 * Domain types for the User entity.
 *
 * The API / validation layer uses camelCase field names while the database
 * uses snake_case columns. The repository is responsible for mapping between
 * the two. These types describe the camelCase shapes used across the app.
 */

export interface User {
  id: string;
  name: string;
  email: string;
  primaryMobile: string;
  secondaryMobile: string | null;
  aadhaar: string | null;
  pan: string | null;
  dateOfBirth: string | null;
  placeOfBirth: string | null;
  currentAddress: string | null;
  permanentAddress: string | null;
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
  deletedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;
}

/**
 * Raw row shape as returned by MySQL (snake_case columns).
 */
export interface UserRow {
  id: string;
  name: string;
  email: string;
  primary_mobile: string;
  secondary_mobile: string | null;
  aadhaar: string | null;
  pan: string | null;
  date_of_birth: string | null;
  place_of_birth: string | null;
  current_address: string | null;
  permanent_address: string | null;
  created_at: Date;
  updated_at: Date;
  is_deleted: number | boolean;
  deleted_at: Date | null;
  created_by: string | null;
  updated_by: string | null;
}

/**
 * Payload accepted when creating a user (after Joi validation).
 */
export interface CreateUserInput {
  name: string;
  email: string;
  primaryMobile: string;
  secondaryMobile?: string;
  aadhaar?: string;
  pan?: string;
  dateOfBirth?: string;
  placeOfBirth?: string;
  currentAddress?: string;
  permanentAddress?: string;
  createdBy?: string;
}

/**
 * Payload accepted when updating a user (after Joi validation).
 * All fields optional; at least one must be present (enforced by Joi).
 */
export interface UpdateUserInput {
  name?: string;
  email?: string;
  primaryMobile?: string;
  secondaryMobile?: string;
  aadhaar?: string;
  pan?: string;
  dateOfBirth?: string;
  placeOfBirth?: string;
  currentAddress?: string;
  permanentAddress?: string;
  updatedBy?: string;
}

export type SortableColumn = 'name' | 'email' | 'created_at' | 'updated_at';
export type SortOrder = 'ASC' | 'DESC';

/**
 * Normalized pagination / filter options consumed by the repository.
 */
export interface ListUsersOptions {
  page: number;
  limit: number;
  search?: string;
  sortBy: SortableColumn;
  sortOrder: SortOrder;
}

export interface PaginatedUsers {
  data: User[];
  pagination: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}
