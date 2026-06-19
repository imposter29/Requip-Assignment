import {
  createUserSchema,
  updateUserSchema,
  paginationSchema,
} from '../../src/validators/user.validator';

const validCreate = {
  name: 'Jane Doe',
  email: 'jane@example.com',
  primaryMobile: '9876543210',
};

describe('createUserSchema', () => {
  it('accepts a valid minimal payload', () => {
    const { error, value } = createUserSchema.validate(validCreate, { abortEarly: false });
    expect(error).toBeUndefined();
    expect(value.name).toBe('Jane Doe');
  });

  it('requires name, email and primaryMobile', () => {
    const { error } = createUserSchema.validate({}, { abortEarly: false });
    expect(error).toBeDefined();
    const fields = error!.details.map((d) => d.path[0]);
    expect(fields).toEqual(expect.arrayContaining(['name', 'email', 'primaryMobile']));
  });

  it('rejects an invalid email', () => {
    const { error } = createUserSchema.validate(
      { ...validCreate, email: 'not-an-email' },
      { abortEarly: false }
    );
    expect(error).toBeDefined();
  });

  it('rejects a mobile number starting with 5', () => {
    const { error } = createUserSchema.validate(
      { ...validCreate, primaryMobile: '5876543210' },
      { abortEarly: false }
    );
    expect(error).toBeDefined();
  });

  it('rejects an aadhaar that is not 12 digits', () => {
    const { error } = createUserSchema.validate(
      { ...validCreate, aadhaar: '12345' },
      { abortEarly: false }
    );
    expect(error).toBeDefined();
  });

  it('rejects an invalid PAN format', () => {
    const { error } = createUserSchema.validate(
      { ...validCreate, pan: '1234567890' },
      { abortEarly: false }
    );
    expect(error).toBeDefined();
  });

  it('rejects a future date of birth', () => {
    const { error } = createUserSchema.validate(
      { ...validCreate, dateOfBirth: '2999-01-01' },
      { abortEarly: false }
    );
    expect(error).toBeDefined();
  });

  it('lowercases the email', () => {
    const { value } = createUserSchema.validate(
      { ...validCreate, email: 'JANE@EXAMPLE.COM' },
      { abortEarly: false }
    );
    expect(value.email).toBe('jane@example.com');
  });

  it('uppercases the PAN', () => {
    const { error, value } = createUserSchema.validate(
      { ...validCreate, pan: 'abcde1234f' },
      { abortEarly: false }
    );
    expect(error).toBeUndefined();
    expect(value.pan).toBe('ABCDE1234F');
  });

  it('accepts +91 prefixed mobile numbers', () => {
    const { error } = createUserSchema.validate(
      { ...validCreate, primaryMobile: '+919876543210' },
      { abortEarly: false }
    );
    expect(error).toBeUndefined();
  });
});

describe('updateUserSchema', () => {
  it('fails on an empty body', () => {
    const { error } = updateUserSchema.validate({}, { abortEarly: false });
    expect(error).toBeDefined();
  });

  it('accepts a single-field update', () => {
    const { error } = updateUserSchema.validate({ name: 'New Name' }, { abortEarly: false });
    expect(error).toBeUndefined();
  });
});

describe('paginationSchema', () => {
  it('applies defaults when nothing is provided', () => {
    const { error, value } = paginationSchema.validate({}, { abortEarly: false });
    expect(error).toBeUndefined();
    expect(value).toMatchObject({
      page: 1,
      limit: 10,
      sortBy: 'created_at',
      sortOrder: 'DESC',
    });
  });

  it('caps the limit at 100', () => {
    const { error } = paginationSchema.validate({ limit: 500 }, { abortEarly: false });
    expect(error).toBeDefined();
  });

  it('rejects a disallowed sortBy column', () => {
    const { error } = paginationSchema.validate({ sortBy: 'password' }, { abortEarly: false });
    expect(error).toBeDefined();
  });

  it('uppercases and validates sortOrder', () => {
    const { error, value } = paginationSchema.validate(
      { sortOrder: 'asc' },
      { abortEarly: false }
    );
    expect(error).toBeUndefined();
    expect(value.sortOrder).toBe('ASC');
  });
});
