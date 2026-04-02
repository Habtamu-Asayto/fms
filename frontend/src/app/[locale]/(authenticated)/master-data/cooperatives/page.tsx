"use client";

import { useCallback, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { cooperativesApi, unionsApi } from "@/infrastructure/master-data/api";
import {
  regionsApi,
  zonesApi,
  woredasApi,
  kebelesApi,
} from "@/infrastructure/geography/api";
import {
  CrudPage,
  StatusBadge,
  MasterDataFormDialog,
} from "@/presentation/components/shared";
import type { ColumnDef, StatDef } from "@/presentation/components/shared";
import type { PrimaryCooperativeResponse } from "@/domain/master-data/entities";
import { Badge } from "@/presentation/components/ui/badge";
import { Label } from "@/presentation/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/presentation/components/ui/select";
import { Store, Check, X, Database } from "lucide-react";

const columns: ColumnDef<PrimaryCooperativeResponse>[] = [
  {
    key: "name",
    label: "Name",
    className: "w-[220px]",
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
    key: "union",
    label: "Union",
    render: (c) =>
      c.union ? (
        <Badge variant="outline" className="text-[11px] font-normal">
          {c.union.name}
        </Badge>
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  },
  {
    key: "kebele",
    label: "Kebele",
    render: (c) =>
      c.kebele ? (
        <Badge variant="outline" className="text-[11px] font-normal">
          {c.kebele.name}
        </Badge>
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  },
  {
    key: "status",
    label: "Status",
    render: (c) => <StatusBadge isActive={c.isActive} />,
  },
];

function getStats(
  items: PrimaryCooperativeResponse[],
  total: number,
): StatDef[] {
  return [
    {
      label: "Total Cooperatives",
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

function CoopExtraFields({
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
  const [woredaId, setWoredaId] = useState("");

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
  const { data: kebeles } = useQuery({
    queryKey: ["kebeles-by-woreda", woredaId],
    queryFn: () => kebelesApi.byWoreda(woredaId),
    enabled: !!woredaId,
  });
  const { data: unions } = useQuery({
    queryKey: ["unions-by-woreda", woredaId],
    queryFn: () => unionsApi.byWoreda(woredaId),
    enabled: !!woredaId,
  });

  return (
    <>
      {/* Geography cascade for context */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Region (filter)</Label>
          <Select
            value={regionId}
            onValueChange={(v) => {
              setRegionId(v ?? "");
              setZoneId("");
              setWoredaId("");
              setField("unionId", "");
              setField("kebeleId", "");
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
              setWoredaId("");
              setField("unionId", "");
              setField("kebeleId", "");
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
        <Label>Woreda (filter)</Label>
        <Select
          value={woredaId}
          onValueChange={(v) => {
            setWoredaId(v ?? "");
            setField("unionId", "");
            setField("kebeleId", "");
          }}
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

      {/* Actual fields: union + kebele */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Union</Label>
          <Select
            value={fields.unionId as string}
            onValueChange={(v) => setField("unionId", v ?? "")}
            disabled={isLoading || !woredaId}
          >
            <SelectTrigger className="w-full">
              <SelectValue
                placeholder={woredaId ? "Select union" : "Select woreda first"}
              />
            </SelectTrigger>
            <SelectContent>
              {unions?.map((u) => (
                <SelectItem key={u.id} value={u.id}>
                  {u.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Kebele</Label>
          <Select
            value={fields.kebeleId as string}
            onValueChange={(v) => setField("kebeleId", v ?? "")}
            disabled={isLoading || !woredaId}
          >
            <SelectTrigger className="w-full">
              <SelectValue
                placeholder={woredaId ? "Select kebele" : "Select woreda first"}
              />
            </SelectTrigger>
            <SelectContent>
              {kebeles?.map((k) => (
                <SelectItem key={k.id} value={k.id}>
                  {k.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </>
  );
}

export default function CooperativesPage() {
  const getDefaults = useCallback(
    (item: PrimaryCooperativeResponse | null) => ({
      name: item?.name ?? "",
      code: item?.code ?? "",
      description: item?.description ?? "",
      unionId: item?.unionId ?? "",
      kebeleId: item?.kebeleId ?? "",
    }),
    [],
  );

  return (
    <CrudPage<PrimaryCooperativeResponse>
      title="Primary Cooperatives"
      description="Manage primary cooperative organizations"
      entityName="Cooperative"
      queryKey="cooperatives"
      permission="master-data"
      icon={Store}
      api={cooperativesApi}
      columns={columns}
      getStats={getStats}
      renderFormDialog={({ open, onOpenChange, editItem, onSuccess }) => (
        <MasterDataFormDialog<PrimaryCooperativeResponse>
          open={open}
          onOpenChange={onOpenChange}
          editItem={editItem}
          onSuccess={onSuccess}
          entityName="Cooperative"
          api={cooperativesApi}
          getDefaults={getDefaults}
          renderExtraFields={(fields, setField, isLoading) => (
            <CoopExtraFields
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
