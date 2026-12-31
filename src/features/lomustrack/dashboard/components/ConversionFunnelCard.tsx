import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchFunnelData } from "@/services/funnel";
import type { DashboardFilters } from "@/hooks/use-dashboard";
import { parseProductFilterValue } from "@/utils/product-filter";

interface FunnelStep {
  label: string;
  value: number;
  pct: number;
}

interface ConversionFunnelCardProps {
  filters?: DashboardFilters;
}

const DEFAULT_STEPS: FunnelStep[] = [
  { label: "Cliques", value: 0, pct: 0 },
  { label: "Vis. Página", value: 0, pct: 0 },
  { label: "ICs", value: 0, pct: 0 },
  { label: "Vendas Inic.", value: 0, pct: 0 },
  { label: "Vendas Apr.", value: 0, pct: 0 },
];

function formatFunnelPct(pct: number, value: number): string {
  if (value <= 0 || pct <= 0) return "0%";
  if (pct >= 1) return `${Math.round(pct)}%`;
  if (pct >= 0.1) return `${pct.toFixed(1).replace(".", ",")}%`;
  return `${pct.toFixed(2).replace(".", ",")}%`;
}

export function ConversionFunnelCard({ filters }: ConversionFunnelCardProps) {
  const [steps, setSteps] = useState<FunnelStep[]>(DEFAULT_STEPS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchFunnelData(
      filters?.datePreset || "today",
      filters?.datePreset === "custom" ? filters.dateStart : undefined,
      filters?.datePreset === "custom" ? filters.dateEnd : undefined,
    )
      .then((products) => {
        if (cancelled) return;
        const pf = filters?.product ? parseProductFilterValue(filters.product) : {};
        const filteredProducts = pf.product_id
          ? (products ?? []).filter((p) => String(p.productId) === String(pf.product_id))
          : (products ?? []);
        const stageTotals = new Map<string, number>();
        for (const p of filteredProducts) {
          for (const st of p.stages ?? []) {
            stageTotals.set(st.name, (stageTotals.get(st.name) ?? 0) + (st.value || 0));
          }
        }
        const entries = Array.from(stageTotals.entries());
        if (entries.length === 0) {
          setSteps(DEFAULT_STEPS);
          return;
        }
        const topVal = Math.max(entries[0][1], 1);
        const mapped: FunnelStep[] = entries.slice(0, 5).map(([label, value]) => ({
          label,
          value,
          pct: (value / topVal) * 100,
        }));
        setSteps(mapped);
      })
      .catch(() => {
        if (!cancelled) setSteps(DEFAULT_STEPS);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [filters]);

  const width = 600;
  const height = 140;
  const midY = height / 2;
  const maxHalf = 54;
  const count = steps.length;
  const colW = width / count;

  // Build smooth ribbon path (clamp visual ratio to [0, 100] so SVG stays in bounds)
  const topPoints: [number, number][] = steps.map((s, i) => {
    const x = i * colW + colW / 2;
    const clampedPct = Math.min(Math.max(s.pct, 0), 100);
    const half = Math.max((clampedPct / 100) * maxHalf, s.value > 0 ? 4 : 2);
    return [x, midY - half];
  });
  const bottomPoints: [number, number][] = steps.map((s, i) => {
    const x = i * colW + colW / 2;
    const clampedPct = Math.min(Math.max(s.pct, 0), 100);
    const half = Math.max((clampedPct / 100) * maxHalf, s.value > 0 ? 4 : 2);
    return [x, midY + half];
  });

  const buildSmoothPath = () => {
    if (topPoints.length === 0) return "";
    let d = `M 0,${topPoints[0][1]} L ${topPoints[0][0]},${topPoints[0][1]}`;
    for (let i = 0; i < topPoints.length - 1; i++) {
      const [x1, y1] = topPoints[i];
      const [x2, y2] = topPoints[i + 1];
      const cx = (x1 + x2) / 2;
      d += ` C ${cx},${y1} ${cx},${y2} ${x2},${y2}`;
    }
    const lastTop = topPoints[topPoints.length - 1];
    const lastBot = bottomPoints[bottomPoints.length - 1];
    d += ` L ${width},${lastTop[1]} L ${width},${lastBot[1]} L ${lastBot[0]},${lastBot[1]}`;
    for (let i = bottomPoints.length - 1; i > 0; i--) {
      const [x1, y1] = bottomPoints[i];
      const [x2, y2] = bottomPoints[i - 1];
      const cx = (x1 + x2) / 2;
      d += ` C ${cx},${y1} ${cx},${y2} ${x2},${y2}`;
    }
    d += ` L 0,${bottomPoints[0][1]} Z`;
    return d;
  };

  return (
    <Card className="flex h-full w-full flex-col border-border/50 overflow-hidden">
      <CardHeader className="pb-2 pt-3.5 px-4 shrink-0">
        <CardTitle className="text-sm font-semibold">Funil de Conversão</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 min-h-0 flex flex-col justify-between px-4 pb-3">
        {loading ? (
          <Skeleton className="h-full w-full rounded-lg" />
        ) : (
          <div className="flex flex-col justify-between h-full gap-2">
            {/* Stage Labels */}
            <div
              className="grid text-center text-[11px] font-semibold text-foreground"
              style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
            >
              {steps.map((s) => (
                <span key={s.label} className="truncate px-1">
                  {s.label}
                </span>
              ))}
            </div>

            {/* Smooth Funnel SVG */}
            <div className="relative flex-1 min-h-[110px] flex items-center">
              <svg
                viewBox={`0 0 ${width} ${height}`}
                preserveAspectRatio="none"
                className="h-full w-full"
              >
                <defs>
                  <linearGradient id="funnel-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="rgba(148, 163, 184, 0.75)" />
                    <stop offset="50%" stopColor="rgba(100, 116, 139, 0.55)" />
                    <stop offset="100%" stopColor="rgba(71, 85, 105, 0.4)" />
                  </linearGradient>
                </defs>
                <path d={buildSmoothPath()} fill="url(#funnel-grad)" />
              </svg>

              {/* Percentages overlay */}
              <div
                className="absolute inset-0 grid items-center text-center pointer-events-none"
                style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
              >
                {steps.map((s) => (
                  <span key={s.label} className="text-xs sm:text-sm font-bold text-white drop-shadow">
                    {formatFunnelPct(s.pct, s.value)}
                  </span>
                ))}
              </div>
            </div>

            {/* Bottom counts */}
            <div
              className="grid text-center text-xs font-medium text-muted-foreground tabular-nums"
              style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
            >
              {steps.map((s) => (
                <span key={s.label}>{s.value.toLocaleString("pt-BR")}</span>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
