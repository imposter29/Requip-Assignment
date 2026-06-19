import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import type { CreateUserPayload } from '../types/user.types';

const MOBILE_REGEX = /^(\+91)?[6-9]\d{9}$/;
const AADHAAR_REGEX = /^\d{12}$/;
const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

/** Treat empty strings from inputs as "not provided". */
const emptyToUndefined = (value: unknown, original: unknown) =>
  original === '' ? undefined : value;

const schema = yup.object({
  name: yup.string().trim().required('Name is required').max(100, 'Max 100 characters'),
  email: yup
    .string()
    .trim()
    .required('Email is required')
    .email('Enter a valid email address'),
  primaryMobile: yup
    .string()
    .trim()
    .required('Primary mobile is required')
    .matches(MOBILE_REGEX, 'Enter a valid Indian mobile number'),
  secondaryMobile: yup
    .string()
    .trim()
    .transform(emptyToUndefined)
    .matches(MOBILE_REGEX, { message: 'Enter a valid Indian mobile number', excludeEmptyString: true })
    .notRequired(),
  aadhaar: yup
    .string()
    .trim()
    .transform(emptyToUndefined)
    .matches(AADHAAR_REGEX, { message: 'Aadhaar must be 12 digits', excludeEmptyString: true })
    .notRequired(),
  pan: yup
    .string()
    .trim()
    .uppercase()
    .transform(emptyToUndefined)
    .matches(PAN_REGEX, { message: 'PAN must match ABCDE1234F', excludeEmptyString: true })
    .notRequired(),
  dateOfBirth: yup
    .string()
    .transform(emptyToUndefined)
    .test('past', 'Date of birth must be in the past', (value) => {
      if (!value) return true;
      return new Date(value) < new Date();
    })
    .notRequired(),
  placeOfBirth: yup.string().trim().transform(emptyToUndefined).max(100).notRequired(),
  currentAddress: yup.string().trim().transform(emptyToUndefined).max(1000).notRequired(),
  permanentAddress: yup.string().trim().transform(emptyToUndefined).max(1000).notRequired(),
});

export type UserFormValues = yup.InferType<typeof schema>;

interface UserFormProps {
  defaultValues?: Partial<UserFormValues>;
  submitting?: boolean;
  submitLabel?: string;
  onSubmit: (values: CreateUserPayload) => void;
  onCancel: () => void;
}

const EMPTY_DEFAULTS: UserFormValues = {
  name: '',
  email: '',
  primaryMobile: '',
  secondaryMobile: undefined,
  aadhaar: undefined,
  pan: undefined,
  dateOfBirth: undefined,
  placeOfBirth: undefined,
  currentAddress: undefined,
  permanentAddress: undefined,
};

function fieldError(message?: string) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-red-600">{message}</p>;
}

const inputClass =
  'mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500';
const labelClass = 'block text-sm font-medium text-gray-700';

function UserForm({
  defaultValues,
  submitting = false,
  submitLabel = 'Save',
  onSubmit,
  onCancel,
}: UserFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: yupResolver(schema),
    defaultValues: { ...EMPTY_DEFAULTS, ...defaultValues },
  });

  const submit = handleSubmit((values) => {
    // yup transforms already converted empty strings to undefined.
    onSubmit(values as CreateUserPayload);
  });

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className={labelClass} htmlFor="name">
            Name <span className="text-red-500">*</span>
          </label>
          <input id="name" className={inputClass} {...register('name')} />
          {fieldError(errors.name?.message)}
        </div>

        <div>
          <label className={labelClass} htmlFor="email">
            Email <span className="text-red-500">*</span>
          </label>
          <input id="email" type="email" className={inputClass} {...register('email')} />
          {fieldError(errors.email?.message)}
        </div>

        <div>
          <label className={labelClass} htmlFor="primaryMobile">
            Primary Mobile <span className="text-red-500">*</span>
          </label>
          <input id="primaryMobile" className={inputClass} {...register('primaryMobile')} />
          {fieldError(errors.primaryMobile?.message)}
        </div>

        <div>
          <label className={labelClass} htmlFor="secondaryMobile">
            Secondary Mobile
          </label>
          <input id="secondaryMobile" className={inputClass} {...register('secondaryMobile')} />
          {fieldError(errors.secondaryMobile?.message)}
        </div>

        <div>
          <label className={labelClass} htmlFor="aadhaar">
            Aadhaar
          </label>
          <input id="aadhaar" className={inputClass} {...register('aadhaar')} />
          {fieldError(errors.aadhaar?.message)}
        </div>

        <div>
          <label className={labelClass} htmlFor="pan">
            PAN
          </label>
          <input id="pan" className={`${inputClass} uppercase`} {...register('pan')} />
          {fieldError(errors.pan?.message)}
        </div>

        <div>
          <label className={labelClass} htmlFor="dateOfBirth">
            Date of Birth
          </label>
          <input id="dateOfBirth" type="date" className={inputClass} {...register('dateOfBirth')} />
          {fieldError(errors.dateOfBirth?.message)}
        </div>

        <div>
          <label className={labelClass} htmlFor="placeOfBirth">
            Place of Birth
          </label>
          <input id="placeOfBirth" className={inputClass} {...register('placeOfBirth')} />
          {fieldError(errors.placeOfBirth?.message)}
        </div>
      </div>

      <div>
        <label className={labelClass} htmlFor="currentAddress">
          Current Address
        </label>
        <textarea
          id="currentAddress"
          rows={2}
          className={inputClass}
          {...register('currentAddress')}
        />
        {fieldError(errors.currentAddress?.message)}
      </div>

      <div>
        <label className={labelClass} htmlFor="permanentAddress">
          Permanent Address
        </label>
        <textarea
          id="permanentAddress"
          rows={2}
          className={inputClass}
          {...register('permanentAddress')}
        />
        {fieldError(errors.permanentAddress?.message)}
      </div>

      <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {submitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default UserForm;
