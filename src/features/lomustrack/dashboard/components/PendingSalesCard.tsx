import { useEffect, useState } from "react";
import { RiTimeLine } from "@remixicon/react";
import { KpiCard } from "./KpiCard";
import { fetchTransactions } from "@/services/sales";
import type { DashboardFilters } from "@/hooks/use-dashboard";
import { parseProductFilterValue } from "@/utils/product-filter";
import { fmtFull } from "@/utils/format";

interface PendingSalesCardProps {
  filters?: DashboardFilters;
}

export function PendingSalesCard({ filters }: PendingSalesCardProps) {
  const [pendingAmount, setPendingAmount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const pf = filters?.product ? parseProductFilterValue(filters.product) : {};
    fetchTransactions({
      preset: filters?.datePreset || "today",
      start_date: filters?.datePreset === "custom" ? filters.dateStart : undefined,
      end_date: filters?.datePreset === "custom" ? filters.dateEnd : undefined,
      status: "pending",
      platform: filters?.platform !== "all" ? filters?.platform : undefined,
      product_id: pf.product_id,
      upsell_id: pf.upsell_id,
      account_slug: filters?.accountSlug !== "all" ? filters?.accountSlug : undefined,
      per_page: 200,
    })
      .then((res) => {
        if (cancelled) return;
        const totalAmt = (res.items ?? []).reduce((s, item) => s + (item.amount || 0), 0);
        setPendingAmount(totalAmt);
        setPendingCount(res.total ?? (res.items?.length || 0));
      })
      .catch(() => {
        if (!cancelled) {
          setPendingAmount(0);
          setPendingCount(0);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [filters]);

  return (
    <KpiCard
      title="Vendas Pendentes"
      value={fmtFull(pendingAmount)}
      rawValue={pendingAmount}
      subtitle={`${pendingCount} ${pendingCount === 1 ? "pedido" : "pedidos"}`}
      tooltip="Valor e quantidade de vendas pendentes no período"
      icon={RiTimeLine}
      variant="default"
    />
  );
}
