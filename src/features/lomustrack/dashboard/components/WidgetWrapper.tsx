// ── Widget Wrapper Component ──────────────────────────────

import { Card, CardContent } from "@/components/ui/card";
import { RiCloseLine } from "@remixicon/react";
import {
  RiMoneyDollarBoxLine,
  RiLineChartLine,
  RiBarChartLine,
  RiFocus3Line,
  RiShoppingBagLine,
  RiPercentLine,
  RiCursorLine,
  RiErrorWarningLine,
} from "@remixicon/react";
import { WidgetType, type WidgetConfig } from "../types/widget";
import { getWidgetMetadata } from "../config/widget-registry";
import { fmtFull } from "@/utils/format";

interface WidgetWrapperProps {
  widget: WidgetConfig;
  isEditMode?: boolean;
  onRemove?: (id: string) => void;
  onUpdateConfig?: (id: string, config: Record<string, unknown>) => void;
  kpis?: any;
  data?: any;
  settings?: any;
  filters?: any;
  taxEnabled?: boolean;
  taxRate?: number;
  opCostsEnabled?: boolean;
  opCostsTotal?: number;
}

export function WidgetWrapper({
  widget,
  isEditMode = false,
  onRemove,
  onUpdateConfig,
  kpis = {},
  data,
  filters,
  taxEnabled = false,
  taxRate = 0,
  opCostsEnabled = false,
  opCostsTotal = 0,
}: WidgetWrapperProps) {
  const metadata = getWidgetMetadata(widget.type);

  if (!metadata || !metadata.component) {
    return (
      <Card className="h-full w-full rounded-lg border border-border/50">
        <CardContent className="flex h-full items-center justify-center text-xs text-muted-foreground">
          Widget não encontrado: {widget.type}
        </CardContent>
      </Card>
    );
  }

  const WidgetComponent = metadata.component;

  const taxDeduction = taxEnabled ? (kpis.total_revenue ?? 0) * (taxRate / 100) : 0;
  const opDeduction = opCostsEnabled ? opCostsTotal : 0;
  const revenue = (kpis.total_revenue ?? 0) - taxDeduction;
  const profit = (kpis.profit ?? 0) - taxDeduction - opDeduction;
  const profitMargin = revenue > 0 ? (profit / revenue) * 100 : 0;
  const totalSpend = kpis.total_spend ?? 0;
  const totalSales = kpis.total_sales ?? 0;
  const roas = totalSpend > 0 ? revenue / totalSpend : 0;
  const hasData = (kpis.total_revenue ?? 0) > 0 || totalSpend > 0 || totalSales > 0;

  const revenueLabel = [
    "Faturamento Líquido",
    taxEnabled ? "- impostos" : "",
    opCostsEnabled ? "- custos" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const profitLabel = ["Lucro", taxEnabled ? "- impostos" : "", opCostsEnabled ? "- custos" : ""]
    .filter(Boolean)
    .join(" ");

  const getWidgetProps = () => {
    switch (widget.type) {
      case WidgetType.KPI_REVENUE:
        return {
          title: revenueLabel,
          value: fmtFull(revenue),
          rawValue: revenue,
          tooltip: "Faturamento Líquido total",
          icon: RiMoneyDollarBoxLine,
          variant: hasData && revenue > 0 ? "primary" : "default",
        };
      case WidgetType.KPI_GROSS_REVENUE:
        return {
          title: "Faturamento Bruto",
          value: fmtFull(kpis.total_revenue ?? 0),
          rawValue: kpis.total_revenue ?? 0,
          tooltip: "Faturamento Bruto total no período",
          icon: RiMoneyDollarBoxLine,
          variant: hasData && (kpis.total_revenue ?? 0) > 0 ? "primary" : "default",
        };
      case WidgetType.KPI_SPEND:
        return {
          title: "Gastos com anúncios",
          value: fmtFull(totalSpend),
          rawValue: totalSpend,
          tooltip: "Total investido em anúncios",
          icon: RiBarChartLine,
          subtitle: (kpis.cpa ?? 0) > 0 ? `CPA: ${fmtFull(kpis.cpa)}` : undefined,
          variant: "default",
        };
      case WidgetType.KPI_ROAS:
        return {
          title: "ROAS",
          value: totalSpend > 0 ? `${roas.toFixed(2)}x` : "N/A",
          tooltip: "Retorno sobre gastos com anúncios (Receita / Gasto)",
          icon: RiFocus3Line,
          variant: hasData && roas < 1 ? "destructive" : hasData && roas > 0 ? "primary" : "default",
        };
      case WidgetType.KPI_PROFIT:
        return {
          title: profitLabel,
          value: fmtFull(profit),
          rawValue: profit,
          tooltip: "Lucro líquido final",
          icon: RiLineChartLine,
          variant: hasData ? (profit >= 0 ? "success" : "destructive") : "default",
        };
      case WidgetType.KPI_SALES:
        return {
          title: "Vendas",
          value: totalSales.toLocaleString("pt-BR"),
          tooltip: "Total de pedidos aprovados",
          icon: RiShoppingBagLine,
          subtitle: `Ticket Médio: ${fmtFull(kpis.average_ticket ?? 0)}`,
          variant: hasData && totalSales > 0 ? "success" : "default",
        };
      case WidgetType.KPI_MARGIN:
        return {
          title: "Margem de Lucro",
          value: `${profitMargin.toFixed(1)}%`,
          tooltip: "Margem percentual de lucro",
          icon: RiPercentLine,
          variant: hasData && profitMargin < 0 ? "destructive" : "default",
        };
      case WidgetType.KPI_CONVERSION:
        return {
          title: "Taxa de Conversão",
          value: `${kpis.conversion_rate ?? 0}%`,
          tooltip: "Taxa de conversão de cliques para vendas",
          icon: RiCursorLine,
          subtitle: `${(kpis.total_clicks ?? 0).toLocaleString("pt-BR")} cliques`,
          variant: "default",
        };
      case WidgetType.KPI_CHARGEBACK:
        return {
          title: "Chargebacks",
          value: fmtFull(kpis.chargeback_amount ?? 0),
          rawValue: kpis.chargeback_amount ?? 0,
          tooltip: "Total e percentual de chargebacks",
          icon: RiErrorWarningLine,
          subtitle: `Taxa: ${kpis.chargeback_rate ?? 0}%`,
          variant: hasData && (kpis.chargeback_amount ?? 0) > 0 ? "destructive" : "default",
        };
      case WidgetType.KPI_TICKET:
        return {
          title: "Ticket Médio",
          value: fmtFull(kpis.average_ticket ?? 0),
          rawValue: kpis.average_ticket ?? 0,
          tooltip: "Valor médio por venda aprovada",
          icon: RiShoppingBagLine,
          variant: "default",
        };
      case WidgetType.KPI_CPA:
        return {
          title: "CPA",
          value: fmtFull(kpis.cpa ?? 0),
          rawValue: kpis.cpa ?? 0,
          tooltip: "Custo por aquisição de cliente",
          icon: RiBarChartLine,
          variant: "default",
        };
      case WidgetType.GOAL_REVENUE:
        return {
          goalKey: WidgetType.GOAL_REVENUE,
          title: "Meta Diária / Faturamento Líquido",
          metricLabel: "Faturamento Líquido",
          tooltip: "Progresso da meta diária de faturamento líquido",
          currentValue: revenue,
          goalValue: Number(widget.config?.goalValue ?? 0),
          repeatDays: (widget.config?.repeatDays as string) || "15",
          validUntil: widget.config?.validUntil as string | undefined,
          onUpdateGoal: (newGoal: number, repeatDays: string, validUntil: string) =>
            onUpdateConfig?.(widget.id, {
              ...widget.config,
              goalValue: newGoal,
              repeatDays,
              validUntil,
            }),
        };
      case WidgetType.GOAL_PROFIT:
        return {
          goalKey: WidgetType.GOAL_PROFIT,
          title: "Meta Diária / Lucro",
          metricLabel: "Lucro",
          tooltip: "Progresso da meta diária de lucro líquido",
          currentValue: profit,
          goalValue: Number(widget.config?.goalValue ?? 0),
          repeatDays: (widget.config?.repeatDays as string) || "15",
          validUntil: widget.config?.validUntil as string | undefined,
          onUpdateGoal: (newGoal: number, repeatDays: string, validUntil: string) =>
            onUpdateConfig?.(widget.id, {
              ...widget.config,
              goalValue: newGoal,
              repeatDays,
              validUntil,
            }),
        };
      case WidgetType.KPI:
        return {
          kpis,
          taxEnabled,
          taxRate,
          opCostsEnabled,
          opCostsTotal,
        };
      case WidgetType.REVENUE_CHART:
        return { data: data?.daily_revenue || [] };
      case WidgetType.PAYMENT_METHOD_CHART:
        return { data: data?.payment_distribution || [] };
      case WidgetType.HOURLY_SALES_CHART:
        return { data: data?.hourly_sales || [] };
      case WidgetType.HOURLY_PROFIT_CHART:
      case WidgetType.HOURLY_COMPARISON_CHART:
        return {
          data: data?.hourly_sales || [],
          totalSpend,
          totalRevenue: kpis.total_revenue ?? 0,
        };
      case WidgetType.DAILY_SALES_CHART:
        return { data: data?.daily_revenue || [] };
      case WidgetType.SALES_BY_COUNTRY:
        return { filters };
      case WidgetType.TOP_CAMPAIGNS:
        return { data: data?.top_campaigns || [] };
      case WidgetType.PLATFORM_CHART:
        return { data: data?.platform_distribution || [] };
      case WidgetType.KPI_PENDING_SALES:
      case WidgetType.SALES_BY_COUNTRY_LIST:
      case WidgetType.SALES_BY_PRODUCT:
      case WidgetType.CONVERSION_FUNNEL:
        return { filters };
      default:
        return {};
    }
  };

  return (
    <div className="relative h-full w-full group">
      {isEditMode && onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(widget.id);
          }}
          onMouseDown={(e) => e.stopPropagation()}
          className="absolute -top-2 -right-2 z-20 flex size-6 items-center justify-center rounded-md border border-border bg-card text-foreground shadow-md hover:bg-destructive hover:text-destructive-foreground hover:border-destructive transition-colors"
          title="Remover métrica do dashboard"
          aria-label={`Remover ${widget.title}`}
        >
          <RiCloseLine className="size-3.5" />
        </button>
      )}
      <div className="h-full w-full overflow-hidden rounded-lg">
        <WidgetComponent {...getWidgetProps()} />
      </div>
    </div>
  );
}
