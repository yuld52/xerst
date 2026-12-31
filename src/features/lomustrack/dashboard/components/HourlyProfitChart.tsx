import { Bar, BarChart, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import { RiInformationLine, RiLineChartLine } from "@remixicon/react";
import type { HourlySale } from "@/types/dashboard";
import { convertAndFormatMZN } from "@/utils/format";

const chartConfig = {
  profit: { label: "Lucro", color: "var(--chart-1)" },
} satisfies ChartConfig;

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const profit = Number(payload[0]?.value ?? 0);

  return (
    <div className="rounded-xl border border-border/60 bg-card/95 backdrop-blur-md p-3 shadow-xl min-w-[170px]">
      <p className="text-xs font-medium text-muted-foreground mb-2">{label}</p>
      <div className="flex items-center gap-2.5">
        <div
          className="flex size-7 items-center justify-center rounded-full"
          style={{ backgroundColor: "color-mix(in oklch, var(--chart-1), transparent 85%)" }}
        >
          <RiLineChartLine className="size-3.5" style={{ color: "var(--chart-1)" }} />
        </div>
        <div className="flex flex-1 items-center justify-between gap-4">
          <span className="text-xs text-muted-foreground">Lucro</span>
          <span className="text-sm font-semibold tabular-nums">
            {convertAndFormatMZN(profit, 0)}
          </span>
        </div>
      </div>
    </div>
  );
}

interface HourlyProfitChartProps {
  data?: HourlySale[];
  totalSpend?: number;
  totalRevenue?: number;
}

export function HourlyProfitChart({
  data = [],
  totalSpend = 0,
  totalRevenue = 0,
}: HourlyProfitChartProps) {
  const hasData = data.length > 0 && data.some((d) => d.revenue > 0 || d.sales > 0);
  const spendRatio = totalRevenue > 0 ? totalSpend / totalRevenue : 0;

  const chartData = data.map((d) => ({
    hour: d.hour,
    profit: Math.round((d.revenue - d.revenue * spendRatio) * 100) / 100,
  }));

  return (
    <Card className="h-full min-h-[300px] rounded-lg bg-white dark:bg-card border border-slate-200/80 dark:border-white/[0.08] shadow-sm flex flex-col justify-between py-0 gap-0">
      <CardHeader className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-100 dark:border-white/[0.04]">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm sm:text-base font-semibold text-slate-800 dark:text-slate-100">
              Lucro / Horário
            </CardTitle>
            <CardDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Estimativa por hora (gasto rateado proporcionalmente)
            </CardDescription>
          </div>
          <span
            className="cursor-help text-slate-400/80 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            title="Estimativa: o investimento em anúncios é distribuído proporcionalmente ao faturamento de cada hora"
          >
            <RiInformationLine className="size-4 shrink-0" />
          </span>
        </div>
      </CardHeader>
      <CardContent className="p-2 sm:p-4 flex-1 flex flex-col justify-end">
        {!hasData ? (
          <div className="flex h-[220px] items-center justify-center text-xs text-muted-foreground">
            Sem dados no período
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="h-[220px] w-full">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <XAxis dataKey="hour" tickLine={false} axisLine={false} fontSize={11} />
              <YAxis tickLine={false} axisLine={false} fontSize={11} />
              <ChartTooltip content={<CustomTooltip />} />
              <Bar dataKey="profit" fill="var(--color-profit)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
