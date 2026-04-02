"use client";

import { useCallback, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  kebelesApi,
  regionsApi,
  zonesApi,
  woredasApi,
} from "@/infrastructure/geography/api";
import {
  CrudPage,
  StatusBadge,
  MasterDataFormDialog,
} from "@/presentation/components/shared";
import type { ColumnDef, StatDef } from "@/presentation/components/shared";
import type { KebeleResponse } from "@/domain/geography/entities";
import { Badge } from "@/presentation/components/ui/badge";
import { Label } from "@/presentation/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/presentation/components/ui/select";
import { Home, Check, X, Database } from "lucide-react";

const columns: ColumnDef<KebeleResponse>[] = [
  {
    key: "name",
    label: "Name",
    className: "w-[250px]",
    render: (k) => (
      <span className="text-[13px] font-medium text-foreground">{k.name}</span>
    ),
  },
  {
    key: "code",
    label: "Code",
    render: (k) => (
      <span className="text-[13px] text-muted-foreground">{k.code}</span>
    ),
  },
  {
    key: "woreda",
    label: "Woreda",
    render: (k) =>
      k.woreda ? (
        <Badge variant="outline" className="text-[11px] font-normal">
          {k.woreda.name}
        </Badge>
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  },
  {
    key: "status",
    label: "Status",
    render: (k) => <StatusBadge isActive={k.isActive} />,
  },
];

function getStats(items: KebeleResponse[], total: number): StatDef[] {
  return [
    {
      label: "Total Kebeles",
      value: total,
      icon: Database,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
    },
    {
      label: "Active",
      value: items.filter((k) => k.isActive).length,
      icon: Check,
      iconBg: "bg-emerald-50 dark:bg-emerald-950/30",
      iconColor: "text-emerald-600",
    },
    {
      label: "Inactive",
      value: items.filter((k) => !k.isActive).length,
      icon: X,
      iconBg: "bg-amber-50 dark:bg-amber-950/30",
      iconColor: "text-amber-600",
    },
  ];
}

function WoredaSelector({
  fields,
  setField,
  isLoading,
}: {
  fields: Record<string, string | boolean>;
  setField: (k: string, v: string | boolean) => void;
  isLoading: boolean;
}) {
  const [regionId, setRegionId] = useState((fields._regionId as string) || "");
  const [zoneId, setZoneId] = useState((fields._zoneId as string) || "");

  const { data: regions } = useQuery({
    queryKey: ["regions-lookup"],
    queryFn: () => regionsApi.lookup(),
  });

  const { data: zones } = useQuery({
    queryKey: ["zones-by-region", regionId],
    queryFn: () => zonesApi.byRegion(regionId),
    enabled: !!regionId,
  });

  const { data: woredas } = useQuery({
    queryKey: ["woredas-by-zone", zoneId],
    queryFn: () => woredasApi.byZone(zoneId),
    enabled: !!zoneId,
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

  const getWoredaLabel = (id: string | undefined) => {
    if (!id) return null;
    return woredas?.find((w) => w.id === id)?.name ?? id;
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Region (filter)</Label>
          <Select
            value={regionId}
            onValueChange={(v) => {
              setRegionId(v ?? "");
              setZoneId("");
              setField("woredaId", "");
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
          <Label>Zone (filter)</Label>
          <Select
            value={zoneId}
            onValueChange={(v) => {
              setZoneId(v ?? "");
              setField("woredaId", "");
            }}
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
      </div>
      <div className="space-y-2">
        <Label>Woreda</Label>
        <Select
          value={fields.woredaId as string}
          onValueChange={(v) => setField("woredaId", v ?? "")}
          disabled={isLoading || !zoneId}
        >
          <SelectTrigger className="w-full">
          <SelectValue>
            {(v) => getWoredaLabel(v as string)}
          </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {woredas?.map((w) => (
              <SelectItem key={w.id} value={w.id}>
                {w.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  );
}

export default function KebelesPage() {
  const getDefaults = useCallback(
    (item: KebeleResponse | null) => ({
      name: item?.name ?? "",
      code: item?.code ?? "",
      woredaId: item?.woredaId ?? "",
      _zoneId: item?.woreda?.zone?.id ?? "",
      _regionId: "",
    }),
    [],
  );
 

  return (
    <CrudPage<KebeleResponse>
      title="Kebeles"
      description="Manage administrative kebeles within woredas"
      entityName="Kebele"
      queryKey="kebeles"
      permission="geography"
      icon={Home}
      api={kebelesApi}
      columns={columns}
      getStats={getStats}
      renderFormDialog={({ open, onOpenChange, editItem, onSuccess }) => (
        <MasterDataFormDialog<KebeleResponse>
          open={open}
          onOpenChange={onOpenChange}
          editItem={editItem}
          onSuccess={onSuccess}
          entityName="Kebele"
          api={kebelesApi}
          getDefaults={getDefaults}
          showDescription={false}
          renderExtraFields={(fields, setField, isLoading) => (
            <WoredaSelector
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
