import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchTransactions } from "@/services/sales";
import type { DashboardFilters } from "@/hooks/use-dashboard";
import { parseProductFilterValue } from "@/utils/product-filter";

interface ProductSaleRow {
  name: string;
  sales: number;
}

function MiniProgressRing({ percent }: { percent: number }) {
  const radius = 6.5;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(Math.max(percent, 0), 100);
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <svg className="size-4 -rotate-90 shrink-0" viewBox="0 0 18 18" aria-hidden="true">
      <circle
        cx="9"
        cy="9"
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        className="text-muted-foreground/20"
      />
      <circle
        cx="9"
        cy="9"
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        className="text-foreground/90"
      />
    </svg>
  );
}

interface SalesByProductCardProps {
  filters?: DashboardFilters;
}

export function SalesByProductCard({ filters }: SalesByProductCardProps) {
  const [rows, setRows] = useState<ProductSaleRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const pf = filters?.product ? parseProductFilterValue(filters.product) : {};
    fetchTransactions({
      preset: filters?.datePreset || "today",
      start_date: filters?.datePreset === "custom" ? filters.dateStart : undefined,
      end_date: filters?.datePreset === "custom" ? filters.dateEnd : undefined,
      status: "approved",
      platform: filters?.platform !== "all" ? filters?.platform : undefined,
      product_id: pf.product_id,
      upsell_id: pf.upsell_id,
      account_slug: filters?.accountSlug !== "all" ? filters?.accountSlug : undefined,
      per_page: 200,
    })
      .then((res) => {
        if (cancelled) return;
        const counts = new Map<string, number>();
        for (const item of res.items ?? []) {
          const name = item.product_name?.trim() || "Produto sem nome";
          counts.set(name, (counts.get(name) ?? 0) + 1);
        }
        const sorted = Array.from(counts.entries())
          .map(([name, sales]) => ({ name, sales }))
          .sort((a, b) => b.sales - a.sales);
        setRows(sorted);
      })
      .catch(() => {
        if (!cancelled) setRows([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [filters]);

  const totalSales = rows.reduce((sum, r) => sum + r.sales, 0);

  return (
    <Card className="flex h-full w-full flex-col border-border/50 overflow-hidden">
      <CardHeader className="pb-2 pt-3.5 px-4 shrink-0">
        <CardTitle className="text-sm font-semibold">Vendas / Produto</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 min-h-0 overflow-y-auto px-4 pb-3">
        {loading ? (
          <div className="space-y-2.5 pt-1">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-5 w-full" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs text-muted-foreground py-8">
            Sem vendas por produto no período
          </div>
        ) : (
          <div className="space-y-2.5">
            {rows.map((row) => {
              const pct = totalSales > 0 ? (row.sales / totalSales) * 100 : 0;
              return (
                <div
                  key={row.name}
                  className="flex items-center justify-between gap-2 text-xs sm:text-[13px]"
                >
                  <span className="truncate font-medium text-foreground">{row.name}</span>
                  <div className="flex items-center gap-3 shrink-0 tabular-nums">
                    <span className="text-muted-foreground font-medium">{row.sales}</span>
                    <MiniProgressRing percent={pct} />
                    <span className="w-11 text-right text-muted-foreground">
                      {pct.toFixed(1)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
