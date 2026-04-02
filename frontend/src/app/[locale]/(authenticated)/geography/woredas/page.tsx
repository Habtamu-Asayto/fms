"use client";

import { useCallback, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  woredasApi,
  regionsApi,
  zonesApi,
} from "@/infrastructure/geography/api";
import {
  CrudPage,
  StatusBadge,
  MasterDataFormDialog,
} from "@/presentation/components/shared";
import type { ColumnDef, StatDef } from "@/presentation/components/shared";
import type { WoredaResponse } from "@/domain/geography/entities";
import { Badge } from "@/presentation/components/ui/badge";
import { Label } from "@/presentation/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/presentation/components/ui/select";
import { Building2, Check, X, Database } from "lucide-react";

const columns: ColumnDef<WoredaResponse>[] = [
  {
    key: "name",
    label: "Name",
    className: "w-[250px]",
    render: (w) => (
      <span className="text-[13px] font-medium text-foreground">{w.name}</span>
    ),
  },
  {
    key: "code",
    label: "Code",
    render: (w) => (
      <span className="text-[13px] text-muted-foreground">{w.code}</span>
    ),
  },
  {
    key: "zone",
    label: "Zone",
    render: (w) =>
      w.zone ? (
        <Badge variant="outline" className="text-[11px] font-normal">
          {w.zone.name}
        </Badge>
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  },
  {
    key: "status",
    label: "Status",
    render: (w) => <StatusBadge isActive={w.isActive} />,
  },
];

function getStats(items: WoredaResponse[], total: number): StatDef[] {
  return [
    {
      label: "Total Woredas",
      value: total,
      icon: Database,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
    },
    {
      label: "Active",
      value: items.filter((w) => w.isActive).length,
      icon: Check,
      iconBg: "bg-emerald-50 dark:bg-emerald-950/30",
      iconColor: "text-emerald-600",
    },
    {
      label: "Inactive",
      value: items.filter((w) => !w.isActive).length,
      icon: X,
      iconBg: "bg-amber-50 dark:bg-amber-950/30",
      iconColor: "text-amber-600",
    },
  ];
}

function ZoneSelector({
  fields,
  setField,
  isLoading,
}: {
  fields: Record<string, string | boolean>;
  setField: (k: string, v: string | boolean) => void;
  isLoading: boolean;
}) {
  const [regionId, setRegionId] = useState("");

  useEffect(() => {
    setRegionId((fields._regionId as string) || "");
  }, [fields._regionId]);

  const { data: regions } = useQuery({
    queryKey: ["regions-lookup"],
    queryFn: () => regionsApi.lookup(),
  });

  const { data: zones } = useQuery({
    queryKey: ["zones-by-region", regionId],
    queryFn: () => zonesApi.byRegion(regionId),
    enabled: !!regionId,
  });

    // Helper to display the name instead of the ID
    const getRegionLabel = (id: string | undefined) => {
      if (!id) return null;
      return regions?.find((r) => r.id === id)?.name ?? id;
    };

    const getZoneLabel = (id: string | undefined) => {
      if (!id) return null;
      return zones?.find((z) => z.id === id)?.name ?? id;
    };

  return (
    <>
      <div className="space-y-2">
        <Label>Region (filter)</Label>
        <Select
          value={regionId}
          onValueChange={(v) => {
            setRegionId(v ?? "");
            setField("zoneId", "");
          }}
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
      <div className="space-y-2">
        <Label>Zone</Label>
        <Select
          value={fields.zoneId as string}
          onValueChange={(v) => setField("zoneId", v ?? "")}
          disabled={isLoading || !regionId}
        >
          <SelectTrigger className="w-full">
          <SelectValue>
            {(v) => getZoneLabel(v as string)}
          </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {zones?.map((z) => (
              <SelectItem key={z.id} value={z.id}>
                {z.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  );
}

export default function WoredasPage() {
  const getDefaults = useCallback(
    (item: WoredaResponse | null) => ({
      name: item?.name ?? "",
      code: item?.code ?? "",
      zoneId: item?.zoneId ?? "",
      _regionId: item?.zone?.region?.id ?? "",
    }),
    [],
  );

  return (
    <CrudPage<WoredaResponse>
      title="Woredas"
      description="Manage administrative woredas within zones"
      entityName="Woreda"
      queryKey="woredas"
      permission="geography"
      icon={Building2}
      api={woredasApi}
      columns={columns}
      getStats={getStats}
      renderFormDialog={({ open, onOpenChange, editItem, onSuccess }) => (
        <MasterDataFormDialog<WoredaResponse>
          open={open}
          onOpenChange={onOpenChange}
          editItem={editItem}
          onSuccess={onSuccess}
          entityName="Woreda"
          api={woredasApi}
          getDefaults={getDefaults}
          showDescription={false}
          renderExtraFields={(fields, setField, isLoading) => (
            <ZoneSelector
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
