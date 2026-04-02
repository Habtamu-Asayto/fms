"use client";

import { useCallback } from "react";
import { cropCategoriesApi } from "@/infrastructure/master-data/api";
import {
  CrudPage,
  StatusBadge,
  MasterDataFormDialog,
} from "@/presentation/components/shared";
import type { ColumnDef, StatDef } from "@/presentation/components/shared";
import type { CropCategoryResponse } from "@/domain/master-data/entities";
import { Badge } from "@/presentation/components/ui/badge";
import { Layers, Check, X, Database } from "lucide-react";

const columns: ColumnDef<CropCategoryResponse>[] = [
  {
    key: "name",
    label: "Name",
    className: "w-[250px]",
    render: (c) => (
      <span className="text-[13px] font-medium text-foreground">{c.name}</span>
    ),
  },
  {
    key: "code",
    label: "Code",
    render: (c) => (
      <span className="text-[13px] text-muted-foreground">{c.code}</span>
    ),
  },
  {
    key: "cropTypes",
    label: "Crop Types",
    render: (c) => (
      <Badge variant="secondary" className="text-[11px] font-normal">
        {c._count?.cropTypes ?? c.cropTypes?.length ?? 0} types
      </Badge>
    ),
  },
  {
    key: "description",
    label: "Description",
    render: (c) => (
      <span className="text-[13px] text-muted-foreground max-w-[300px] truncate block">
        {c.description || "—"}
      </span>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (c) => <StatusBadge isActive={c.isActive} />,
  },
];

function getStats(items: CropCategoryResponse[], total: number): StatDef[] {
  return [
    {
      label: "Total Categories",
      value: total,
      icon: Database,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
    },
    {
      label: "Active",
      value: items.filter((c) => c.isActive).length,
      icon: Check,
      iconBg: "bg-emerald-50 dark:bg-emerald-950/30",
      iconColor: "text-emerald-600",
    },
    {
      label: "Inactive",
      value: items.filter((c) => !c.isActive).length,
      icon: X,
      iconBg: "bg-amber-50 dark:bg-amber-950/30",
      iconColor: "text-amber-600",
    },
  ];
}

export default function CropCategoriesPage() {
  const getDefaults = useCallback(
    (item: CropCategoryResponse | null) => ({
      name: item?.name ?? "",
      code: item?.code ?? "",
      description: item?.description ?? "",
    }),
    [],
  );

  return (
    <CrudPage<CropCategoryResponse>
      title="Crop Categories"
      description="Manage crop category classifications"
      entityName="Crop Category"
      queryKey="crop-categories"
      permission="crop-categories"
      icon={Layers}
      api={cropCategoriesApi}
      columns={columns}
      getStats={getStats}
      renderFormDialog={({ open, onOpenChange, editItem, onSuccess }) => (
        <MasterDataFormDialog<CropCategoryResponse>
          open={open}
          onOpenChange={onOpenChange}
          editItem={editItem}
          onSuccess={onSuccess}
          entityName="Crop Category"
          api={cropCategoriesApi}
          getDefaults={getDefaults}
        />
      )}
    />
  );
}
