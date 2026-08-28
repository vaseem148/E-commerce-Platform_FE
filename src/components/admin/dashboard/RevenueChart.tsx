import { useId, useMemo } from 'react';
import { LineChart as LineChartIcon } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Skeleton } from '@/components/ui';
import { useIsMobile, useReducedMotion } from '@/hooks/useMediaQuery';
import {
  formatCompactPrice,
  formatDate,
  formatDayMonth,
  formatNumber,
  formatPrice,
} from '@/lib/format';
import type { RevenuePoint } from '@/types';
import {
  ChartEmpty,
  Panel,
  Rise,
  TooltipCard,
  TooltipRow,
  axisTick,
  useChartPalette,
} from './ChartFrame';

const AREA_HEIGHT = 280;
const BARS_HEIGHT = 116;
const AXIS_WIDTH = 78;

/* ------------------------------------------------------------------ */
/* Tooltip                                                             */
/* ------------------------------------------------------------------ */

interface SeriesTooltipProps {
  /** Injected by Recharts when it clones this element. */
  active?: boolean;
  label?: string | number;
  points: RevenuePoint[];
  revenueColor: string;
  ordersColor: string;
}

/**
 * Both plots share one tooltip: the day, the money it made and how many orders
 * produced it, so hovering either chart answers the same question.
 */
function SeriesTooltip({ active, label, points, revenueColor, ordersColor }: SeriesTooltipProps) {
  if (!active || label === undefined || label === null) return null;

  const point = points.find((entry) => entry.date === String(label));
  if (!point) return null;

  return (
    <TooltipCard>
      <p className="mb-1.5 text-xs font-semibold text-text">{formatDate(point.date)}</p>
      <div className="space-y-1">
        <TooltipRow color={revenueColor} label="Revenue" value={formatPrice(point.revenue)} />
        <TooltipRow color={ordersColor} label="Orders" value={formatNumber(point.orders)} />
      </div>
    </TooltipCard>
  );
}

/* ------------------------------------------------------------------ */
/* Skeleton                                                            */
/* ------------------------------------------------------------------ */

const SKELETON_STEPS = [38, 54, 45, 62, 55, 73, 64, 81, 70, 88, 77, 95];

function RevenueSkeleton() {
  return (
    <div className="space-y-5">
      <div className="flex gap-3">
        <div className="hidden w-[62px] shrink-0 flex-col justify-between py-1 sm:flex">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-3 w-full" />
          ))}
        </div>

        <div
          aria-hidden="true"
          className="flex flex-1 items-end gap-1.5"
          style={{ height: AREA_HEIGHT }}
        >
          {SKELETON_STEPS.map((step, index) => (
            <div key={index} className="flex-1" style={{ height: `${step}%` }}>
              <Skeleton className="h-full w-full rounded-lg" />
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-between gap-2 sm:pl-[74px]">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-3 w-10" />
        ))}
      </div>

      <div className="border-t border-border pt-5">
        <Skeleton className="mb-3 h-3 w-28" />
        <div
          aria-hidden="true"
          className="flex items-end gap-1.5 sm:pl-[74px]"
          style={{ height: BARS_HEIGHT }}
        >
          {SKELETON_STEPS.map((step, index) => (
            <div key={index} className="flex-1" style={{ height: `${Math.max(22, 100 - step)}%` }}>
              <Skeleton className="h-full w-full rounded-md" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chart                                                               */
/* ------------------------------------------------------------------ */

export interface RevenueChartProps {
  series: RevenuePoint[];
  loading: boolean;
  days: number;
}

/**
 * One measure per plot: revenue as an area chart, order count as a second,
 * smaller bar chart underneath. Never two y-scales on the same plot.
 */
export function RevenueChart({ series, loading, days }: RevenueChartProps) {
  const palette = useChartPalette();
  const isMobile = useIsMobile();
  const reducedMotion = useReducedMotion();
  const rawId = useId();
  const gradientId = `revenue-fill-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;

  const revenueColor = palette.series[0] ?? palette.axis;
  const ordersColor = palette.series[1] ?? palette.axis;

  const total = useMemo(() => series.reduce((sum, point) => sum + point.revenue, 0), [series]);

  const isEmpty =
    series.length === 0 || series.every((point) => point.revenue === 0 && point.orders === 0);

  /* Thin the date labels so they never collide on a narrow viewport. */
  const tickInterval = Math.max(0, Math.ceil(series.length / (isMobile ? 4 : 9)) - 1);

  return (
    <Rise>
      <Panel
        title="Revenue"
        description={`Daily net revenue across the last ${days} days`}
        icon={<LineChartIcon />}
        actions={
          !loading && !isEmpty ? (
            <div className="text-right">
              <p className="text-[0.6875rem] uppercase tracking-wide text-muted">Total</p>
              <p className="text-sm font-semibold text-text">{formatPrice(total)}</p>
            </div>
          ) : undefined
        }
      >
        {loading ? (
          <RevenueSkeleton />
        ) : isEmpty ? (
          <ChartEmpty
            height={AREA_HEIGHT}
            title="No revenue in this window"
            description="Nothing sold in the selected range. Try a longer reporting window."
          />
        ) : (
          <div className="space-y-5">
            {/* Colour-free equivalent of both plots for screen readers. */}
            <table className="sr-only">
              <caption>{`Daily revenue and order count for the last ${days} days`}</caption>
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Revenue</th>
                  <th scope="col">Orders</th>
                </tr>
              </thead>
              <tbody>
                {series.map((point) => (
                  <tr key={point.date}>
                    <th scope="row">{formatDate(point.date)}</th>
                    <td>{formatPrice(point.revenue)}</td>
                    <td>{formatNumber(point.orders)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <ResponsiveContainer width="100%" height={AREA_HEIGHT}>
              <AreaChart data={series} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={revenueColor} stopOpacity={0.28} />
                    <stop offset="100%" stopColor={revenueColor} stopOpacity={0.02} />
                  </linearGradient>
                </defs>

                <CartesianGrid vertical={false} stroke={palette.grid} />

                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                  interval={tickInterval}
                  minTickGap={16}
                  tick={axisTick(palette)}
                  tickFormatter={(value: string) => formatDayMonth(value)}
                />

                <YAxis
                  width={AXIS_WIDTH}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tick={axisTick(palette)}
                  tickFormatter={(value: number) => formatCompactPrice(value)}
                />

                <Tooltip
                  cursor={{ stroke: palette.grid, strokeWidth: 1 }}
                  content={
                    <SeriesTooltip
                      points={series}
                      revenueColor={revenueColor}
                      ordersColor={ordersColor}
                    />
                  }
                />

                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke={revenueColor}
                  strokeWidth={2}
                  fill={`url(#${gradientId})`}
                  fillOpacity={1}
                  dot={false}
                  activeDot={{
                    r: 4,
                    fill: revenueColor,
                    stroke: palette.tooltipBg,
                    strokeWidth: 2,
                  }}
                  isAnimationActive={!reducedMotion}
                />
              </AreaChart>
            </ResponsiveContainer>

            <div className="border-t border-border pt-4">
              <h4 className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
                Orders per day
              </h4>

              <ResponsiveContainer width="100%" height={BARS_HEIGHT}>
                <BarChart data={series} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke={palette.grid} />

                  <XAxis dataKey="date" hide />

                  <YAxis
                    width={AXIS_WIDTH}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    tickCount={3}
                    allowDecimals={false}
                    tick={axisTick(palette)}
                    tickFormatter={(value: number) => formatNumber(value)}
                  />

                  <Tooltip
                    cursor={{ fill: palette.grid, fillOpacity: 0.4 }}
                    content={
                      <SeriesTooltip
                        points={series}
                        revenueColor={revenueColor}
                        ordersColor={ordersColor}
                      />
                    }
                  />

                  <Bar
                    dataKey="orders"
                    name="Orders"
                    fill={ordersColor}
                    radius={[3, 3, 0, 0]}
                    maxBarSize={18}
                    isAnimationActive={!reducedMotion}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </Panel>
    </Rise>
  );
}

export default RevenueChart;
