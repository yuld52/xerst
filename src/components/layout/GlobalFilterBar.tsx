import { useState, useEffect, useRef } from "react";
import {
  RiCalendarLine,
  RiFilterLine,
  RiCloseLine,
} from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { DashboardFilters, DatePreset } from "@/hooks/use-dashboard";
import type { CompanySettings } from "@/types/company";
import type { UpsellOption } from "@/types/sale";
import { ProductSelect } from "@/components/ProductSelect";

const presetLabels: Record<DatePreset, string> = {
  today: "Hoje",
  "7d": "Últimos 7 dias",
  "14d": "Últimos 14 dias",
  "30d": "Últimos 30 dias",
  "90d": "Últimos 90 dias",
  all: "Tempo inteiro",
  custom: "Personalizado",
};

interface GlobalFilterBarProps {
  filters: DashboardFilters;
  onFiltersChange: (filters: DashboardFilters) => void;
  settings: CompanySettings | null;
  products: { id: number; name: string }[];
  upsells?: UpsellOption[];
  platforms?: { value: string; label: string }[];
  accounts?: { slug: string; name: string; platform: string }[];
}

export function GlobalFilterBar({
  filters,
  onFiltersChange,
  settings,
  products,
  upsells = [],
  platforms = [],
  accounts = [],
}: GlobalFilterBarProps) {
  const [isSticky, setIsSticky] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(([entry]) => setIsSticky(!entry.isIntersecting), {
      threshold: 0,
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);
  const isCustom = filters.datePreset === "custom";
  const activeCount = [
    filters.datePreset !== "today" ? "1" : "",
    filters.product !== "all" ? "1" : "",
    filters.platform !== "all" ? "1" : "",
    filters.accountSlug !== "all" ? "1" : "",
  ].filter(Boolean).length;
  const platformLabels: Record<string, string> = {
    hotmart: "Hotmart",
    api: "API",
  };
  const handleClear = () =>
    onFiltersChange({
      datePreset: "today",
      dateStart: "",
      dateEnd: "",
      product: "all",
      platform: "all",
      accountSlug: "all",
      taxEnabled: false,
      opCostsEnabled: false,
    });

  return (
    <>
      <div ref={sentinelRef} className="h-0 w-full" />
      <div
        className={`flex flex-wrap items-end gap-2.5 p-3 rounded-xl border transition-all duration-300 mobile-filter-scroll ${isSticky ? "sticky top-0 z-30 bg-card/95 backdrop-blur-md shadow-lg border-border/60" : "bg-card/50 border-border/30"}`}
      >
        <div className="flex h-9 items-start gap-1.5 text-muted-foreground mr-1 pt-0.5">
          <RiFilterLine className="size-4" />
          <span className="text-xs font-semibold uppercase tracking-wider">Filtros</span>
          {activeCount > 0 && (
            <span className="ml-0.5 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
              {activeCount}
            </span>
          )}
        </div>
        {/* Date Preset */}
        <div className="flex flex-col gap-1">
          <Label className="text-[11px] font-medium text-muted-foreground pl-5">
            Período
          </Label>
          <div className="flex items-center gap-1.5">
            <RiCalendarLine className="size-3.5 text-muted-foreground" />
            <Select
              value={filters.datePreset}
              onValueChange={(v) => onFiltersChange({ ...filters, datePreset: v as DatePreset })}
            >
              <SelectTrigger className="h-9 w-[170px] text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(presetLabels).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {isCustom && (
          <div className="flex flex-col gap-1 animate-in fade-in slide-in-from-left-2 duration-200">
            <Label className="text-[11px] font-medium text-muted-foreground">
              Intervalo
            </Label>
            <div className="flex items-center gap-1.5">
              <Input
                type="date"
                value={filters.dateStart}
                onChange={(e) => onFiltersChange({ ...filters, dateStart: e.target.value })}
                className="h-9 w-[150px] text-xs"
              />
              <span className="text-xs text-muted-foreground">até</span>
              <Input
                type="date"
                value={filters.dateEnd}
                onChange={(e) => onFiltersChange({ ...filters, dateEnd: e.target.value })}
                className="h-9 w-[150px] text-xs"
              />
            </div>
          </div>
        )}
        <div className="flex flex-col gap-1">
          <Label className="text-[11px] font-medium text-muted-foreground">
            Produto
          </Label>
          <ProductSelect
            value={filters.product}
            onValueChange={(v) => onFiltersChange({ ...filters, product: v })}
            products={products}
            upsells={upsells}
            className="h-9 w-[170px] text-xs"
          />
        </div>

        <div className="flex flex-col gap-1">
          <Label className="text-[11px] font-medium text-muted-foreground">
            Plataforma
          </Label>
          <Select
            value={filters.platform}
            onValueChange={(v) => onFiltersChange({ ...filters, platform: v })}
          >
            <SelectTrigger className="h-9 w-[140px] text-xs">
              <SelectValue placeholder="Plataforma" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              {platforms.map((p) => (
                <SelectItem key={p.value} value={p.value}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-1">
          <Label className="text-[11px] font-medium text-muted-foreground">
            Conta
          </Label>
          <Select
            value={filters.accountSlug}
            onValueChange={(v) => onFiltersChange({ ...filters, accountSlug: v })}
          >
            <SelectTrigger className="h-9 w-[170px] text-xs">
              <SelectValue placeholder="Conta" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas Contas</SelectItem>
              {accounts.map((a) => (
                <SelectItem key={a.slug} value={a.slug}>
                  {a.name} ({platformLabels[a.platform] || a.platform})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {activeCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="h-9 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <RiCloseLine className="size-3.5" />
            Limpar
          </Button>
        )}
      </div>
    </>
  );
}
