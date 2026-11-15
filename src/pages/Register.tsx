import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AlertTriangle, Mail, UserPlus, UserRound } from 'lucide-react';
import { getErrorMessage } from '@/lib/api';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useAuthStore } from '@/store/auth';
import { Button, Input } from '@/components/ui';
import { AuthLayout } from '@/components/account/AuthLayout';
import { PasswordInput } from '@/components/account/PasswordInput';
import { PasswordStrength } from '@/components/account/PasswordStrength';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD_LENGTH = 8;

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
  confirm?: string;
}

/** Returns the ?redirect= target only when it is a safe in-app path. */
function safeRedirect(value: string | null): string | null {
  if (!value) return null;
  if (!value.startsWith('/')) return null;
  if (value.startsWith('//') || value.startsWith('/\\')) return null;
  return value;
}

export function Register() {
  useDocumentTitle('Create your account');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const register = useAuthStore((state) => state.register);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAdmin = useAuthStore((state) => state.isAdmin);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirect = safeRedirect(searchParams.get('redirect'));

  if (isAuthenticated) {
    return <Navigate to={redirect ?? (isAdmin ? '/admin' : '/')} replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const found: RegisterErrors = {};
    if (name.trim().length < 2) found.name = 'Tell us your name (at least 2 characters).';
    if (!EMAIL_PATTERN.test(email.trim())) found.email = 'Enter a valid email address.';
    if (password.length < MIN_PASSWORD_LENGTH) {
      found.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    }
    if (confirm !== password) found.confirm = 'The two passwords do not match.';

    setErrors(found);
    setFormError('');
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const user = await register({ name: name.trim(), email: email.trim(), password });
      toast.success(`Welcome to Nexa, ${user.name.split(' ')[0]}`);
      navigate(redirect ?? (user.role === 'admin' ? '/admin' : '/'), { replace: true });
    } catch (error) {
      setFormError(getErrorMessage(error));
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      headline="Create an account in under a minute."
      blurb="One account for browsing, buying and tracking - with a wishlist that follows you across devices."
      title="Create your account"
      subtitle="It is free, and you can start shopping straight away."
      footer={
        <>
          Already have an account?{' '}
          <Link
            to={redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : '/login'}
            className="rounded font-semibold text-brand transition-colors hover:text-brand-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            Sign in instead
          </Link>
        </>
      }
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        {formError && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/8 px-3.5 py-3 text-sm text-danger"
          >
            <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
            {formError}
          </p>
        )}

        <Input
          label="Full name"
          required
          autoComplete="name"
          autoFocus
          placeholder="Aarav Sharma"
          leftIcon={<UserRound />}
          value={name}
          error={errors.name}
          disabled={submitting}
          onChange={(event) => setName(event.target.value)}
        />

        <Input
          label="Email address"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          leftIcon={<Mail />}
          value={email}
          error={errors.email}
          disabled={submitting}
          onChange={(event) => setEmail(event.target.value)}
        />

        <div>
          <PasswordInput
            label="Password"
            required
            autoComplete="new-password"
            placeholder="At least 8 characters"
            toggleLabel="password"
            value={password}
            error={errors.password}
            disabled={submitting}
            onChange={(event) => setPassword(event.target.value)}
          />
          <PasswordStrength value={password} />
        </div>

        <PasswordInput
          label="Confirm password"
          required
          autoComplete="new-password"
          placeholder="Type it once more"
          toggleLabel="password confirmation"
          value={confirm}
          error={errors.confirm}
          disabled={submitting}
          onChange={(event) => setConfirm(event.target.value)}
        />

        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={submitting}
          leftIcon={<UserPlus className="h-4 w-4" />}
        >
          Create account
        </Button>

        <p className="text-center text-xs leading-relaxed text-muted">
          By creating an account you agree to our terms of service and privacy policy.
        </p>
      </form>
    </AuthLayout>
  );
}

export default Register;
