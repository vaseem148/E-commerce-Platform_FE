import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, MapPin, SlidersHorizontal, UserRound } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useAuthStore } from '@/store/auth';
import { Skeleton, Tabs } from '@/components/ui';
import { PageHeader } from '@/components/common/PageHeader';
import { AccountNav, type AccountNavItem } from '@/components/account/AccountNav';
import { ProfileTab } from '@/components/account/ProfileTab';
import { AddressesTab } from '@/components/account/AddressesTab';
import { SecurityTab } from '@/components/account/SecurityTab';
import { PreferencesTab } from '@/components/account/PreferencesTab';

const SECTIONS: AccountNavItem[] = [
  {
    id: 'profile',
    label: 'Profile',
    description: 'Your name, phone and email',
    icon: UserRound,
  },
  {
    id: 'addresses',
    label: 'Addresses',
    description: 'Delivery address book',
    icon: MapPin,
  },
  {
    id: 'security',
    label: 'Security',
    description: 'Password and session',
    icon: Lock,
  },
  {
    id: 'preferences',
    label: 'Preferences',
    description: 'Theme and notifications',
    icon: SlidersHorizontal,
  },
];

const DEFAULT_SECTION = 'profile';

function AccountSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <div className="hidden space-y-5 lg:block">
        <Skeleton className="h-20 w-full rounded-2xl" />
        <Skeleton className="h-56 w-full rounded-2xl" />
      </div>

      <div className="space-y-5">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    </div>
  );
}

export function Account() {
  useDocumentTitle('Your account');
  const [searchParams, setSearchParams] = useSearchParams();
  const user = useAuthStore((state) => state.user);
  const reduce = useReducedMotion();

  const requested = searchParams.get('tab') ?? DEFAULT_SECTION;
  const active = SECTIONS.some((section) => section.id === requested)
    ? requested
    : DEFAULT_SECTION;

  const setActive = (id: string) => {
    const next = new URLSearchParams(searchParams);
    if (id === DEFAULT_SECTION) next.delete('tab');
    else next.set('tab', id);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="container-page py-10 md:py-14">
      <PageHeader
        title="Your account"
        description="Manage your profile, delivery addresses, password and preferences."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Account' }]}
      />

      {!user ? (
        <AccountSkeleton />
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[17rem_minmax(0,1fr)]">
          <Tabs
            className="lg:hidden"
            tabs={SECTIONS.map((section) => ({ id: section.id, label: section.label }))}
            active={active}
            onChange={setActive}
          />

          <AccountNav
            className="hidden lg:sticky lg:top-24 lg:block lg:self-start"
            user={user}
            items={SECTIONS}
            active={active}
            onChange={setActive}
          />

          <motion.div
            key={active}
            id={`panel-${active}`}
            className="min-w-0"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            {active === 'profile' && <ProfileTab />}
            {active === 'addresses' && <AddressesTab />}
            {active === 'security' && <SecurityTab />}
            {active === 'preferences' && <PreferencesTab />}
          </motion.div>
        </div>
      )}
    </div>
  );
}

export default Account;
