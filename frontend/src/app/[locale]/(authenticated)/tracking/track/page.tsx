"use client";

import { useCallback, useState } from "react";
import { TrackPage } from "@/presentation/components/shared";
import type { ColumnDef, StatDef } from "@/presentation/components/shared";
import { MasterDataFormDialog } from "@/presentation/components/shared";

import { Truck, Check, Clock, AlertCircle } from "lucide-react";

// 🔁 Replace with your real API
import { shipmentsApi } from "@/infrastructure/tracking/api";

// 🔁 Replace with your real type if exists
interface ShipmentResponse {
  id: string;
  trackingNumber: string;
  origin: string;
  destination: string;
  status:
    | "IN_WAREHOUSE"
    | "IN_TRANSIT_UNION"
    | "IN_DISTRIBUTION"
    | "OUT_FOR_DELIVERY"
    | "DELIVERED"
    | "DELAYED"
    | "CANCELLED";
  createdAt: string;
  isActive: boolean;
  name: string;
  code: string;
  description?: string | null;
}

// ---------------- Status Colors ----------------

const statusColors: Record<string, string> = {
  IN_WAREHOUSE: "bg-blue-100 text-blue-700",
  IN_TRANSIT_UNION: "bg-amber-100 text-amber-700",
  IN_DISTRIBUTION: "bg-purple-100 text-purple-700",
  OUT_FOR_DELIVERY: "bg-green-100 text-green-700",
  DELIVERED: "bg-emerald-100 text-emerald-700",
  DELAYED: "bg-red-100 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-700",
};

// ---------------- Columns ----------------

const columns: ColumnDef<ShipmentResponse>[] = [
  {
    key: "trackingNumber",
    label: "Tracking",
    className: "w-[180px]",
    render: (s) => (
      <span className="font-mono text-sm font-medium">{s.trackingNumber}</span>
    ),
  },
  {
    key: "origin",
    label: "Origin",
    render: (s) => (
      <span className="text-sm text-muted-foreground">{s.origin}</span>
    ),
  },
  {
    key: "destination",
    label: "Destination",
    render: (s) => (
      <span className="text-sm text-muted-foreground">{s.destination}</span>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (s) => (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium ${
          statusColors[s.status] || "bg-gray-100 text-gray-700"
        }`}
      >
        {s.status.replace(/_/g, " ")}
      </span>
    ),
  },
  {
    key: "createdAt",
    label: "Date",
    render: (s) => (
      <span className="text-xs text-muted-foreground">
        {new Date(s.createdAt).toLocaleDateString()}
      </span>
    ),
  },
];

// ---------------- Stats ----------------

function getStats(items: ShipmentResponse[], total: number): StatDef[] {
  return [
    {
      label: "Total Shipments",
      value: total,
      icon: Truck,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
    },
    {
      label: "Delivered",
      value: items.filter((s) => s.status === "DELIVERED").length,
      icon: Check,
      iconBg: "bg-emerald-50 dark:bg-emerald-950/30",
      iconColor: "text-emerald-600",
    },
    {
      label: "In Transit",
      value: items.filter((s) =>
        ["IN_TRANSIT_UNION", "IN_DISTRIBUTION", "OUT_FOR_DELIVERY"].includes(
          s.status,
        ),
      ).length,
      icon: Clock,
      iconBg: "bg-amber-50 dark:bg-amber-950/30",
      iconColor: "text-amber-600",
    },
    {
      label: "Delayed",
      value: items.filter((s) => s.status === "DELAYED").length,
      icon: AlertCircle,
      iconBg: "bg-red-50 dark:bg-red-950/30",
      iconColor: "text-red-600",
    },
  ];
}

// Mock data for tracked
const mockShipments: ShipmentResponse[] = [
  {
    id: "1",
    trackingNumber: "TRK-2026-1001",
    code: "TRK-2026-1001",
    origin: "Addis Ababa",
    destination: "Bahir Dar",
    status: "IN_TRANSIT_UNION",
    createdAt: new Date().toISOString(),
    isActive: true,
    name: "TRK-2026-1001",
  },
  {
    id: "2",
    trackingNumber: "TRK-2026-1002",
    code: "TRK-2026-1002",
    origin: "Adama",
    destination: "Hawassa",
    status: "DELIVERED",
    createdAt: new Date().toISOString(),
    isActive: true,
    name: "TRK-2026-1002",
  },
  {
    id: "3",
    trackingNumber: "TRK-2026-1003",
    code: "TRK-2026-1003",
    origin: "Dire Dawa",
    destination: "Mekelle",
    status: "DELAYED",
    createdAt: new Date().toISOString(),
    isActive: true,
    name: "TRK-2026-1003",
  },
  {
    id: "4",
    trackingNumber: "TRK-2026-1004",
    code: "TRK-2026-1004",
    origin: "Dire Dawa",
    destination: "Mekelle",
    status: "DELAYED",
    createdAt: new Date().toISOString(),
    isActive: true,
    name: "TRK-2026-1004",
  },
  {
    id: "5",
    trackingNumber: "TRK-2026-1005",
    code: "TRK-2026-1005",
    origin: "Dire Dawa",
    destination: "Mekelle",
    status: "DELAYED",
    createdAt: new Date().toISOString(),
    isActive: true,
    name: "TRK-2026-1005",
  },
  {
    id: "6",
    trackingNumber: "TRK-2026-1006",
    code: "TRK-2026-1006",
    origin: "Dire Dawa",
    destination: "Mekelle",
    status: "DELAYED",
    createdAt: new Date().toISOString(),
    isActive: true,
    name: "TRK-2026-1006",
  },
  {
    id: "7",
    trackingNumber: "TRK-2026-1007",
    code: "TRK-2026-1007",
    origin: "Dire Dawa",
    destination: "Mekelle",
    status: "DELAYED",
    createdAt: new Date().toISOString(),
    isActive: true,
    name: "TRK-2026-1007",
  },
];

const mockApi = {
  getAll: async (params?: any) => {
    const page = params?.page ?? 1;
    const limit = params?.limit ?? 10;

    const total = mockShipments.length;
    const totalPages = Math.ceil(total / limit);

    return {
      data: mockShipments.slice(0, limit), // simulate pagination
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  },

  delete: async (id: string) => {
    console.log("Mock delete:", id);
    return {};
  },
};
// ---------------- Page ----------------

export default function TrackingPage() {
  // Default values for form (create/edit)
  const getDefaults = useCallback(
    (item: ShipmentResponse | null) => ({
      name: item?.name ?? "",
      code: item?.code ?? item?.trackingNumber ?? "",
      description: item?.description ?? "",
      trackingNumber: item?.trackingNumber ?? "",
      origin: item?.origin ?? "",
      destination: item?.destination ?? "",
    }),
    [],
  );

  return (
    <TrackPage<ShipmentResponse>
      title="Shipments"
      description="Track fertilizer movement from warehouse → union → distribution → delivery"
      entityName="Shipment"
      queryKey="shipments"
      permission="tracking"
      icon={Truck}
      api={mockApi}
      columns={columns}
      getStats={getStats}
      renderFormDialog={({ open, onOpenChange, editItem, onSuccess }) => (
        <MasterDataFormDialog<ShipmentResponse>
          open={open}
          onOpenChange={onOpenChange}
          editItem={editItem}
          onSuccess={onSuccess}
          entityName="Shipment"
          api={shipmentsApi}
          getDefaults={getDefaults}
          showDescription={false}
        />
      )}
    />
  );
}
