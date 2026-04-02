"use client";

import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  cropTypesApi,
  cropCategoriesApi,
} from "@/infrastructure/master-data/api";
import {
  CrudPage,
  StatusBadge,
  MasterDataFormDialog,
} from "@/presentation/components/shared";
import type { ColumnDef, StatDef } from "@/presentation/components/shared";
import type { CropTypeResponse } from "@/domain/master-data/entities";
import { Badge } from "@/presentation/components/ui/badge";
import { Label } from "@/presentation/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/presentation/components/ui/select";
import { Sprout, Check, X, Database } from "lucide-react";

const columns: ColumnDef<CropTypeResponse>[] = [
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
    key: "category",
    label: "Category",
    render: (c) =>
      c.category ? (
        <Badge variant="outline" className="text-[11px] font-normal">
          {c.category.name}
        </Badge>
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  },
  {
    key: "description",
    label: "Description",
    render: (c) => (
      <span className="text-[13px] text-muted-foreground max-w-[200px] truncate block">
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

function getStats(items: CropTypeResponse[], total: number): StatDef[] {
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

function CategorySelector({
  fields,
  setField,
  isLoading,
}: {
  fields: Record<string, string | boolean>;
  setField: (k: string, v: string | boolean) => void;
  isLoading: boolean;
}) {
  const { data: categories } = useQuery({
    queryKey: ["crop-categories-lookup"],
    queryFn: () => cropCategoriesApi.lookup(),
  });

  return (
    <div className="space-y-2">
      <Label>Crop Category</Label>
      <Select
        value={fields.categoryId as string}
        onValueChange={(v) => setField("categoryId", v ?? "")}
        disabled={isLoading}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select category" />
        </SelectTrigger>
        <SelectContent>
          {categories?.map((c) => (
            <SelectItem key={c.id} value={c.id}>
              {c.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export default function CropTypesPage() {
  const getDefaults = useCallback(
    (item: CropTypeResponse | null) => ({
      name: item?.name ?? "",
      code: item?.code ?? "",
      description: item?.description ?? "",
      categoryId: item?.categoryId ?? "",
    }),
    [],
  );

  return (
    <CrudPage<CropTypeResponse>
      title="Crop Types"
      description="Manage specific crop types within categories"
      entityName="Crop Type"
      queryKey="crop-types"
      permission="crop-types"
      icon={Sprout}
      api={cropTypesApi}
      columns={columns}
      getStats={getStats}
      renderFormDialog={({ open, onOpenChange, editItem, onSuccess }) => (
        <MasterDataFormDialog<CropTypeResponse>
          open={open}
          onOpenChange={onOpenChange}
          editItem={editItem}
          onSuccess={onSuccess}
          entityName="Crop Type"
          api={cropTypesApi}
          getDefaults={getDefaults}
          renderExtraFields={(fields, setField, isLoading) => (
            <CategorySelector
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
