import { useEffect, useState } from "react";
import { useNavigate } from "@/lib/import-navigation";
import { DashboardHeader } from "./components/DashboardHeader";
import { DashboardEditBanner } from "./components/DashboardEditBanner";
import { AvailableMetricsSidebar } from "./components/AvailableMetricsSidebar";
import { DashboardGrid } from "./components/DashboardGrid";
import { useGridLayout } from "./hooks/useGridLayout";
import { GlobalFilterBar } from "@/components/layout/GlobalFilterBar";
import { useDashboard } from "@/hooks/use-dashboard";
import { fetchCustomersFilterOptions } from "@/services/customers";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import type { UpsellOption } from "@/types/sale";
import type { WidgetType } from "./types/widget";

export default function DashboardPage() {
  const { data, settings, loading, filters, setFilters, reload } = useDashboard();
  const navigate = useNavigate();
  const [products, setProducts] = useState<{ id: number; name: string }[]>([]);
  const [upsells, setUpsells] = useState<UpsellOption[]>([]);
  const [platforms, setPlatforms] = useState<{ value: string; label: string }[]>([]);
  const [accounts, setAccounts] = useState<{ slug: string; name: string; platform: string }[]>([]);

  const [isEditing, setIsEditing] = useState(false);
  const [draggingWidgetType, setDraggingWidgetType] = useState<WidgetType | null>(null);

  const {
    widgets,
    handleLayoutChange,
    handleAddWidgetFromSidebar,
    handleUpdateWidgetConfig,
    removeWidget,
    resetToDefault,
    startSnapshot,
    commitSnapshot,
    discardSnapshot,
  } = useGridLayout();

  const handleToggleEdit = () => {
    if (!isEditing) {
      startSnapshot();
      setIsEditing(true);
    } else {
      discardSnapshot();
      setIsEditing(false);
    }
  };

  const handleSaveEdit = () => {
    commitSnapshot();
    setIsEditing(false);
    toast.success("Layout do dashboard salvo!");
  };

  const handleCancelEdit = () => {
    discardSnapshot();
    setIsEditing(false);
  };

  const handleResetEdit = () => {
    resetToDefault();
    toast.info("Configurações do dashboard redefinidas para o padrão.");
  };

  useEffect(() => {
    if (data?.meta_error === "token_invalid") {
      toast.error("Token do Facebook Ads inválido", {
        description:
          "O token de acesso expirou ou o app foi deletado. Atualize o token na página de integrações.",
        duration: Infinity,
        action: {
          label: "Corrigir agora",
          onClick: () => navigate("/facebook-ads"),
        },
        id: "meta-token-invalid",
      });
    } else if (data?.meta_error === "meta_data_unavailable") {
      toast.error("Dados incompletos da Meta Ads", {
        description:
          "Não foi possível buscar os gastos diários de uma ou mais contas. Confira a conexão das contas de anúncios.",
        id: "meta-daily-data-unavailable",
      });
    }
  }, [data?.meta_error, navigate]);

  useEffect(() => {
    fetchCustomersFilterOptions()
      .then((opt) => {
        setProducts(opt.products);
        setUpsells(opt.upsells ?? []);
        if (opt.platforms) setPlatforms(opt.platforms);
        if (opt.accounts) setAccounts(opt.accounts);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="flex flex-col gap-4 sm:gap-5 lg:gap-6 p-3 sm:p-5 lg:p-6">
      <DashboardHeader
        onRefresh={reload}
        currentRevenue={data?.kpis?.total_revenue ?? 0}
        isEditing={isEditing}
        onToggleEdit={handleToggleEdit}
      />

      {isEditing && (
        <DashboardEditBanner
          onReset={handleResetEdit}
          onCancel={handleCancelEdit}
          onSave={handleSaveEdit}
        />
      )}

      <div className="flex flex-col lg:flex-row gap-4 sm:gap-5 items-start">
        {isEditing && (
          <AvailableMetricsSidebar
            activeWidgets={widgets}
            onDragStartWidget={(type) => setDraggingWidgetType(type)}
            onDragEndWidget={() => setDraggingWidgetType(null)}
            onAddWidget={(type) => handleAddWidgetFromSidebar(type)}
          />
        )}

        <div className="flex-1 min-w-0 w-full flex flex-col gap-4 sm:gap-5">
          <GlobalFilterBar
            filters={filters}
            onFiltersChange={setFilters}
            settings={settings}
            products={products}
            upsells={upsells}
            platforms={platforms}
            accounts={accounts}
          />

          {loading || !data ? (
            <div className="grid gap-2.5 sm:gap-3 grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-[86px] w-full rounded-lg" />
              ))}
            </div>
          ) : (
            <DashboardGrid
              widgets={widgets}
              isEditing={isEditing}
              draggingWidgetType={draggingWidgetType}
              onLayoutChange={handleLayoutChange}
              onDropWidget={(type, pos) => {
                handleAddWidgetFromSidebar(type, pos);
                setDraggingWidgetType(null);
              }}
              onUpdateWidgetConfig={handleUpdateWidgetConfig}
              onRemoveWidget={removeWidget}
              kpis={data.kpis}
              data={data}
              settings={settings}
              filters={filters}
              taxEnabled={filters.taxEnabled}
              taxRate={settings?.tax_rate ?? 0}
              opCostsEnabled={filters.opCostsEnabled}
              opCostsTotal={settings?.operational_costs.reduce((s, c) => s + c.amount, 0) ?? 0}
            />
          )}
        </div>
      </div>
    </div>
  );
}
