import { Line, LineChart, XAxis, YAxis, Legend } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import { RiInformationLine } from "@remixicon/react";
import type { HourlySale } from "@/types/dashboard";
import { convertAndFormatMZN } from "@/utils/format";

const chartConfig = {
  revenue: { label: "Faturamento", color: "var(--chart-1)" },
  spend: { label: "Investimento", color: "var(--chart-4)" },
  profit: { label: "Lucro", color: "var(--chart-2)" },
} satisfies ChartConfig;

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-border/60 bg-card/95 backdrop-blur-md p-3 shadow-xl min-w-[190px]">
      <p className="text-xs font-medium text-muted-foreground mb-2">{label}</p>
      <div className="space-y-1.5">
        {payload.map((entry: any) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-semibold tabular-nums">
              {convertAndFormatMZN(Number(entry.value ?? 0), 0)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface HourlyComparisonChartProps {
  data?: HourlySale[];
  totalSpend?: number;
  totalRevenue?: number;
}

export function HourlyComparisonChart({
  data = [],
  totalSpend = 0,
  totalRevenue = 0,
}: HourlyComparisonChartProps) {
  const hasData = data.length > 0 && data.some((d) => d.revenue > 0 || d.sales > 0);
  const spendRatio = totalRevenue > 0 ? totalSpend / totalRevenue : 0;

  const chartData = data.map((d) => {
    const spend = Math.round(d.revenue * spendRatio * 100) / 100;
    const profit = Math.round((d.revenue - spend) * 100) / 100;
    return {
      hour: d.hour,
      revenue: d.revenue,
      spend,
      profit,
    };
  });

  return (
    <Card className="h-full min-h-[300px] rounded-lg bg-white dark:bg-card border border-slate-200/80 dark:border-white/[0.08] shadow-sm flex flex-col justify-between py-0 gap-0">
      <CardHeader className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-100 dark:border-white/[0.04]">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm sm:text-base font-semibold text-slate-800 dark:text-slate-100">
              Faturamento x Investimento x Lucro por Hora
            </CardTitle>
            <CardDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Estimativa horária (gasto rateado proporcionalmente)
            </CardDescription>
          </div>
          <span
            className="cursor-help text-slate-400/80 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            title="Estimativa: o investimento total é distribuído proporcionalmente ao faturamento de cada hora"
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
            <LineChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <XAxis dataKey="hour" tickLine={false} axisLine={false} fontSize={11} />
              <YAxis tickLine={false} axisLine={false} fontSize={11} />
              <ChartTooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line
                type="monotone"
                dataKey="revenue"
                name="Faturamento"
                stroke="var(--color-revenue)"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="spend"
                name="Investimento"
                stroke="var(--color-spend)"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="profit"
                name="Lucro"
                stroke="var(--color-profit)"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
