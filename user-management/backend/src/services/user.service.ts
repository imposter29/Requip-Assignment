import { v4 as uuidv4 } from 'uuid';
import { AppError } from '../middleware/error.middleware';
import { IUserRepository } from '../repositories/user.repository';
import { buildPagination } from '../utils/response';
import {
  CreateUserInput,
  ListUsersOptions,
  PaginatedUsers,
  UpdateUserInput,
  User,
} from '../types/user.types';

/**
 * UserService — business logic only. It performs duplicate checks and
 * not-found handling, and delegates all persistence to the injected repository.
 */
export class UserService {
  constructor(private readonly repository: IUserRepository) {}

  /**
   * Ensure no other (non-deleted) user already owns a unique value.
   * When `excludeId` is supplied, a match on that same user is allowed.
   */
  private async assertUniqueField(
    finder: (value: string) => Promise<User | null>,
    value: string | undefined | null,
    label: string,
    excludeId?: string
  ): Promise<void> {
    if (value === undefined || value === null || value === '') {
      return;
    }
    const existing = await finder(value);
    if (existing && existing.id !== excludeId) {
      throw new AppError(`A user with this ${label} already exists`, 409);
    }
  }

  async createUser(input: CreateUserInput): Promise<User> {
    await this.assertUniqueField(
      (v) => this.repository.findByEmail(v),
      input.email,
      'email'
    );
    await this.assertUniqueField(
      (v) => this.repository.findByPrimaryMobile(v),
      input.primaryMobile,
      'primary mobile'
    );
    await this.assertUniqueField(
      (v) => this.repository.findByAadhaar(v),
      input.aadhaar,
      'aadhaar'
    );
    await this.assertUniqueField(
      (v) => this.repository.findByPan(v),
      input.pan,
      'PAN'
    );

    return this.repository.create({ ...input, id: uuidv4() });
  }

  async getUserById(id: string): Promise<User> {
    const user = await this.repository.findById(id);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return user;
  }

  async getAllUsers(options: ListUsersOptions): Promise<PaginatedUsers> {
    const { data, total } = await this.repository.findAll(options);
    return {
      data,
      pagination: buildPagination(options.page, options.limit, total),
    };
  }

  async updateUser(id: string, input: UpdateUserInput): Promise<User> {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new AppError('User not found', 404);
    }

    await this.assertUniqueField(
      (v) => this.repository.findByEmail(v),
      input.email,
      'email',
      id
    );
    await this.assertUniqueField(
      (v) => this.repository.findByPrimaryMobile(v),
      input.primaryMobile,
      'primary mobile',
      id
    );
    await this.assertUniqueField(
      (v) => this.repository.findByAadhaar(v),
      input.aadhaar,
      'aadhaar',
      id
    );
    await this.assertUniqueField(
      (v) => this.repository.findByPan(v),
      input.pan,
      'PAN',
      id
    );

    const updated = await this.repository.update(id, input);
    if (!updated) {
      throw new AppError('User not found', 404);
    }
    return updated;
  }

  async deleteUser(id: string): Promise<void> {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new AppError('User not found', 404);
    }
    await this.repository.softDelete(id);
  }
}

export default UserService;
