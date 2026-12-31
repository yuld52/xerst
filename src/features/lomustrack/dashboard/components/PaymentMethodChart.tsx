import { useState } from "react";
import { RiInformationLine } from "@remixicon/react";
import { Cell, Pie, PieChart, Sector } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import { convertAndFormatMZN } from "@/utils/format";

export interface PaymentMethodDist {
  name: string;
  value: number;
}

const PAYMENT_METHODS = [
  { name: "Pix", color: "#0b63e5" },
  { name: "Cartão", color: "#3bb4e8" },
  { name: "Boleto", color: "#f2be32" },
  { name: "Outros", color: "#ee3d61" },
] as const;

const chartConfig = PAYMENT_METHODS.reduce(
  (config, method) => ({
    ...config,
    [method.name]: { label: method.name, color: method.color },
  }),
  { value: { label: "Vendas por pagamento" } } as ChartConfig,
);

interface PaymentMethodChartProps {
  data?: PaymentMethodDist[];
}

function normalizePaymentBucket(rawName: string): (typeof PAYMENT_METHODS)[number]["name"] {
  const name = rawName.trim().toLowerCase();
  if (name === "pix") return "Pix";
  if (
    name === "cartão" ||
    name === "cartao" ||
    name === "card" ||
    name === "credit_card" ||
    name === "debit_card" ||
    name.includes("cart") ||
    name.includes("credit") ||
    name.includes("debit")
  ) {
    return "Cartão";
  }
  if (name === "boleto" || name.includes("billet")) return "Boleto";
  return "Outros";
}

export function PaymentMethodChart({ data = [] }: PaymentMethodChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const buckets = new Map<string, number>(PAYMENT_METHODS.map((m) => [m.name, 0]));
  for (const item of data) {
    const bucket = normalizePaymentBucket(item.name || "");
    buckets.set(bucket, (buckets.get(bucket) ?? 0) + (Number(item.value) || 0));
  }

  const values = PAYMENT_METHODS.map((method) => ({
    ...method,
    value: buckets.get(method.name) ?? 0,
  }));
  const total = values.reduce((sum, item) => sum + item.value, 0);
  const totalLabel = convertAndFormatMZN(total, 0);
  const totalLabelClass = totalLabel.length > 10 ? "text-xs sm:text-sm lg:text-base" : "text-sm sm:text-base lg:text-xl";

  const renderActiveShape = (props: any) => {
    const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;
    
    return (
      <g>
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius}
          outerRadius={outerRadius + 8}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
        />
      </g>
    );
  };

  return (
    <Card className="h-full min-h-[320px] lg:min-h-[360px] rounded-lg bg-white dark:bg-card border border-slate-200/80 dark:border-white/[0.08] shadow-sm flex flex-col justify-between py-0 gap-0">
      <CardHeader className="px-4 py-3 sm:px-5 sm:py-3.5 border-b border-slate-100 dark:border-white/[0.04]">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm sm:text-base font-semibold text-slate-800 dark:text-slate-100">
            Vendas por Pagamento
          </CardTitle>
          <span
            className="cursor-help text-slate-400/80 hover:text-slate-600 dark:text-slate-400/80 dark:hover:text-slate-200 transition-colors"
            title="Divisão do faturamento por método de pagamento e total do período."
          >
            <RiInformationLine
              className="size-4"
              aria-label="O card mostra a divisão do faturamento por método de pagamento e o total do período"
            />
          </span>
        </div>
      </CardHeader>
      <CardContent className="p-3 sm:p-4 flex flex-1 flex-col justify-between">
        <div className="relative flex flex-1 items-center justify-center my-auto min-h-[200px] lg:min-h-[250px]">
          {total > 0 && (
            <ChartContainer
              config={chartConfig}
              className="aspect-square h-[200px] w-[200px] sm:h-[230px] sm:w-[230px] lg:h-[250px] lg:w-[250px] mx-auto"
            >
              <PieChart>
                <Pie
                  data={values}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="58%"
                  outerRadius="82%"
                  stroke="transparent"
                  strokeWidth={0}
                  activeIndex={activeIndex ?? undefined}
                  activeShape={renderActiveShape}
                  onMouseEnter={(_, index) => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                >
                  {values.map((item) => (
                    <Cell key={item.name} fill={item.color} className="cursor-pointer" />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
          )}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
            {activeIndex !== null ? (
              <>
                <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                  {values[activeIndex].name}
                </p>
                <p className={`mt-0.5 whitespace-nowrap font-bold text-slate-900 dark:text-white tabular-nums ${totalLabelClass}`}>
                  {convertAndFormatMZN(values[activeIndex].value, 0)}
                </p>
                <p className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                  {((values[activeIndex].value / total) * 100).toFixed(1)}% do total
                </p>
              </>
            ) : (
              <>
                <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">Total</p>
                <p className={`mt-0.5 whitespace-nowrap font-bold text-slate-900 dark:text-white tabular-nums ${totalLabelClass}`}>
                  {totalLabel}
                </p>
              </>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground -mt-3 pb-2">
          {values.map((item) => (
            <div key={item.name} className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="size-2 rounded-full" style={{ backgroundColor: item.color }} />
              <span>{item.name}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
