import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AlertTriangle, KeyRound, LogOut, ShieldCheck } from 'lucide-react';
import { api, getErrorMessage } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { Button, Card, CardBody, CardHeader, CardTitle } from '@/components/ui';
import { PasswordInput } from './PasswordInput';
import { PasswordStrength } from './PasswordStrength';
import type { ChangePasswordPayload, MessageResponse } from '@/types';

interface PasswordErrors {
  current?: string;
  next?: string;
  confirm?: string;
}

const TIPS = [
  'At least 8 characters, with a mix of letters, numbers and a symbol.',
  'Never reuse the password you use for email or banking.',
  'A passphrase of three unrelated words is easy to recall and hard to guess.',
];

/** Change password, plus a way to end the current session. */
export function SecurityTab() {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);

  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<PasswordErrors>({});
  const [formError, setFormError] = useState('');

  const mutation = useMutation<MessageResponse, unknown, ChangePasswordPayload>({
    mutationFn: async (payload) => {
      const { data } = await api.post<MessageResponse>('/auth/change-password', payload);
      return data;
    },
    onSuccess: (data) => {
      setCurrent('');
      setNext('');
      setConfirm('');
      setErrors({});
      setFormError('');
      toast.success(data.detail || 'Password updated');
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const found: PasswordErrors = {};
    if (!current) found.current = 'Enter your current password.';
    if (next.length < 8) found.next = 'Your new password needs at least 8 characters.';
    else if (next === current) found.next = 'Choose a password different from the current one.';
    if (confirm !== next) found.confirm = 'The two passwords do not match.';

    setErrors(found);
    setFormError('');
    if (Object.keys(found).length > 0) return;

    mutation.mutate({ current_password: current, new_password: next });
  };

  const handleSignOut = () => {
    logout();
    toast.success('Signed out');
    navigate('/', { replace: true });
  };

  return (
    <section aria-labelledby="security-heading" className="space-y-6">
      <div>
        <h2 id="security-heading" className="font-display text-xl font-bold text-text">
          Security
        </h2>
        <p className="mt-1 text-sm text-muted">
          Update your password and manage this device&apos;s session.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound aria-hidden="true" className="h-4 w-4 text-brand" />
            Change password
          </CardTitle>
          <p className="text-sm text-muted">
            You will stay signed in on this device after the change.
          </p>
        </CardHeader>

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

            <div className="max-w-md">
              <PasswordInput
                label="Current password"
                required
                autoComplete="current-password"
                toggleLabel="current password"
                value={current}
                error={errors.current}
                disabled={mutation.isPending}
                onChange={(event) => setCurrent(event.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <PasswordInput
                  label="New password"
                  required
                  autoComplete="new-password"
                  toggleLabel="new password"
                  value={next}
                  error={errors.next}
                  disabled={mutation.isPending}
                  onChange={(event) => setNext(event.target.value)}
                />
                <PasswordStrength value={next} />
              </div>

              <PasswordInput
                label="Confirm new password"
                required
                autoComplete="new-password"
                toggleLabel="password confirmation"
                value={confirm}
                error={errors.confirm}
                disabled={mutation.isPending}
                onChange={(event) => setConfirm(event.target.value)}
              />
            </div>

            <ul className="space-y-2 rounded-xl border border-border bg-surface-2 px-4 py-3.5">
              {TIPS.map((tip) => (
                <li key={tip} className="flex items-start gap-2 text-sm text-muted">
                  <ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  {tip}
                </li>
              ))}
            </ul>
          </CardBody>

          <div className="flex justify-end border-t border-border px-5 py-4 sm:px-6">
            <Button type="submit" loading={mutation.isPending}>
              Update password
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <CardBody className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-text">Sign out</h3>
            <p className="mt-1 text-sm text-muted">
              End your session on this device. Your cart and wishlist stay safe.
            </p>
          </div>

          <Button
            variant="outline"
            onClick={handleSignOut}
            leftIcon={<LogOut className="h-4 w-4" />}
          >
            Sign out
          </Button>
        </CardBody>
      </Card>
    </section>
  );
}

export default SecurityTab;
