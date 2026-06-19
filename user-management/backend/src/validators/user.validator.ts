import Joi from 'joi';

/**
 * Joi validation schemas for the User entity.
 *
 * The API works in camelCase. All schemas strip unknown keys and collect every
 * validation error at once (abortEarly: false is applied in the middleware).
 */

const MOBILE_REGEX = /^(\+91)?[6-9]\d{9}$/;
const AADHAAR_REGEX = /^\d{12}$/;
const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

export const SORTABLE_COLUMNS = ['name', 'email', 'created_at', 'updated_at'] as const;

const name = Joi.string().trim().min(1).max(100).messages({
  'string.empty': 'name is required',
  'string.max': 'name must be at most 100 characters',
});

const email = Joi.string().trim().lowercase().email().max(255).messages({
  'string.email': 'email must be a valid email address',
});

const mobile = Joi.string()
  .trim()
  .pattern(MOBILE_REGEX)
  .messages({
    'string.pattern.base': 'must be a valid Indian mobile number (e.g. 9876543210 or +919876543210)',
  });

const aadhaar = Joi.string()
  .trim()
  .pattern(AADHAAR_REGEX)
  .messages({ 'string.pattern.base': 'aadhaar must be exactly 12 digits' });

const pan = Joi.string()
  .trim()
  .uppercase()
  .pattern(PAN_REGEX)
  .messages({ 'string.pattern.base': 'pan must match the format ABCDE1234F' });

const dateOfBirth = Joi.string()
  .trim()
  .isoDate()
  .custom((value, helpers) => {
    const dob = new Date(value);
    if (Number.isNaN(dob.getTime()) || dob.getTime() >= Date.now()) {
      return helpers.error('date.past');
    }
    return value;
  })
  .messages({
    'string.isoDate': 'dateOfBirth must be a valid ISO date (YYYY-MM-DD)',
    'date.past': 'dateOfBirth must be in the past',
  });

const placeOfBirth = Joi.string().trim().max(100);
const currentAddress = Joi.string().trim().max(1000);
const permanentAddress = Joi.string().trim().max(1000);
const actor = Joi.string().trim().max(100);

/**
 * Schema for creating a user. name, email and primaryMobile are required.
 * Optional fields treat an empty string as "not provided" so we never persist
 * empty strings into UNIQUE columns.
 */
export const createUserSchema = Joi.object({
  name: name.required(),
  email: email.required(),
  primaryMobile: mobile.required().messages({ 'any.required': 'primaryMobile is required' }),
  secondaryMobile: mobile.allow(null).empty(''),
  aadhaar: aadhaar.allow(null).empty(''),
  pan: pan.allow(null).empty(''),
  dateOfBirth: dateOfBirth.allow(null).empty(''),
  placeOfBirth: placeOfBirth.allow(null).empty(''),
  currentAddress: currentAddress.allow(null).empty(''),
  permanentAddress: permanentAddress.allow(null).empty(''),
  createdBy: actor.allow(null).empty(''),
});

/**
 * Schema for partial updates (PATCH). All fields optional, but at least one
 * meaningful field must be present.
 */
export const updateUserSchema = Joi.object({
  name,
  email,
  primaryMobile: mobile,
  secondaryMobile: mobile.allow(null).empty(''),
  aadhaar: aadhaar.allow(null).empty(''),
  pan: pan.allow(null).empty(''),
  dateOfBirth: dateOfBirth.allow(null).empty(''),
  placeOfBirth: placeOfBirth.allow(null).empty(''),
  currentAddress: currentAddress.allow(null).empty(''),
  permanentAddress: permanentAddress.allow(null).empty(''),
  updatedBy: actor.allow(null).empty(''),
})
  .min(1)
  .messages({ 'object.min': 'At least one field must be provided to update' });

/**
 * Schema for list query params. Applies defaults and enforces the limit cap.
 */
export const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  search: Joi.string().trim().allow('').default(''),
  sortBy: Joi.string()
    .valid(...SORTABLE_COLUMNS)
    .default('created_at'),
  sortOrder: Joi.string().uppercase().valid('ASC', 'DESC').default('DESC'),
});
