'use client';

import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { fetchAdminWebsiteVisits, type WebsiteVisitStats } from '@/lib/api';

const periods = [7, 30, 90] as const;
const numberFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 });
const chartConfig = { visitors: { label: 'Khách truy cập', color: 'hsl(var(--chart-1))' } };

function formatDate(value: string, includeYear = false) {
  const [year, month, day] = value.split('-');
  return includeYear ? `${day}/${month}/${year}` : `${day}/${month}`;
}

export default function AdminWebsiteVisitsTab({ sessionId }: { sessionId: string }) {
  const [days, setDays] = useState<(typeof periods)[number]>(30);
  const [refresh, setRefresh] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [data, setData] = useState<WebsiteVisitStats | null>(null);

  useEffect(() => {
    const request = new AbortController();
    setStatus('loading');
    fetchAdminWebsiteVisits(sessionId, days, request.signal)
      .then((result) => {
        if (request.signal.aborted) return;
        setData(result);
        setStatus('ready');
      })
      .catch(() => {
        if (!request.signal.aborted) setStatus('error');
      });
    return () => request.abort();
  }, [sessionId, days, refresh]);

  const recordedCounts = data?.by_day.flatMap((day) => day.visitors === null ? [] : [day.visitors]) ?? [];
  const todayVisitors = data?.by_day.at(-1)?.visitors ?? null;
  const average = recordedCounts.length > 0
    ? recordedCounts.reduce((sum, count) => sum + count, 0) / recordedCounts.length
    : null;

  return (
    <Card className="min-w-0">
      <CardHeader className="gap-4 p-4 sm:flex-row sm:items-start sm:justify-between sm:space-y-0 sm:p-6">
        <div className="space-y-2">
          <CardTitle className="text-xl sm:text-2xl">Lượt truy cập website</CardTitle>
          <CardDescription>
            Khách truy cập được tính một lần cho mỗi trình duyệt mỗi ngày, kể cả khách chưa đăng nhập. Ngày tính theo giờ Việt Nam.
          </CardDescription>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2" role="group" aria-label="Khoảng thời gian">
          {periods.map((period) => (
            <Button key={period} type="button" size="sm" variant={period === days ? 'default' : 'outline'} aria-pressed={period === days} onClick={() => setDays(period)}>
              {period} ngày
            </Button>
          ))}
          <Button
            type="button"
            size="icon"
            variant="outline"
            className="h-9 w-9"
            aria-label="Làm mới thống kê"
            title="Làm mới thống kê"
            onClick={() => setRefresh((value) => value + 1)}
            disabled={status === 'loading'}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-5 px-4 pb-4 sm:px-6 sm:pb-6">
        {status === 'loading' && <p className="py-14 text-center text-sm text-muted-foreground" role="status">Đang tải thống kê…</p>}
        {status === 'error' && <p className="py-14 text-center text-sm text-destructive" role="alert">Không tải được thống kê truy cập. Hãy thử làm mới.</p>}
        {status === 'ready' && data && (
          <>
            <dl className="grid grid-cols-2 gap-2 sm:gap-4">
              <div className="rounded-xl border bg-muted/30 p-3 sm:p-4">
                <dt className="text-sm text-muted-foreground">Khách hôm nay</dt>
                <dd className="mt-1 text-2xl font-semibold tabular-nums">{todayVisitors === null ? '—' : numberFormat.format(todayVisitors)}</dd>
              </div>
              <div className="rounded-xl border bg-muted/30 p-3 sm:p-4">
                <dt className="text-sm text-muted-foreground">Trung bình mỗi ngày đã ghi nhận</dt>
                <dd className="mt-1 text-2xl font-semibold tabular-nums">{average === null ? '—' : numberFormat.format(average)}</dd>
              </div>
            </dl>
            {data.first_recorded_date ? (
              <>
                <ChartContainer config={chartConfig} className="aspect-auto h-[260px] w-full sm:h-[340px]" role="group" aria-label="Biểu đồ khách truy cập theo ngày">
                  <BarChart data={data.by_day} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} accessibilityLayer>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="date" tickFormatter={(date) => formatDate(date)} minTickGap={24} tickLine={false} axisLine={false} />
                    <YAxis allowDecimals={false} width={42} tickLine={false} axisLine={false} />
                    <ChartTooltip content={<ChartTooltipContent labelFormatter={(date) => formatDate(String(date), true)} />} />
                    <Bar dataKey="visitors" fill="var(--color-visitors)" radius={[4, 4, 0, 0]} maxBarSize={32} />
                  </BarChart>
                </ChartContainer>
                <p className="text-xs text-muted-foreground">Dữ liệu bắt đầu ghi nhận từ {formatDate(data.first_recorded_date, true)}.</p>
              </>
            ) : (
              <p className="py-14 text-center text-sm text-muted-foreground" role="status">Chưa có lượt truy cập được ghi nhận.</p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
