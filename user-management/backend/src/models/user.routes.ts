import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { UserService } from '../services/user.service';
import { UserRepository } from '../repositories/user.repository';
import { validate } from '../middleware/validate.middleware';
import {
  createUserSchema,
  updateUserSchema,
  paginationSchema,
} from '../validators/user.validator';

/**
 * Wire the user feature: Repository -> Service -> Controller (dependency
 * injection), then map routes with their validation middleware.
 */
const repository = new UserRepository();
const service = new UserService(repository);
const controller = new UserController(service);

const router = Router();

router.post('/', validate(createUserSchema), controller.create);
router.get('/', validate(paginationSchema, 'query'), controller.getAll);
router.get('/:id', controller.getOne);
router.patch('/:id', validate(updateUserSchema), controller.update);
router.delete('/:id', controller.remove);

export default router;
