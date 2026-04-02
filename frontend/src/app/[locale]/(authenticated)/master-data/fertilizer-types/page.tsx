"use client";

import { useCallback } from "react";
import { fertilizerTypesApi } from "@/infrastructure/master-data/api";
import {
  CrudPage,
  StatusBadge,
  MasterDataFormDialog,
} from "@/presentation/components/shared";
import type { ColumnDef, StatDef } from "@/presentation/components/shared";
import type { FertilizerTypeResponse } from "@/domain/master-data/entities";
import { FlaskConical, Check, X, Database } from "lucide-react";

const columns: ColumnDef<FertilizerTypeResponse>[] = [
  {
    key: "name",
    label: "Name",
    className: "w-[250px]",
    render: (f) => (
      <span className="text-[13px] font-medium text-foreground">{f.name}</span>
    ),
  },
  {
    key: "code",
    label: "Code",
    render: (f) => (
      <span className="text-[13px] text-muted-foreground">{f.code}</span>
    ),
  },
  {
    key: "description",
    label: "Description",
    render: (f) => (
      <span className="text-[13px] text-muted-foreground max-w-[300px] truncate block">
        {f.description || "—"}
      </span>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (f) => <StatusBadge isActive={f.isActive} />,
  },
];

function getStats(items: FertilizerTypeResponse[], total: number): StatDef[] {
  return [
    {
      label: "Total Types",
      value: total,
      icon: Database,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
    },
    {
      label: "Active",
      value: items.filter((f) => f.isActive).length,
      icon: Check,
      iconBg: "bg-emerald-50 dark:bg-emerald-950/30",
      iconColor: "text-emerald-600",
    },
    {
      label: "Inactive",
      value: items.filter((f) => !f.isActive).length,
      icon: X,
      iconBg: "bg-amber-50 dark:bg-amber-950/30",
      iconColor: "text-amber-600",
    },
  ];
}

export default function FertilizerTypesPage() {
  const getDefaults = useCallback(
    (item: FertilizerTypeResponse | null) => ({
      name: item?.name ?? "",
      code: item?.code ?? "",
      description: item?.description ?? "",
    }),
    [],
  );

  return (
    <CrudPage<FertilizerTypeResponse>
      title="Fertilizer Types"
      description="Manage fertilizer type master data"
      entityName="Fertilizer Type"
      queryKey="fertilizer-types"
      permission="fertilizer-types"
      icon={FlaskConical}
      api={fertilizerTypesApi}
      columns={columns}
      getStats={getStats}
      renderFormDialog={({ open, onOpenChange, editItem, onSuccess }) => (
        <MasterDataFormDialog<FertilizerTypeResponse>
          open={open}
          onOpenChange={onOpenChange}
          editItem={editItem}
          onSuccess={onSuccess}
          entityName="Fertilizer Type"
          api={fertilizerTypesApi}
          getDefaults={getDefaults}
        />
      )}
    />
  );
}
