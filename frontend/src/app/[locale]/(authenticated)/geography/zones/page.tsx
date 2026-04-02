"use client";

import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { zonesApi, regionsApi } from "@/infrastructure/geography/api";
import {
  CrudPage,
  StatusBadge,
  MasterDataFormDialog,
} from "@/presentation/components/shared";
import type { ColumnDef, StatDef } from "@/presentation/components/shared";
import type { ZoneResponse } from "@/domain/geography/entities";
import { Badge } from "@/presentation/components/ui/badge";
import { Label } from "@/presentation/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/presentation/components/ui/select";
import { MapPin, Check, X, Database } from "lucide-react";

const columns: ColumnDef<ZoneResponse>[] = [
  {
    key: "name",
    label: "Name",
    className: "w-[250px]",
    render: (z) => (
      <span className="text-[13px] font-medium text-foreground">{z.name}</span>
    ),
  },
  {
    key: "code",
    label: "Code",
    render: (z) => (
      <span className="text-[13px] text-muted-foreground">{z.code}</span>
    ),
  },
  {
    key: "region",
    label: "Region",
    render: (z) =>
      z.region ? (
        <Badge variant="outline" className="text-[11px] font-normal">
          {z.region.name}
        </Badge>
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  },
  {
    key: "status",
    label: "Status",
    render: (z) => <StatusBadge isActive={z.isActive} />,
  },
];

function getStats(items: ZoneResponse[], total: number): StatDef[] {
  return [
    {
      label: "Total Zones",
      value: total,
      icon: Database,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
    },
    {
      label: "Active",
      value: items.filter((z) => z.isActive).length,
      icon: Check,
      iconBg: "bg-emerald-50 dark:bg-emerald-950/30",
      iconColor: "text-emerald-600",
    },
    {
      label: "Inactive",
      value: items.filter((z) => !z.isActive).length,
      icon: X,
      iconBg: "bg-amber-50 dark:bg-amber-950/30",
      iconColor: "text-amber-600",
    },
  ];
}

function RegionSelector({
  fields,
  setField,
  isLoading,
}: {
  fields: Record<string, string | boolean>;
  setField: (k: string, v: string | boolean) => void;
  isLoading: boolean;
}) {
  const { data: regions } = useQuery({
    queryKey: ["regions-lookup"],
    queryFn: () => regionsApi.lookup(),
  });

   // Helper to display the name instead of the ID
   const getRegionLabel = (id: string | undefined) => {
    if (!id) return null;
    return regions?.find((r) => r.id === id)?.name ?? id;
  };

  return (
    <div className="space-y-2">
      <Label>Region</Label>
      <Select
        value={fields.regionId as string}
        onValueChange={(v) => setField("regionId", v ?? "")}
        disabled={isLoading}
      >
        <SelectTrigger className="w-full">
        <SelectValue>
            {(v) => getRegionLabel(v as string)}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {regions?.map((r) => (
            <SelectItem key={r.id} value={r.id}>
              {r.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export default function ZonesPage() {
  const getDefaults = useCallback(
    (item: ZoneResponse | null) => ({
      name: item?.name ?? "",
      code: item?.code ?? "",
      regionId: item?.region?.id ?? "",
    }),
    [],
  );

  return (
    <CrudPage<ZoneResponse>
      title="Zones"
      description="Manage administrative zones within regions"
      entityName="Zone"
      queryKey="zones"
      permission="geography"
      icon={MapPin}
      api={zonesApi}
      columns={columns}
      getStats={getStats}
      renderFormDialog={({ open, onOpenChange, editItem, onSuccess }) => (
        <MasterDataFormDialog<ZoneResponse>
          open={open}
          onOpenChange={onOpenChange}
          editItem={editItem}
          onSuccess={onSuccess}
          entityName="Zone"
          api={zonesApi}
          getDefaults={getDefaults}
          showDescription={false}
          renderExtraFields={(fields, setField, isLoading) => (
            <RegionSelector
              fields={fields}
              setField={setField}
              isLoading={isLoading}
            />
          )}
        />
      )}
    />
  );
}
