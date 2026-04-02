"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { warehouseApi } from "@/infrastructure/warehouse";
import type {
  CreateWarehouseRequest,
  UpdateWarehouseRequest,
  WarehouseResponse,
} from "@/domain/warehouse/entities";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/presentation/components/ui/dialog";
import { Button } from "@/presentation/components/ui/button";
import { Input } from "@/presentation/components/ui/input";
import { Label } from "@/presentation/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/presentation/components/ui/select";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import {
  kebelesApi,
  regionsApi,
  woredasApi,
  zonesApi,
} from "@/infrastructure/geography";

interface Props {
  warehouse?: WarehouseResponse | null;
  open: boolean;
  onClose: () => void;
}

interface WarehouseFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  warehouse: WarehouseResponse | null;
  onSuccess: () => void;
}

export function WarehouseFormDialog({
  open,
  onOpenChange,
  warehouse,
  onSuccess,
}: WarehouseFormDialogProps) {
  const isEdit = !!warehouse;

  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [capacity, setCapacity] = useState("");

  // Geography cascading state
  const [regionId, setRegionId] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [woredaId, setWoredaId] = useState("");
  const [kebeleId, setKebeleId] = useState("");

  const { data: regions } = useQuery({
    queryKey: ["regions-lookup"],
    queryFn: () => regionsApi.lookup(),
    enabled: open,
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

  /** Base UI shows raw value when options are not mounted yet; resolve label from cache or edit payload */
  const labelRegion = (v: unknown) => {
    const id = v != null && v !== "" ? String(v) : "";
    if (!id) return null;
    return (
      regions?.find((r) => r.id === id)?.name ??
      (warehouse?.region?.id === id ? warehouse.region.name : null) ??
      id
    );
  };
  const labelZone = (v: unknown) => {
    const id = v != null && v !== "" ? String(v) : "";
    if (!id) return null;
    return (
      zones?.find((z) => z.id === id)?.name ??
      (warehouse?.zone?.id === id ? warehouse.zone.name : null) ??
      id
    );
  };
  const labelWoreda = (v: unknown) => {
    const id = v != null && v !== "" ? String(v) : "";
    if (!id) return null;
    return (
      woredas?.find((w) => w.id === id)?.name ??
      (warehouse?.woreda?.id === id ? warehouse.woreda.name : null) ??
      id
    );
  };
  const labelKebele = (v: unknown) => {
    const id = v != null && v !== "" ? String(v) : "";
    if (!id) return null;
    return (
      kebeles?.find((k) => k.id === id)?.name ??
      (warehouse?.kebele?.id === id ? warehouse.kebele.name : null) ??
      id
    );
  };

  useEffect(() => {
    if (open) {
      if (warehouse) {
        setName(warehouse.name);
        setLocation(warehouse.location);
        setCapacity(warehouse.capacity?.toString() ?? "");
        setRegionId(warehouse.region?.id ?? "");
        setZoneId(warehouse.zone?.id ?? "");
        setWoredaId(warehouse.woreda?.id ?? "");
        setKebeleId(warehouse.kebele?.id ?? "");
      } else {
        setName("");
        setLocation("");
        setCapacity("");
        setRegionId("");
        setZoneId("");
        setWoredaId("");
        setKebeleId("");
      }
    }
  }, [open, warehouse]);

  const createMutation = useMutation({
    mutationFn: (data: CreateWarehouseRequest) => warehouseApi.create(data),
    onSuccess: () => {
      toast.success("Warehouse created successfully");
      onSuccess();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to create warehouse");
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: UpdateWarehouseRequest) =>
      warehouseApi.update(warehouse!.id, data),
    onSuccess: () => {
      toast.success("Warehouse updated successfully");
      onSuccess();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to update warehouse");
    },
  });

  const isLoading = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const geoFields = {
      regionId: regionId || undefined,
      zoneId: zoneId || undefined,
      woredaId: woredaId || undefined,
      kebeleId: kebeleId || undefined,
    };

    const parsedCap = parseInt(capacity, 10);
    const capacityNum = Number.isFinite(parsedCap) ? parsedCap : undefined;

    if (isEdit) {
      updateMutation.mutate({
        name,
        location,
        ...(capacityNum !== undefined ? { capacity: capacityNum } : {}),
        ...geoFields,
      });
    } else {
      createMutation.mutate({
        name,
        location,
        capacity: capacityNum ?? 0,
        ...geoFields,
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[560px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit warehouse" : "Create warehouse"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update warehouse details and geography assignment."
              : "Add a new warehouse and assign it to geography."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Warehouse Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="capacity">Capacity</Label>
              <Input
                id="capacity"
                type="number"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Geography assignment */}
          <div className="space-y-3">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Geography Assignment
            </Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Region</Label>
                <Select
                  value={regionId}
                  onValueChange={(v) => {
                    setRegionId(v ?? "");
                    setZoneId("");
                    setWoredaId("");
                    setKebeleId("");
                  }}
                  disabled={isLoading}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select region">
                      {(v) => labelRegion(v)}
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
                  value={zoneId}
                  onValueChange={(v) => {
                    setZoneId(v ?? "");
                    setWoredaId("");
                    setKebeleId("");
                  }}
                  disabled={isLoading || !regionId}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue
                      placeholder={
                        regionId ? "Select zone" : "Select region first"
                      }
                    >
                      {(v) => labelZone(v)}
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
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Woreda</Label>
                <Select
                  value={woredaId}
                  onValueChange={(v) => {
                    setWoredaId(v ?? "");
                    setKebeleId("");
                  }}
                  disabled={isLoading || !zoneId}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue
                      placeholder={
                        zoneId ? "Select woreda" : "Select zone first"
                      }
                    >
                      {(v) => labelWoreda(v)}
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
              <div className="space-y-2">
                <Label>Kebele</Label>
                <Select
                  value={kebeleId}
                  onValueChange={(v) => setKebeleId(v ?? "")}
                  disabled={isLoading || !woredaId}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue
                      placeholder={
                        woredaId ? "Select kebele" : "Select woreda first"
                      }
                    >
                      {(v) => labelKebele(v)}
                    </SelectValue>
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
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEdit ? "Save changes" : "Create warehouse"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
