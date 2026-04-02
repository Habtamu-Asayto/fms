"use client";

import { useCallback, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { destinationsApi } from "@/infrastructure/master-data/api";
import {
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
import type { DestinationResponse } from "@/domain/master-data/entities";
import { Badge } from "@/presentation/components/ui/badge";
import { Label } from "@/presentation/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/presentation/components/ui/select";
import { Truck, Check, X, Database } from "lucide-react";

const columns: ColumnDef<DestinationResponse>[] = [
  {
    key: "name",
    label: "Name",
    className: "w-[250px]",
    render: (d) => (
      <span className="text-[13px] font-medium text-foreground">{d.name}</span>
    ),
  },
  {
    key: "code",
    label: "Code",
    render: (d) => (
      <span className="text-[13px] text-muted-foreground">{d.code}</span>
    ),
  },
  {
    key: "woreda",
    label: "Woreda",
    render: (d) =>
      d.woreda ? (
        <Badge variant="outline" className="text-[11px] font-normal">
          {d.woreda.name}
        </Badge>
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  },
  {
    key: "description",
    label: "Description",
    render: (d) => (
      <span className="text-[13px] text-muted-foreground max-w-[200px] truncate block">
        {d.description || "—"}
      </span>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (d) => <StatusBadge isActive={d.isActive} />,
  },
];

function getStats(items: DestinationResponse[], total: number): StatDef[] {
  return [
    {
      label: "Total Destinations",
      value: total,
      icon: Database,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
    },
    {
      label: "Active",
      value: items.filter((d) => d.isActive).length,
      icon: Check,
      iconBg: "bg-emerald-50 dark:bg-emerald-950/30",
      iconColor: "text-emerald-600",
    },
    {
      label: "Inactive",
      value: items.filter((d) => !d.isActive).length,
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
  const [regionId, setRegionId] = useState("");
  const [zoneId, setZoneId] = useState("");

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
              <SelectValue placeholder="Select region" />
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
              <SelectValue
                placeholder={regionId ? "Select zone" : "Select region first"}
              />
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
            <SelectValue
              placeholder={zoneId ? "Select woreda" : "Select zone first"}
            />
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

export default function DestinationsPage() {
  const getDefaults = useCallback(
    (item: DestinationResponse | null) => ({
      name: item?.name ?? "",
      code: item?.code ?? "",
      description: item?.description ?? "",
      woredaId: item?.woredaId ?? "",
    }),
    [],
  );

  return (
    <CrudPage<DestinationResponse>
      title="Destinations"
      description="Manage fertilizer distribution destinations"
      entityName="Destination"
      queryKey="destinations"
      permission="master-data"
      icon={Truck}
      api={destinationsApi}
      columns={columns}
      getStats={getStats}
      renderFormDialog={({ open, onOpenChange, editItem, onSuccess }) => (
        <MasterDataFormDialog<DestinationResponse>
          open={open}
          onOpenChange={onOpenChange}
          editItem={editItem}
          onSuccess={onSuccess}
          entityName="Destination"
          api={destinationsApi}
          getDefaults={getDefaults}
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
