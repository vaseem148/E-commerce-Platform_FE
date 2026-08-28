import { useEffect, useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { AlertTriangle, CalendarDays, Mail, ShieldCheck } from 'lucide-react';
import { api, getErrorMessage } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { initials } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';
import { Badge, Button, Card, CardBody, Input } from '@/components/ui';
import type { UpdateProfilePayload, User } from '@/types';

interface ProfileErrors {
  name?: string;
  phone?: string;
}

function validate(name: string, phone: string): ProfileErrors {
  const errors: ProfileErrors = {};

  if (name.trim().length < 2) {
    errors.name = 'Your name needs at least 2 characters.';
  }
  if (phone.trim() && !/^[+\d][\d\s-]{7,19}$/.test(phone.trim())) {
    errors.phone = 'Enter a valid phone number, or leave it blank.';
  }

  return errors;
}

/** Editable profile: avatar, name and phone. Email and role are read-only. */
export function ProfileTab() {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [formError, setFormError] = useState('');

  const userId = user?.id;

  // Re-seed the form when the session hydrates or the account changes.
  useEffect(() => {
    setName(user?.name ?? '');
    setPhone(user?.phone ?? '');
    setErrors({});
    setFormError('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const mutation = useMutation<User, unknown, UpdateProfilePayload>({
    mutationFn: async (payload) => {
      const { data } = await api.patch<User>('/auth/me', payload);
      return data;
    },
    onSuccess: (data) => {
      setUser(data);
      setFormError('');
      toast.success('Profile updated');
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  });

  if (!user) return null;

  const dirty = name.trim() !== user.name || phone.trim() !== (user.phone ?? '');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate(name, phone);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    mutation.mutate({ name: name.trim(), phone: phone.trim() });
  };

  const handleReset = () => {
    setName(user.name);
    setPhone(user.phone ?? '');
    setErrors({});
    setFormError('');
  };

  return (
    <section aria-labelledby="profile-heading" className="space-y-6">
      <div>
        <h2 id="profile-heading" className="font-display text-xl font-bold text-text">
          Profile
        </h2>
        <p className="mt-1 text-sm text-muted">
          How your name appears on orders and reviews across Nexa.
        </p>
      </div>

      <Card>
        <CardBody className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <span
            aria-hidden="true"
            className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-brand-gradient font-display text-2xl font-bold text-white shadow-soft"
          >
            {initials(user.name)}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="truncate font-display text-lg font-semibold text-text">{user.name}</h3>
              {user.role === 'admin' && (
                <Badge variant="brand">
                  <ShieldCheck aria-hidden="true" />
                  Admin
                </Badge>
              )}
            </div>

            <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1.5 text-sm text-muted">
              <div className="flex items-center gap-1.5">
                <dt className="sr-only">Email</dt>
                <Mail aria-hidden="true" className="h-4 w-4" />
                <dd className="truncate">{user.email}</dd>
              </div>
              <div className="flex items-center gap-1.5">
                <dt className="sr-only">Member since</dt>
                <CalendarDays aria-hidden="true" className="h-4 w-4" />
                <dd>Member since {formatDate(user.created_at)}</dd>
              </div>
            </dl>
          </div>
        </CardBody>
      </Card>

      <Card>
        <form noValidate onSubmit={handleSubmit}>
          <CardBody className="space-y-5">
            {formError && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/8 px-3.5 py-3 text-sm text-danger"
              >
                <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                {formError}
              </p>
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Input
                label="Full name"
                required
                autoComplete="name"
                value={name}
                error={errors.name}
                disabled={mutation.isPending}
                onChange={(event) => setName(event.target.value)}
              />

              <Input
                label="Phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="98765 43210"
                hint="Used only for delivery updates."
                value={phone}
                error={errors.phone}
                disabled={mutation.isPending}
                onChange={(event) => setPhone(event.target.value)}
              />

              <div className="sm:col-span-2">
                <Input
                  label="Email address"
                  type="email"
                  value={user.email}
                  readOnly
                  disabled
                  hint="Your email is the key to your account and cannot be changed here."
                />
              </div>
            </div>
          </CardBody>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border px-5 py-4 sm:px-6">
            <Button
              type="button"
              variant="ghost"
              onClick={handleReset}
              disabled={!dirty || mutation.isPending}
            >
              Reset
            </Button>
            <Button type="submit" loading={mutation.isPending} disabled={!dirty}>
              Save changes
            </Button>
          </div>
        </form>
      </Card>
    </section>
  );
}

export default ProfileTab;
