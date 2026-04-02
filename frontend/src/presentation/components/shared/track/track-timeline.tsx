"use client";

import type { ShipmentStatusUpdate } from "@/domain/tracking";

interface TimelineProps {
  updates: ShipmentStatusUpdate[];
  origin: string;
  destination: string;
}

const tstatusColors: Record<string, string> = {
  IN_WAREHOUSE: "bg-blue-500",
  IN_TRANSIT_UNION: "bg-amber-500",
  IN_DISTRIBUTION: "bg-purple-500",
  OUT_FOR_DELIVERY: "bg-green-500",
  DELIVERED: "bg-emerald-600",
  DELAYED: "bg-red-500",
  CANCELLED: "bg-gray-500",
};

const tstatusLabels: Record<string, string> = {
  IN_WAREHOUSE: "In Warehouse",
  IN_TRANSIT_UNION: "In Transit (Union)",
  IN_DISTRIBUTION: "In Distribution",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  DELAYED: "Delayed",
  CANCELLED: "Cancelled",
};

export function Timeline({ updates, origin, destination }: TimelineProps) {
  const currentUpdate = updates[updates.length - 1];

  return (
    <div className="w-full bg-gradient-to-b from-blue-50 to-white rounded-lg border border-gray-200 overflow-hidden p-6">
      <div className="space-y-6 max-w-md mx-auto">
        {/* Origin */}
        <div className="flex items-start gap-4">
          <div className="w-3 h-3 rounded-full bg-blue-600 mt-1.5 flex-shrink-0" />
          <div>
            <p className="text-xs font-semibold text-gray-500">ORIGIN</p>
            <p className="text-sm font-medium text-gray-900">{origin}</p>
          </div>
        </div>

        {/* Vertical Line */}
        <div className="flex justify-center">
          <div className="w-1 h-12 bg-gradient-to-b from-blue-600 to-amber-500" />
        </div>

        {/* Updates */}
        {updates.map((update, idx) => (
          <div
            key={update.id}
            className={`flex items-start gap-4 p-4 rounded-lg border ${
              currentUpdate.id === update.id
                ? "border-amber-200 bg-white"
                : "border-gray-100 bg-gray-50"
            }`}
          >
            <div
              className={`w-3 h-3 rounded-full mt-1.5 flex-shrink-0 ${
                tstatusColors[update.status]
              }`}
            />
            <div className="flex-1">
              <p className="text-xs font-semibold text-gray-500">
                {tstatusLabels[update.status]}
              </p>
              {update.message && (
                <p className="text-sm text-gray-900 mt-1">{update.message}</p>
              )}
              <p className="text-xs text-gray-400 mt-1">
                {new Date(update.timestamp).toLocaleString()}
              </p>
            </div>
          </div>
        ))}

        {/* Vertical Line */}
        <div className="flex justify-center">
          <div className="w-1 h-12 bg-gradient-to-b from-amber-500 to-emerald-500" />
        </div>

        {/* Destination */}
        <div className="flex items-start gap-4">
          <div className="w-3 h-3 rounded-full bg-emerald-600 mt-1.5 flex-shrink-0" />
          <div>
            <p className="text-xs font-semibold text-gray-500">DESTINATION</p>
            <p className="text-sm font-medium text-gray-900">{destination}</p>
          </div>
        </div>
      </div>
    </div>
  );
}