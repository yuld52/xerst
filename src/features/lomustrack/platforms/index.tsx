import { useState } from "react";
import { toast } from "sonner";
import { PlatformsTable } from "./components/PlatformsTable";
import { CreateWebhookModal } from "./components/CreateWebhookModal";
import { ConfirmDeleteModal } from "@/components/ConfirmDeleteModal";
import { useWebhooks } from "@/hooks/useWebhooks";
import type { WebhookEndpointAPI } from "@/services/integrations";
import { PlatformIntegrations } from "./components/PlatformIntegrations";

export default function PlatformsPage() {
  const { endpoints, isLoading, addWebhook, removeWebhook } = useWebhooks();
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<WebhookEndpointAPI | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const handleCreate = async (platform: string, name: string, securityToken?: string) => {
    try {
      setIsCreating(true);
      await addWebhook(platform, name, securityToken);
      setModalOpen(false);
    } catch {
      toast.error("Erro ao criar webhook");
      throw new Error("Erro ao criar webhook");
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteClick = (endpoint: WebhookEndpointAPI) => {
    setDeleteTarget(endpoint);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await removeWebhook(deleteTarget.id);
      setDeleteTarget(null);
    } catch {
      toast.error("Erro ao excluir webhook");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="p-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <PlatformsTable
          endpoints={endpoints}
          isLoading={isLoading}
          onDelete={handleDeleteClick}
          onCreateNew={() => setModalOpen(true)}
        />
        <PlatformIntegrations />
      </div>
      <CreateWebhookModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onCreate={handleCreate}
        isLoading={isCreating}
      />
      <ConfirmDeleteModal
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
        title="Excluir Webhook"
        description={`Tem certeza que deseja excluir o webhook "${deleteTarget?.name}"? A URL deixará de funcionar e os dados não poderão ser recuperados.`}
      />
    </div>
  );
}
