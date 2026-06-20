import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { userApi } from '../services/api';
import UserForm, { type UserFormValues } from '../components/UserForm';
import type { CreateUserPayload, User } from '../types/user.types';

interface UserFormPageProps {
  mode: 'create' | 'edit';
}

/** Map a fetched user into form-friendly default values. */
function userToFormValues(user: User): Partial<UserFormValues> {
  return {
    name: user.name,
    email: user.email,
    primaryMobile: user.primaryMobile,
    secondaryMobile: user.secondaryMobile ?? undefined,
    aadhaar: user.aadhaar ?? undefined,
    pan: user.pan ?? undefined,
    dateOfBirth: user.dateOfBirth ? user.dateOfBirth.slice(0, 10) : undefined,
    placeOfBirth: user.placeOfBirth ?? undefined,
    currentAddress: user.currentAddress ?? undefined,
    permanentAddress: user.permanentAddress ?? undefined,
  };
}

function UserFormPage({ mode }: UserFormPageProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const isEdit = mode === 'edit';
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [defaults, setDefaults] = useState<Partial<UserFormValues>>();

  useEffect(() => {
    if (!isEdit || !id) return;
    let active = true;
    setLoading(true);
    userApi
      .getById(id)
      .then((user) => {
        if (active) setDefaults(userToFormValues(user));
      })
      .catch((err) => {
        toast.error(err instanceof Error ? err.message : 'Failed to load user');
        navigate('/');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isEdit, id, navigate]);

  const handleSubmit = async (values: CreateUserPayload) => {
    setSubmitting(true);
    try {
      if (isEdit && id) {
        await userApi.update(id, values);
        toast.success('User updated successfully');
      } else {
        await userApi.create(values);
        toast.success('User created successfully');
      }
      navigate('/');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save user');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">
          {isEdit ? 'Edit User' : 'Add User'}
        </h1>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-10 animate-pulse rounded bg-gray-100" />
            ))}
          </div>
        ) : (
          <UserForm
            defaultValues={defaults}
            submitting={submitting}
            submitLabel={isEdit ? 'Update User' : 'Create User'}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/')}
          />
        )}
      </div>
    </div>
  );
}

export default UserFormPage;
