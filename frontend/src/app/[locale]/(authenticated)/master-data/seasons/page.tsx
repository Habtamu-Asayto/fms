"use client";

import { useCallback } from "react";
import { seasonsApi } from "@/infrastructure/master-data/api";
import {
  CrudPage,
  StatusBadge,
  MasterDataFormDialog,
} from "@/presentation/components/shared";
import type { ColumnDef, StatDef } from "@/presentation/components/shared";
import type { SeasonResponse } from "@/domain/master-data/entities";
import { Sun, Check, X, Database } from "lucide-react";

const columns: ColumnDef<SeasonResponse>[] = [
  {
    key: "name",
    label: "Name",
    className: "w-[250px]",
    render: (s) => (
      <span className="text-[13px] font-medium text-foreground">{s.name}</span>
    ),
  },
  {
    key: "code",
    label: "Code",
    render: (s) => (
      <span className="text-[13px] text-muted-foreground">{s.code}</span>
    ),
  },
  {
    key: "description",
    label: "Description",
    render: (s) => (
      <span className="text-[13px] text-muted-foreground max-w-[300px] truncate block">
        {s.description || "—"}
      </span>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (s) => <StatusBadge isActive={s.isActive} />,
  },
];

function getStats(items: SeasonResponse[], total: number): StatDef[] {
  return [
    {
      label: "Total Seasons",
      value: total,
      icon: Database,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
    },
    {
      label: "Active",
      value: items.filter((s) => s.isActive).length,
      icon: Check,
      iconBg: "bg-emerald-50 dark:bg-emerald-950/30",
      iconColor: "text-emerald-600",
    },
    {
      label: "Inactive",
      value: items.filter((s) => !s.isActive).length,
      icon: X,
      iconBg: "bg-amber-50 dark:bg-amber-950/30",
      iconColor: "text-amber-600",
    },
  ];
}

export default function SeasonsPage() {
  const getDefaults = useCallback(
    (item: SeasonResponse | null) => ({
      name: item?.name ?? "",
      code: item?.code ?? "",
      description: item?.description ?? "",
    }),
    [],
  );

  return (
    <CrudPage<SeasonResponse>
      title="Seasons"
      description="Manage agricultural seasons (Meher, Belg, Irrigation)"
      entityName="Season"
      queryKey="seasons"
      permission="seasons"
      icon={Sun}
      api={seasonsApi}
      columns={columns}
      getStats={getStats}
      renderFormDialog={({ open, onOpenChange, editItem, onSuccess }) => (
        <MasterDataFormDialog<SeasonResponse>
          open={open}
          onOpenChange={onOpenChange}
          editItem={editItem}
          onSuccess={onSuccess}
          entityName="Season"
          api={seasonsApi}
          getDefaults={getDefaults}
        />
      )}
    />
  );
}
