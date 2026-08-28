import type { ComponentType } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  ListChecks,
  PackageCheck,
  Truck,
  XCircle,
  type LucideProps,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Skeleton } from '@/components/ui';
import { useReducedMotion } from '@/hooks/useMediaQuery';
import { ORDER_STATUSES, ORDER_STATUS_COLORS, ORDER_STATUS_MAP } from '@/lib/constants';
import { formatNumber } from '@/lib/format';
import type { OrderStatus, StatusBreakdownEntry } from '@/types';
import {
  ChartEmpty,
  Panel,
  Rise,
  TooltipCard,
  TooltipRow,
  useChartPalette,
  type AxisTickProps,
} from './ChartFrame';

const CHART_HEIGHT = 268;
const LABEL_WIDTH = 116;

const STATUS_ICONS: Record<OrderStatus, ComponentType<LucideProps>> = {
  pending: Clock,
  confirmed: BadgeCheck,
  packed: PackageCheck,
  shipped: Truck,
  delivered: CheckCircle2,
  cancelled: XCircle,
};

function isOrderStatus(value: string): value is OrderStatus {
  return value in ORDER_STATUS_MAP;
}

interface StatusRow {
  status: OrderStatus;
  label: string;
  count: number;
}

/* ------------------------------------------------------------------ */
/* Axis tick: icon + word, never colour alone                          */
/* ------------------------------------------------------------------ */

function StatusTick({ x = 0, y = 0, payload }: AxisTickProps) {
  const raw = String(payload?.value ?? '');
  const known = isOrderStatus(raw);
  const meta = known ? ORDER_STATUS_MAP[raw] : null;
  const Icon = known ? STATUS_ICONS[raw] : Clock;

  return (
    <g transform={`translate(${x},${y})`}>
      <Icon
        aria-hidden="true"
        x={-LABEL_WIDTH + 4}
        y={-8}
        size={16}
        color={meta?.color ?? 'currentColor'}
      />
      <text x={-LABEL_WIDTH + 26} dy="0.32em" className="fill-text text-xs font-medium">
        {meta?.label ?? raw}
      </text>
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Tooltip                                                             */
/* ------------------------------------------------------------------ */

interface StatusTooltipProps {
  active?: boolean;
  label?: string | number;
  rows: StatusRow[];
  total: number;
}

function StatusTooltip({ active, label, rows, total }: StatusTooltipProps) {
  if (!active || label === undefined || label === null) return null;

  const row = rows.find((entry) => entry.status === String(label));
  if (!row) return null;

  const share = total > 0 ? Math.round((row.count / total) * 100) : 0;

  return (
    <TooltipCard>
      <p className="mb-1.5 text-xs font-semibold text-text">{row.label}</p>
      <TooltipRow
        color={ORDER_STATUS_COLORS[row.status]}
        label="Orders"
        value={formatNumber(row.count)}
      />
      <p className="mt-1 text-[0.6875rem] text-muted">{share}% of all orders</p>
    </TooltipCard>
  );
}

/* ------------------------------------------------------------------ */
/* Skeleton                                                            */
/* ------------------------------------------------------------------ */

const SKELETON_WIDTHS = ['w-1/3', 'w-2/3', 'w-1/2', 'w-4/5', 'w-3/5', 'w-1/4'];

function StatusSkeleton() {
  return (
    <div className="flex flex-col justify-between" style={{ height: CHART_HEIGHT }}>
      {SKELETON_WIDTHS.map((width, index) => (
        <div key={index} className="flex items-center gap-3">
          <Skeleton className="h-4 w-4 shrink-0 rounded-md" />
          <Skeleton className="h-3 w-20 shrink-0" />
          <div className="flex-1">
            <Skeleton className={`h-3.5 rounded-full ${width}`} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chart                                                               */
/* ------------------------------------------------------------------ */

export interface StatusChartProps {
  breakdown: StatusBreakdownEntry[];
  loading: boolean;
}

/**
 * Order status as horizontal bars - never a pie. Every row carries an icon and
 * the status word, so the colour is reinforcement rather than the only key.
 */
export function StatusChart({ breakdown, loading }: StatusChartProps) {
  const palette = useChartPalette();
  const reducedMotion = useReducedMotion();

  const counts = new Map<string, number>(breakdown.map((entry) => [entry.status, entry.count]));

  const rows: StatusRow[] = ORDER_STATUSES.map((meta) => ({
    status: meta.value,
    label: meta.label,
    count: counts.get(meta.value) ?? 0,
  }));

  const total = rows.reduce((sum, row) => sum + row.count, 0);
  const max = rows.reduce((peak, row) => Math.max(peak, row.count), 0);
  const upperBound = max > 0 ? max * 1.28 : 1;

  return (
    <Rise index={1} className="h-full">
      <Panel
        title="Orders by status"
        description="Where every order currently sits"
        icon={<ListChecks />}
        actions={
          !loading && total > 0 ? (
            <span className="text-sm font-semibold text-text">{formatNumber(total)}</span>
          ) : undefined
        }
      >
        {loading ? (
          <StatusSkeleton />
        ) : total === 0 ? (
          <ChartEmpty
            height={CHART_HEIGHT}
            title="No orders yet"
            description="Order statuses appear here as soon as the first order comes in."
          />
        ) : (
          <>
            {/* Colour-free equivalent of the bars for screen readers. */}
            <table className="sr-only">
              <caption>Orders by status</caption>
              <thead>
                <tr>
                  <th scope="col">Status</th>
                  <th scope="col">Orders</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.status}>
                    <th scope="row">{row.label}</th>
                    <td>{formatNumber(row.count)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
              <BarChart
                data={rows}
                layout="vertical"
                margin={{ top: 4, right: 52, left: 0, bottom: 4 }}
                barSize={14}
              >
                <XAxis type="number" hide domain={[0, upperBound]} />

                <YAxis
                  type="category"
                  dataKey="status"
                  width={LABEL_WIDTH}
                  interval={0}
                  tickLine={false}
                  axisLine={false}
                  tick={<StatusTick />}
                />

                <Tooltip
                  cursor={{ fill: palette.grid, fillOpacity: 0.35 }}
                  content={<StatusTooltip rows={rows} total={total} />}
                />

                <Bar
                  dataKey="count"
                  name="Orders"
                  radius={[0, 4, 4, 0]}
                  isAnimationActive={!reducedMotion}
                >
                  {rows.map((row) => (
                    <Cell key={row.status} fill={ORDER_STATUS_COLORS[row.status]} />
                  ))}
                  <LabelList
                    dataKey="count"
                    position="right"
                    offset={10}
                    className="fill-text text-xs font-semibold"
                    formatter={(value: number) => formatNumber(value)}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </>
        )}
      </Panel>
    </Rise>
  );
}

export default StatusChart;
