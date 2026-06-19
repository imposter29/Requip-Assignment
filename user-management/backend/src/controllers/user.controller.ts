import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import { UserService } from '../services/user.service';
import { sendSuccess } from '../utils/response';
import {
  CreateUserInput,
  ListUsersOptions,
  UpdateUserInput,
} from '../types/user.types';

/**
 * UserController — HTTP layer only. Each handler extracts request data, calls
 * the service, and sends a standardized response. Async handlers are wrapped so
 * rejected promises propagate to the central error handler.
 */
export class UserController {
  constructor(private readonly service: UserService) {}

  create = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const user = await this.service.createUser(req.body as CreateUserInput);
    sendSuccess(res, 'User created successfully', user, 201);
  });

  getAll = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    // req.query has been validated and coerced by the pagination schema.
    const options = req.query as unknown as ListUsersOptions;
    const result = await this.service.getAllUsers(options);
    sendSuccess(res, 'Users retrieved successfully', result);
  });

  getOne = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const user = await this.service.getUserById(req.params.id);
    sendSuccess(res, 'User retrieved successfully', user);
  });

  update = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const user = await this.service.updateUser(req.params.id, req.body as UpdateUserInput);
    sendSuccess(res, 'User updated successfully', user);
  });

  remove = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    await this.service.deleteUser(req.params.id);
    sendSuccess(res, 'User deleted successfully', null);
  });
}

export default UserController;
