"use client";

import { useCallback } from "react";
import { budgetYearsApi } from "@/infrastructure/master-data/api";
import {
  CrudPage,
  StatusBadge,
  MasterDataFormDialog,
} from "@/presentation/components/shared";
import type { ColumnDef, StatDef } from "@/presentation/components/shared";
import type { BudgetYearResponse } from "@/domain/master-data/entities";
import { Badge } from "@/presentation/components/ui/badge";
import { Label } from "@/presentation/components/ui/label";
import { Input } from "@/presentation/components/ui/input";
import { Checkbox } from "@/presentation/components/ui/checkbox";
import { CalendarRange, Check, X, Database } from "lucide-react";
import { format } from "date-fns";

const columns: ColumnDef<BudgetYearResponse>[] = [
  {
    key: "name",
    label: "Name",
    className: "w-[200px]",
    render: (b) => (
      <div className="flex items-center gap-2">
        <span className="text-[13px] font-medium text-foreground">
          {b.name}
        </span>
        {b.isCurrent && (
          <Badge className="bg-blue-50 text-blue-700 hover:bg-blue-50 dark:bg-blue-900/30 dark:text-blue-400 text-[10px] border border-blue-200 dark:border-blue-800">
            Current
          </Badge>
        )}
      </div>
    ),
  },
  {
    key: "code",
    label: "Code",
    render: (b) => (
      <span className="text-[13px] text-muted-foreground">{b.code}</span>
    ),
  },
  {
    key: "startDate",
    label: "Start Date",
    render: (b) => (
      <span className="text-[13px] text-muted-foreground">
        {format(new Date(b.startDate), "MMM d, yyyy")}
      </span>
    ),
  },
  {
    key: "endDate",
    label: "End Date",
    render: (b) => (
      <span className="text-[13px] text-muted-foreground">
        {format(new Date(b.endDate), "MMM d, yyyy")}
      </span>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (b) => <StatusBadge isActive={b.isActive} />,
  },
];

function getStats(items: BudgetYearResponse[], total: number): StatDef[] {
  return [
    {
      label: "Total Years",
      value: total,
      icon: Database,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
    },
    {
      label: "Active",
      value: items.filter((b) => b.isActive).length,
      icon: Check,
      iconBg: "bg-emerald-50 dark:bg-emerald-950/30",
      iconColor: "text-emerald-600",
    },
    {
      label: "Inactive",
      value: items.filter((b) => !b.isActive).length,
      icon: X,
      iconBg: "bg-amber-50 dark:bg-amber-950/30",
      iconColor: "text-amber-600",
    },
  ];
}

function DateFields({
  fields,
  setField,
  isLoading,
}: {
  fields: Record<string, string | boolean>;
  setField: (k: string, v: string | boolean) => void;
  isLoading: boolean;
}) {
  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="by-start">Start Date</Label>
          <Input
            id="by-start"
            type="date"
            value={(fields.startDate as string) ?? ""}
            onChange={(e) => setField("startDate", e.target.value)}
            required
            disabled={isLoading}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="by-end">End Date</Label>
          <Input
            id="by-end"
            type="date"
            value={(fields.endDate as string) ?? ""}
            onChange={(e) => setField("endDate", e.target.value)}
            required
            disabled={isLoading}
          />
        </div>
      </div>
      <label className="flex items-center gap-2 cursor-pointer">
        <Checkbox
          checked={!!fields.isCurrent}
          onCheckedChange={(v) => setField("isCurrent", !!v)}
          disabled={isLoading}
        />
        <span className="text-sm">Mark as current budget year</span>
      </label>
    </>
  );
}

export default function BudgetYearsPage() {
  const getDefaults = useCallback(
    (item: BudgetYearResponse | null) => ({
      name: item?.name ?? "",
      code: item?.code ?? "",
      description: "",
      startDate: item?.startDate
        ? format(new Date(item.startDate), "yyyy-MM-dd")
        : "",
      endDate: item?.endDate
        ? format(new Date(item.endDate), "yyyy-MM-dd")
        : "",
      isCurrent: item?.isCurrent ?? false,
    }),
    [],
  );

  return (
    <CrudPage<BudgetYearResponse>
      title="Budget Years"
      description="Manage fiscal/budget year periods"
      entityName="Budget Year"
      queryKey="budget-years"
      permission="master-data"
      icon={CalendarRange}
      api={budgetYearsApi}
      columns={columns}
      getStats={getStats}
      renderFormDialog={({ open, onOpenChange, editItem, onSuccess }) => (
        <MasterDataFormDialog<BudgetYearResponse>
          open={open}
          onOpenChange={onOpenChange}
          editItem={editItem}
          onSuccess={onSuccess}
          entityName="Budget Year"
          api={budgetYearsApi}
          getDefaults={getDefaults}
          showDescription={false}
          renderExtraFields={(fields, setField, isLoading) => (
            <DateFields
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
