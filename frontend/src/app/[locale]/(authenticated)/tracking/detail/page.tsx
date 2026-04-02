"use client";

import type {
  ShipmentLocation,
  ShipmentStatusUpdate,
} from "@/domain/tracking";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/presentation/components/ui/card";
import { Button } from "@/presentation/components/ui/button";
import { RefreshCw } from "lucide-react";
import { TrackingMap } from "@/presentation/components/shared";
import { Timeline } from "@/presentation/components/shared";
import { NotificationPage } from "@/presentation/components/shared/track/notification-center";

// TimeLine mock
// / Mock data
const mockUpdates: ShipmentStatusUpdate[] = [
  {
    id: "upd-1",
    shipmentId: "ship-1001",
    status: "IN_WAREHOUSE",
    message: "Shipment departed from central warehouse",
    timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(), // 1 hour ago
  },
  {
    id: "upd-2",
    shipmentId: "ship-1001",
    status: "IN_TRANSIT_UNION",
    message: "Checked at union checkpoint",
    timestamp: new Date(Date.now() - 50 * 60 * 1000).toISOString(),
  },
  {
    id: "upd-3",
    shipmentId: "ship-1001",
    status: "IN_DISTRIBUTION",
    message: "Arrived at distribution center",
    timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: "upd-4",
    shipmentId: "ship-1001",
    status: "OUT_FOR_DELIVERY",
    message: "Out for delivery",
    timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
  },
];

export const mockShipmentLocations: ShipmentLocation[] = [
  {
    id: "loc-1",
    shipmentId: "ship-1001",
    latitude: 9.03,
    longitude: 38.74,
    location: "Warehouse - Addis Ababa",
    description: "Shipment departed from central warehouse",
    timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(), // 1 hour ago
  },
  {
    id: "loc-2",
    shipmentId: "ship-1001",
    latitude: 9.035,
    longitude: 38.75,
    location: "Union Checkpoint - Akaki",
    description: "Checked at union checkpoint",
    timestamp: new Date(Date.now() - 50 * 60 * 1000).toISOString(),
  },
  {
    id: "loc-3",
    shipmentId: "ship-1001",
    latitude: 9.04,
    longitude: 38.76,
    location: "Highway Rest Stop",
    description: "In transit",
    timestamp: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
  },
  {
    id: "loc-4",
    shipmentId: "ship-1001",
    latitude: 9.05,
    longitude: 38.77,
    location: "Distribution Center - Sebeta",
    description: "Arrived at distribution center",
    timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: "loc-5",
    shipmentId: "ship-1001",
    latitude: 9.06,
    longitude: 38.78,
    location: "Final Delivery - Bishoftu",
    description: "Out for delivery",
    timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
  },
];

interface TimelineProps {
  updates: ShipmentStatusUpdate[];
}

const tstatusColors = {
  IN_WAREHOUSE: "bg-blue-500",
  IN_TRANSIT_UNION: "bg-amber-500",
  IN_DISTRIBUTION: "bg-purple-500",
  OUT_FOR_DELIVERY: "bg-green-500",
  DELIVERED: "bg-emerald-600",
  DELAYED: "bg-red-500",
  CANCELLED: "bg-gray-500",
};

const tstatusLabels = {
  IN_WAREHOUSE: "In Warehouse",
  IN_TRANSIT_UNION: "In Transit (Union)",
  IN_DISTRIBUTION: "In Distribution",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  DELAYED: "Delayed",
  CANCELLED: "Cancelled",
};

// ---------------- Sample Shipment Data ----------------

interface Shipment {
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
}

// Generate sample shipments
const sampleShipments: Shipment[] = Array.from({ length: 50 }).map((_, i) => {
  const statuses: Shipment["status"][] = [
    "IN_WAREHOUSE",
    "IN_TRANSIT_UNION",
    "IN_DISTRIBUTION",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "DELAYED",
    "CANCELLED",
  ];
  const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
  const randomDate = new Date();
  randomDate.setDate(randomDate.getDate() - Math.floor(Math.random() * 10));
  return {
    id: `SHP-${1000 + i}`,
    trackingNumber: `TRK-2026-${1000 + i}`,
    origin: `Warehouse ${Math.ceil(Math.random() * 5)}`,
    destination: `Customer ${Math.ceil(Math.random() * 50)}`,
    status: randomStatus,
    createdAt: randomDate.toISOString(),
  };
});

// ---------------- Chart Helpers ----------------

const chartColors = [
  "#3b82f6",
  "#f59e0b",
  "#a855f7",
  "#10b981",
  "#059669",
  "#ef4444",
  "#6b7280",
];

function processAnalytics(shipments: Shipment[]) {
  const statusCounts: Record<string, number> = {};
  const dailyCounts: Record<string, number> = {};
  const statusTrendData: Record<string, any> = {};

  shipments.forEach((shipment) => {
    const date = new Date(shipment.createdAt).toLocaleDateString();
    statusCounts[shipment.status] = (statusCounts[shipment.status] || 0) + 1;
    dailyCounts[date] = (dailyCounts[date] || 0) + 1;

    if (!statusTrendData[date]) statusTrendData[date] = { date };
    statusTrendData[date][shipment.status] =
      (statusTrendData[date][shipment.status] || 0) + 1;
  });

  const statusDistribution = Object.entries(statusCounts).map(
    ([status, count]) => ({
      status,
      count,
    }),
  );

  const dailyVolume = Object.entries(dailyCounts)
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const statusTrend = Object.values(statusTrendData).sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );

  return {
    totalShipments: shipments.length,
    statusDistribution,
    dailyVolume,
    statusTrend,
  };
}

function getStats(shipments: Shipment[]) {
  const total = shipments.length;
  const delivered = shipments.filter((s) => s.status === "DELIVERED").length;
  const inTransit = shipments.filter(
    (s) =>
      s.status === "IN_TRANSIT_UNION" ||
      s.status === "IN_DISTRIBUTION" ||
      s.status === "OUT_FOR_DELIVERY",
  ).length;
  const delayed = shipments.filter((s) => s.status === "DELAYED").length;

  return [
    { label: "Total Shipments", value: total },
    { label: "Delivered", value: delivered, color: "#10b981" },
    { label: "In Transit", value: inTransit, color: "#f59e0b" },
    { label: "Delayed", value: delayed, color: "#ef4444" },
  ];
}

// ---------------- Main Component ----------------

export default function DashboardAnalytics() {
  const router = useRouter();
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    trackingNumber: "",
    origin: "",
    destination: "",
  });

  const statusColors: Record<string, string> = {
    IN_WAREHOUSE: "bg-blue-100 text-blue-800",
    IN_TRANSIT_UNION: "bg-amber-100 text-amber-800",
    IN_DISTRIBUTION: "bg-purple-100 text-purple-800",
    OUT_FOR_DELIVERY: "bg-green-100 text-green-800",
    DELIVERED: "bg-emerald-100 text-emerald-800",
    DELAYED: "bg-red-100 text-red-800",
    CANCELLED: "bg-gray-100 text-gray-800",
  };

  useEffect(() => {
    // Load sample data
    setShipments(sampleShipments);
    setAnalytics(processAnalytics(sampleShipments));
  }, []);

  const filteredShipments = shipments.filter(
    (s) =>
      s.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.destination.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleCreateShipment = (e: React.FormEvent) => {
    e.preventDefault();
    const newShipment: Shipment = {
      id: `SHP-${shipments.length + 1000}`,
      ...formData,
      status: "IN_WAREHOUSE",
      createdAt: new Date().toISOString(),
    };
    const updated = [newShipment, ...shipments];
    setShipments(updated);
    setAnalytics(processAnalytics(updated));
    setFormData({ trackingNumber: "", origin: "", destination: "" });
    setShowCreateForm(false);
  };

  if (!analytics) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-gray-600 text-sm mb-2">TRACKING NUMBER</p>
            <h1 className="text-2xl font-bold font-mono">TRK-2026-1001</h1>
          </div>

          <div className="flex gap-2">
            <Button variant="outline">
              <RefreshCw className="w-4 h-4 mr-2" /> Refresh
            </Button>

            <Button className="bg-green-600 hover:bg-green-700">
              Live Off
            </Button>
          </div>
        </div>
      </div>

      {/* Status Overview */}
      <Card className="p-6 mb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-gray-500 font-semibold">STATUS</p>
            <span className="inline-block px-3 py-1 mt-2 rounded-full text-sm font-medium">
              In Transit
            </span>
          </div>

          <div>
            <p className="text-xs text-gray-500 font-semibold">ORIGIN</p>
            <p className="mt-2 font-medium">Addis Ababa</p>
          </div>

          <div>
            <p className="text-xs text-gray-500 font-semibold">DESTINATION</p>
            <p className="mt-2 font-medium">Bahir Dar</p>
          </div>

          <div>
            <p className="text-xs text-gray-500 font-semibold">CREATED</p>
            <p className="mt-2 font-medium">
              {new Date().toLocaleDateString()}
            </p>
          </div>
        </div>
      </Card>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Route</h2>
            <TrackingMap
              locations={mockShipmentLocations}
              origin="Warehouse - Addis Ababa"
              destination="Final Delivery - Bahirdar"
            />
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-6">Tracking History</h2>
            <Timeline
              updates={mockUpdates}
              origin="Warehouse - Addis Ababa"
              destination="Final Delivery - Bahirdar"
            />
          </Card>
        </div>

        {/* Right */}
        <div>
          <Card className="p-6">
            {/* Notifications */}
            <NotificationPage />
          </Card>
        </div>
      </div>
    </div>
  );
}
