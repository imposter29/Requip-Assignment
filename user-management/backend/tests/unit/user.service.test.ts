import { UserService } from '../../src/services/user.service';
import { IUserRepository } from '../../src/repositories/user.repository';
import { AppError } from '../../src/middleware/error.middleware';
import { User } from '../../src/types/user.types';

/**
 * Build a fully-mocked repository. Every method is a jest.fn() so the service
 * can be unit-tested without a database.
 */
const buildMockRepo = (): jest.Mocked<IUserRepository> => ({
  create: jest.fn(),
  findById: jest.fn(),
  findByEmail: jest.fn(),
  findByPrimaryMobile: jest.fn(),
  findByAadhaar: jest.fn(),
  findByPan: jest.fn(),
  findAll: jest.fn(),
  update: jest.fn(),
  softDelete: jest.fn(),
});

const sampleUser = (overrides: Partial<User> = {}): User => ({
  id: 'user-1',
  name: 'Jane Doe',
  email: 'jane@example.com',
  primaryMobile: '9876543210',
  secondaryMobile: null,
  aadhaar: null,
  pan: null,
  dateOfBirth: null,
  placeOfBirth: null,
  currentAddress: null,
  permanentAddress: null,
  createdAt: new Date('2024-01-01T00:00:00Z'),
  updatedAt: new Date('2024-01-01T00:00:00Z'),
  isDeleted: false,
  deletedAt: null,
  createdBy: null,
  updatedBy: null,
  ...overrides,
});

describe('UserService', () => {
  let repo: jest.Mocked<IUserRepository>;
  let service: UserService;

  beforeEach(() => {
    repo = buildMockRepo();
    service = new UserService(repo);
  });

  describe('createUser', () => {
    it('creates a user when there are no duplicates (all unique fields checked)', async () => {
      repo.findByEmail.mockResolvedValue(null);
      repo.findByPrimaryMobile.mockResolvedValue(null);
      repo.findByAadhaar.mockResolvedValue(null);
      repo.findByPan.mockResolvedValue(null);
      const created = sampleUser();
      repo.create.mockResolvedValue(created);

      const result = await service.createUser({
        name: 'Jane Doe',
        email: 'jane@example.com',
        primaryMobile: '9876543210',
        aadhaar: '123412341234',
        pan: 'ABCDE1234F',
      });

      expect(result).toEqual(created);
      expect(repo.create).toHaveBeenCalledTimes(1);
      // A generated UUID id should be attached before persisting.
      expect(repo.create.mock.calls[0][0].id).toBeDefined();
      // Every unique-field finder should have been consulted.
      expect(repo.findByEmail).toHaveBeenCalled();
      expect(repo.findByPrimaryMobile).toHaveBeenCalled();
      expect(repo.findByAadhaar).toHaveBeenCalledWith('123412341234');
      expect(repo.findByPan).toHaveBeenCalledWith('ABCDE1234F');
    });

    it('throws 409 when the email already exists', async () => {
      repo.findByEmail.mockResolvedValue(sampleUser({ id: 'other' }));

      await expect(
        service.createUser({
          name: 'Jane Doe',
          email: 'jane@example.com',
          primaryMobile: '9876543210',
        })
      ).rejects.toMatchObject({ statusCode: 409 });

      expect(repo.create).not.toHaveBeenCalled();
    });

    it('throws 409 when the primary mobile already exists', async () => {
      repo.findByEmail.mockResolvedValue(null);
      repo.findByPrimaryMobile.mockResolvedValue(sampleUser({ id: 'other' }));

      await expect(
        service.createUser({
          name: 'Jane Doe',
          email: 'jane@example.com',
          primaryMobile: '9876543210',
        })
      ).rejects.toMatchObject({ statusCode: 409 });
      expect(repo.create).not.toHaveBeenCalled();
    });

    it('throws 409 when the aadhaar already exists', async () => {
      repo.findByEmail.mockResolvedValue(null);
      repo.findByPrimaryMobile.mockResolvedValue(null);
      repo.findByAadhaar.mockResolvedValue(sampleUser({ id: 'other' }));

      await expect(
        service.createUser({
          name: 'Jane Doe',
          email: 'jane@example.com',
          primaryMobile: '9876543210',
          aadhaar: '123412341234',
        })
      ).rejects.toMatchObject({ statusCode: 409 });
      expect(repo.create).not.toHaveBeenCalled();
    });

    it('throws 409 when the PAN already exists', async () => {
      repo.findByEmail.mockResolvedValue(null);
      repo.findByPrimaryMobile.mockResolvedValue(null);
      repo.findByAadhaar.mockResolvedValue(null);
      repo.findByPan.mockResolvedValue(sampleUser({ id: 'other' }));

      await expect(
        service.createUser({
          name: 'Jane Doe',
          email: 'jane@example.com',
          primaryMobile: '9876543210',
          pan: 'ABCDE1234F',
        })
      ).rejects.toMatchObject({ statusCode: 409 });
      expect(repo.create).not.toHaveBeenCalled();
    });
  });

  describe('getUserById', () => {
    it('returns the user when found', async () => {
      const user = sampleUser();
      repo.findById.mockResolvedValue(user);

      await expect(service.getUserById('user-1')).resolves.toEqual(user);
    });

    it('throws 404 when not found', async () => {
      repo.findById.mockResolvedValue(null);

      await expect(service.getUserById('missing')).rejects.toBeInstanceOf(AppError);
      await expect(service.getUserById('missing')).rejects.toMatchObject({ statusCode: 404 });
    });
  });

  describe('getAllUsers', () => {
    it('returns a paginated result', async () => {
      const users = [sampleUser({ id: 'a' }), sampleUser({ id: 'b' })];
      repo.findAll.mockResolvedValue({ data: users, total: 12 });

      const result = await service.getAllUsers({
        page: 2,
        limit: 10,
        sortBy: 'created_at',
        sortOrder: 'DESC',
      });

      expect(result.data).toEqual(users);
      expect(result.pagination).toEqual({
        page: 2,
        limit: 10,
        total: 12,
        totalPages: 2,
        hasNext: false,
        hasPrev: true,
      });
    });
  });

  describe('updateUser', () => {
    it('updates an existing user', async () => {
      const existing = sampleUser();
      repo.findById.mockResolvedValue(existing);
      repo.findByEmail.mockResolvedValue(null);
      const updated = sampleUser({ name: 'Jane Smith' });
      repo.update.mockResolvedValue(updated);

      const result = await service.updateUser('user-1', { name: 'Jane Smith' });

      expect(result).toEqual(updated);
      expect(repo.update).toHaveBeenCalledWith('user-1', { name: 'Jane Smith' });
    });

    it('throws 404 when the user does not exist', async () => {
      repo.findById.mockResolvedValue(null);

      await expect(
        service.updateUser('missing', { name: 'x' })
      ).rejects.toMatchObject({ statusCode: 404 });
      expect(repo.update).not.toHaveBeenCalled();
    });

    it('throws 409 when the new email belongs to another user', async () => {
      repo.findById.mockResolvedValue(sampleUser());
      repo.findByEmail.mockResolvedValue(sampleUser({ id: 'someone-else' }));

      await expect(
        service.updateUser('user-1', { email: 'taken@example.com' })
      ).rejects.toMatchObject({ statusCode: 409 });
      expect(repo.update).not.toHaveBeenCalled();
    });

    it('allows updating to the user own current email', async () => {
      const existing = sampleUser();
      repo.findById.mockResolvedValue(existing);
      // The email belongs to the same user being updated.
      repo.findByEmail.mockResolvedValue(existing);
      const updated = sampleUser({ name: 'Renamed' });
      repo.update.mockResolvedValue(updated);

      const result = await service.updateUser('user-1', {
        email: 'jane@example.com',
        name: 'Renamed',
      });

      expect(result).toEqual(updated);
      expect(repo.update).toHaveBeenCalledTimes(1);
    });
  });

  describe('deleteUser', () => {
    it('soft-deletes an existing user', async () => {
      repo.findById.mockResolvedValue(sampleUser());
      repo.softDelete.mockResolvedValue(true);

      await expect(service.deleteUser('user-1')).resolves.toBeUndefined();
      expect(repo.softDelete).toHaveBeenCalledWith('user-1');
    });

    it('throws 404 when the user does not exist', async () => {
      repo.findById.mockResolvedValue(null);

      await expect(service.deleteUser('missing')).rejects.toMatchObject({ statusCode: 404 });
      expect(repo.softDelete).not.toHaveBeenCalled();
    });
  });
});
