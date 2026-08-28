import { useState } from 'react';
import toast from 'react-hot-toast';
import { Moon, Sun } from 'lucide-react';
import { readStorage, writeStorage } from '@/lib/utils';
import { useUIStore } from '@/store/ui';
import { Card, CardBody, CardHeader, CardTitle, Switch } from '@/components/ui';

const PREFERENCES_KEY = 'nexa-preferences';

interface NotificationPreferences {
  orderUpdates: boolean;
  deliveryAlerts: boolean;
  priceDrops: boolean;
  promotions: boolean;
}

const DEFAULT_PREFERENCES: NotificationPreferences = {
  orderUpdates: true,
  deliveryAlerts: true,
  priceDrops: false,
  promotions: false,
};

const NOTIFICATION_FIELDS: {
  key: keyof NotificationPreferences;
  label: string;
  description: string;
}[] = [
  {
    key: 'orderUpdates',
    label: 'Order updates',
    description: 'Confirmations, packing and dispatch notices for every order.',
  },
  {
    key: 'deliveryAlerts',
    label: 'Delivery alerts',
    description: 'A nudge the morning your parcel is out for delivery.',
  },
  {
    key: 'priceDrops',
    label: 'Price drops',
    description: 'Tell me when something on my wishlist gets cheaper.',
  },
  {
    key: 'promotions',
    label: 'Offers and campaigns',
    description: 'Seasonal sales, coupon drops and new arrivals.',
  },
];

function loadPreferences(): NotificationPreferences {
  const raw = readStorage(PREFERENCES_KEY);
  if (!raw) return DEFAULT_PREFERENCES;

  try {
    const parsed = JSON.parse(raw) as Partial<NotificationPreferences>;
    return { ...DEFAULT_PREFERENCES, ...parsed };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

/** Appearance and notification preferences, persisted locally. */
export function PreferencesTab() {
  const theme = useUIStore((state) => state.theme);
  const toggleTheme = useUIStore((state) => state.toggleTheme);

  const [preferences, setPreferences] = useState<NotificationPreferences>(loadPreferences);

  const update = (key: keyof NotificationPreferences, value: boolean) => {
    const nextPreferences = { ...preferences, [key]: value };
    setPreferences(nextPreferences);
    writeStorage(PREFERENCES_KEY, JSON.stringify(nextPreferences));
    toast.success('Preferences saved');
  };

  const isDark = theme === 'dark';

  return (
    <section aria-labelledby="preferences-heading" className="space-y-6">
      <div>
        <h2 id="preferences-heading" className="font-display text-xl font-bold text-text">
          Preferences
        </h2>
        <p className="mt-1 text-sm text-muted">
          Appearance and notification settings, remembered on this device.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <p className="text-sm text-muted">Pick the theme that is easiest on your eyes.</p>
        </CardHeader>

        <CardBody>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span
                aria-hidden="true"
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-2 text-brand"
              >
                {isDark ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
              </span>
              <span>
                <span className="block font-medium text-text">Dark mode</span>
                <span className="mt-0.5 block text-sm text-muted">
                  Currently using the {isDark ? 'dark' : 'light'} theme.
                </span>
              </span>
            </div>

            <Switch
              checked={isDark}
              onChange={() => toggleTheme()}
              label="Dark mode"
              className="[&>span]:sr-only"
            />
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <p className="text-sm text-muted">
            Choose what Nexa may email you about. Order receipts are always sent.
          </p>
        </CardHeader>

        <CardBody className="divide-y divide-border">
          {NOTIFICATION_FIELDS.map((field) => (
            <div
              key={field.key}
              className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
            >
              <div className="min-w-0 max-w-md">
                <p className="font-medium text-text">{field.label}</p>
                <p className="mt-0.5 text-sm text-muted">{field.description}</p>
              </div>

              <Switch
                checked={preferences[field.key]}
                onChange={(value) => update(field.key, value)}
                label={field.label}
                className="[&>span]:sr-only"
              />
            </div>
          ))}
        </CardBody>
      </Card>
    </section>
  );
}

export default PreferencesTab;
