import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AlertTriangle, LogIn, Mail, ShieldCheck, Sparkles, UserRound } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { getErrorMessage } from '@/lib/api';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { DEMO_CREDENTIALS } from '@/lib/constants';
import { useAuthStore } from '@/store/auth';
import { Button, Card, CardBody, Input } from '@/components/ui';
import { AuthLayout } from '@/components/account/AuthLayout';
import { PasswordInput } from '@/components/account/PasswordInput';
import type { LoginPayload, UserRole } from '@/types';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface DemoAccount {
  id: 'admin' | 'user';
  label: string;
  description: string;
  icon: LucideIcon;
  credentials: LoginPayload;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: 'user',
    label: 'Customer account',
    description: 'Shop, cart, orders and wishlist',
    icon: UserRound,
    credentials: DEMO_CREDENTIALS.user,
  },
  {
    id: 'admin',
    label: 'Admin account',
    description: 'Dashboard, catalogue and orders',
    icon: ShieldCheck,
    credentials: DEMO_CREDENTIALS.admin,
  },
];

interface LoginErrors {
  email?: string;
  password?: string;
}

/** Returns the ?redirect= target only when it is a safe in-app path. */
function safeRedirect(value: string | null): string | null {
  if (!value) return null;
  if (!value.startsWith('/')) return null;
  if (value.startsWith('//') || value.startsWith('/\\')) return null;
  return value;
}

export function Login() {
  useDocumentTitle('Sign in');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const login = useAuthStore((state) => state.login);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAdmin = useAuthStore((state) => state.isAdmin);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<LoginErrors>({});
  const [formError, setFormError] = useState('');
  const [pending, setPending] = useState<'form' | 'admin' | 'user' | null>(null);

  const redirect = safeRedirect(searchParams.get('redirect'));

  const destinationFor = (role: UserRole): string =>
    redirect ?? (role === 'admin' ? '/admin' : '/');

  if (isAuthenticated) {
    return <Navigate to={redirect ?? (isAdmin ? '/admin' : '/')} replace />;
  }

  const signIn = async (credentials: LoginPayload, source: 'form' | 'admin' | 'user') => {
    setPending(source);
    setFormError('');

    try {
      const user = await login(credentials);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}`);
      navigate(destinationFor(user.role), { replace: true });
    } catch (error) {
      setFormError(getErrorMessage(error));
      setPending(null);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const found: LoginErrors = {};
    if (!EMAIL_PATTERN.test(email.trim())) found.email = 'Enter a valid email address.';
    if (!password) found.password = 'Enter your password.';

    setErrors(found);
    if (Object.keys(found).length > 0) return;

    void signIn({ email: email.trim(), password }, 'form');
  };

  const handleDemoAccount = (account: DemoAccount) => {
    setEmail(account.credentials.email);
    setPassword(account.credentials.password);
    setErrors({});
    void signIn(account.credentials, account.id);
  };

  const busy = pending !== null;

  return (
    <AuthLayout
      headline="Welcome back to the good stuff."
      blurb="Pick up where you left off - your cart, wishlist and order tracking are exactly as you left them."
      title="Sign in"
      subtitle="Use your Nexa account to continue."
      footer={
        <>
          New to Nexa?{' '}
          <Link
            to={redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : '/register'}
            className="rounded font-semibold text-brand transition-colors hover:text-brand-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          >
            Create an account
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
          label="Email address"
          type="email"
          required
          autoComplete="email"
          autoFocus
          placeholder="you@example.com"
          leftIcon={<Mail />}
          value={email}
          error={errors.email}
          disabled={busy}
          onChange={(event) => setEmail(event.target.value)}
        />

        <PasswordInput
          label="Password"
          required
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          error={errors.password}
          disabled={busy}
          onChange={(event) => setPassword(event.target.value)}
        />

        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={pending === 'form'}
          disabled={busy && pending !== 'form'}
          leftIcon={<LogIn className="h-4 w-4" />}
        >
          Sign in
        </Button>
      </form>

      <Card className="mt-7 border-dashed bg-surface-2/60 shadow-none">
        <CardBody className="p-5">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/16 text-accent"
            >
              <Sparkles className="h-4 w-4" />
            </span>

            <div className="min-w-0">
              <h2 className="font-display text-sm font-bold text-text">Try the demo</h2>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">
                One click fills the form and signs you straight in - no signup needed.
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {DEMO_ACCOUNTS.map((account) => (
              <Button
                key={account.id}
                variant="secondary"
                fullWidth
                className="h-auto justify-start py-2.5"
                loading={pending === account.id}
                disabled={busy && pending !== account.id}
                onClick={() => handleDemoAccount(account)}
                leftIcon={<account.icon className="h-4 w-4 shrink-0 text-brand" />}
              >
                <span className="flex min-w-0 flex-col items-start text-left">
                  <span className="text-sm font-semibold text-text">{account.label}</span>
                  <span className="text-xs font-normal text-muted">{account.description}</span>
                  <span className="mt-0.5 truncate text-[0.6875rem] font-normal text-muted/80">
                    {account.credentials.email} &middot; {account.credentials.password}
                  </span>
                </span>
              </Button>
            ))}
          </div>
        </CardBody>
      </Card>
    </AuthLayout>
  );
}

export default Login;
