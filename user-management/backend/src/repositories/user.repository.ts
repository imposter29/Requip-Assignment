import { Pool, RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import pool from '../config/database';
import {
  CreateUserInput,
  ListUsersOptions,
  UpdateUserInput,
  User,
  UserRow,
} from '../types/user.types';

/**
 * Record persisted on insert: the validated create input plus a generated id.
 */
export type NewUserRecord = CreateUserInput & { id: string };

/** Allowed value types for a bound prepared-statement parameter. */
type SqlParam = string | number | boolean | null;

/**
 * Repository contract. The service depends on this interface so it can be
 * mocked in unit tests (dependency injection).
 */
export interface IUserRepository {
  create(record: NewUserRecord): Promise<User>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findByPrimaryMobile(mobile: string): Promise<User | null>;
  findByAadhaar(aadhaar: string): Promise<User | null>;
  findByPan(pan: string): Promise<User | null>;
  findAll(options: ListUsersOptions): Promise<{ data: User[]; total: number }>;
  update(id: string, input: UpdateUserInput): Promise<User | null>;
  softDelete(id: string, deletedBy?: string | null): Promise<boolean>;
}

const SORT_COLUMN_WHITELIST: Record<string, string> = {
  name: 'name',
  email: 'email',
  created_at: 'created_at',
  updated_at: 'updated_at',
};

/**
 * Map columns of UpdateUserInput (camelCase) to DB columns (snake_case).
 */
const UPDATE_COLUMN_MAP: Record<string, string> = {
  name: 'name',
  email: 'email',
  primaryMobile: 'primary_mobile',
  secondaryMobile: 'secondary_mobile',
  aadhaar: 'aadhaar',
  pan: 'pan',
  dateOfBirth: 'date_of_birth',
  placeOfBirth: 'place_of_birth',
  currentAddress: 'current_address',
  permanentAddress: 'permanent_address',
  updatedBy: 'updated_by',
};

/**
 * Convert a raw DB row (snake_case) to the camelCase domain User.
 */
const rowToUser = (row: UserRow): User => ({
  id: row.id,
  name: row.name,
  email: row.email,
  primaryMobile: row.primary_mobile,
  secondaryMobile: row.secondary_mobile,
  aadhaar: row.aadhaar,
  pan: row.pan,
  dateOfBirth:
    row.date_of_birth == null
      ? null
      : typeof row.date_of_birth === 'string'
        ? row.date_of_birth
        : new Date(row.date_of_birth).toISOString().slice(0, 10),
  placeOfBirth: row.place_of_birth,
  currentAddress: row.current_address,
  permanentAddress: row.permanent_address,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  isDeleted: Boolean(row.is_deleted),
  deletedAt: row.deleted_at,
  createdBy: row.created_by,
  updatedBy: row.updated_by,
});

/**
 * UserRepository — the ONLY place where SQL is executed. Every query uses
 * prepared statements via pool.execute(); user-supplied strings are always
 * bound as parameters, never interpolated.
 */
export class UserRepository implements IUserRepository {
  constructor(private readonly db: Pool = pool) {}

  async create(record: NewUserRecord): Promise<User> {
    const sql = `
      INSERT INTO users (
        id, name, email, primary_mobile, secondary_mobile, aadhaar, pan,
        date_of_birth, place_of_birth, current_address, permanent_address, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await this.db.execute(sql, [
      record.id,
      record.name,
      record.email,
      record.primaryMobile,
      record.secondaryMobile ?? null,
      record.aadhaar ?? null,
      record.pan ?? null,
      record.dateOfBirth ?? null,
      record.placeOfBirth ?? null,
      record.currentAddress ?? null,
      record.permanentAddress ?? null,
      record.createdBy ?? null,
    ]);

    const created = await this.findById(record.id);
    if (!created) {
      throw new Error('Failed to load user immediately after creation');
    }
    return created;
  }

  async findById(id: string): Promise<User | null> {
    const [rows] = await this.db.execute<RowDataPacket[]>(
      'SELECT * FROM users WHERE id = ? AND is_deleted = FALSE LIMIT 1',
      [id]
    );
    return rows.length ? rowToUser(rows[0] as UserRow) : null;
  }

  private async findByColumn(column: string, value: string): Promise<User | null> {
    const [rows] = await this.db.execute<RowDataPacket[]>(
      `SELECT * FROM users WHERE ${column} = ? AND is_deleted = FALSE LIMIT 1`,
      [value]
    );
    return rows.length ? rowToUser(rows[0] as UserRow) : null;
  }

  findByEmail(email: string): Promise<User | null> {
    return this.findByColumn('email', email);
  }

  findByPrimaryMobile(mobile: string): Promise<User | null> {
    return this.findByColumn('primary_mobile', mobile);
  }

  findByAadhaar(aadhaar: string): Promise<User | null> {
    return this.findByColumn('aadhaar', aadhaar);
  }

  findByPan(pan: string): Promise<User | null> {
    return this.findByColumn('pan', pan);
  }

  async findAll(options: ListUsersOptions): Promise<{ data: User[]; total: number }> {
    const { page, limit, search, sortBy, sortOrder } = options;

    const whereClauses = ['is_deleted = FALSE'];
    const params: SqlParam[] = [];

    if (search) {
      whereClauses.push('(name LIKE ? OR email LIKE ? OR primary_mobile LIKE ?)');
      const like = `%${search}%`;
      params.push(like, like, like);
    }

    const whereSql = `WHERE ${whereClauses.join(' AND ')}`;

    const [countRows] = await this.db.execute<RowDataPacket[]>(
      `SELECT COUNT(*) AS total FROM users ${whereSql}`,
      params
    );
    const total = Number((countRows[0] as { total: number | string }).total);

    // sortBy/sortOrder come from a whitelist, never raw user input.
    const sortColumn = SORT_COLUMN_WHITELIST[sortBy] ?? 'created_at';
    const order = sortOrder === 'ASC' ? 'ASC' : 'DESC';

    // page/limit are validated positive integers (Joi). LIMIT/OFFSET cannot be
    // bound as prepared-statement placeholders in mysql2, so they are coerced
    // to integers here — this is not user string interpolation.
    const safeLimit = Math.max(1, Math.trunc(limit));
    const safeOffset = Math.max(0, (Math.max(1, Math.trunc(page)) - 1) * safeLimit);

    const [rows] = await this.db.execute<RowDataPacket[]>(
      `SELECT * FROM users ${whereSql} ORDER BY ${sortColumn} ${order} LIMIT ${safeLimit} OFFSET ${safeOffset}`,
      params
    );

    return { data: (rows as UserRow[]).map(rowToUser), total };
  }

  async update(id: string, input: UpdateUserInput): Promise<User | null> {
    const sets: string[] = [];
    const params: SqlParam[] = [];

    for (const [key, column] of Object.entries(UPDATE_COLUMN_MAP)) {
      const value = (input as Record<string, SqlParam | undefined>)[key];
      if (value !== undefined) {
        sets.push(`${column} = ?`);
        params.push(value);
      }
    }

    if (sets.length === 0) {
      return this.findById(id);
    }

    params.push(id);
    await this.db.execute(
      `UPDATE users SET ${sets.join(', ')} WHERE id = ? AND is_deleted = FALSE`,
      params
    );

    return this.findById(id);
  }

  async softDelete(id: string, deletedBy: string | null = null): Promise<boolean> {
    const [result] = await this.db.execute<ResultSetHeader>(
      `UPDATE users
         SET is_deleted = TRUE, deleted_at = NOW(), updated_by = ?
       WHERE id = ? AND is_deleted = FALSE`,
      [deletedBy, id]
    );
    return result.affectedRows > 0;
  }
}

export default UserRepository;
