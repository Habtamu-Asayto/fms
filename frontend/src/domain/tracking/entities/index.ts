export type ShipmentTrackingStatus =
  | "IN_WAREHOUSE"
  | "IN_TRANSIT_UNION"
  | "IN_DISTRIBUTION"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "DELAYED"
  | "CANCELLED";

/** Timeline / status history row (UI + API shape). */
export interface ShipmentStatusUpdate {
  id: string;
  shipmentId: string;
  status: ShipmentTrackingStatus;
  message: string;
  timestamp: string;
}

/** Map pin / GPS point for tracking UI. */
export interface ShipmentLocation {
  id: string;
  shipmentId: string;
  latitude: number;
  longitude: number;
  location: string;
  description: string;
  timestamp: string;
}

export type ShipmentNotificationType = "status_update" | "delivery" | "alert";

export interface ShipmentNotification {
  id: string;
  type: ShipmentNotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

// ── Shipment Response ────────────────────────────────────────────────────────
export interface ShipmentResponse {
  id: string;

  trackingNumber: string;

  origin: string;
  destination: string;

  status: ShipmentTrackingStatus;

  isActive: boolean;

  createdAt: string;
  updatedAt: string;

  // 👉 required for CrudPage generic (important!)
  name: string;
}
