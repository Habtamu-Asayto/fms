import api from "../../rbac/api/api-client";
import type {
  ApiResponse,
  PaginatedResponse,
  PaginationQuery,
} from "@/domain/shared/entities";

// import type {
//   ShipmentResponse, CreateShipmentRequest, UpdateShipmentRequest,
// } from "@/domain/tracking/entities";
import type {
  ShipmentResponse,  
} from "@/domain/tracking/entities";

// ── Shipments ────────────────────────────────────────────────────────────────
export const shipmentsApi = {
  getAll: async (
    params?: PaginationQuery & {
      isActive?: boolean;
      status?: string;
      originId?: string;
      destinationId?: string;
    },
  ) => {
    const { data } = await api.get<PaginatedResponse<ShipmentResponse>>(
      "/shipments",
      { params },
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<ApiResponse<ShipmentResponse>>(
      `/shipments/${id}`,
    );
    return data;
  },

  // create: async (payload: CreateShipmentRequest) => {
  //   const { data } = await api.post<ApiResponse<ShipmentResponse>>(
  //     "/shipments",
  //     payload,
  //   );
  //   return data;
  // },

  // update: async (id: string, payload: UpdateShipmentRequest) => {
  //   const { data } = await api.put<ApiResponse<ShipmentResponse>>(
  //     `/shipments/${id}`,
  //     payload,
  //   );
  //   return data;
  // },

  delete: async (id: string) => {
    const { data } = await api.delete<ApiResponse<null>>(
      `/shipments/${id}`,
    );
    return data;
  },

  // 🔎 Lookup (for dropdowns, linking, etc.)
  lookup: async () => {
    const { data } = await api.get<PaginatedResponse<ShipmentResponse>>(
      "/shipments",
      { params: { limit: 200, isActive: true } },
    );
    return data.data ?? [];
  },

  // 📦 By Status (useful for dashboards)
  byStatus: async (status: string) => {
    const { data } = await api.get<ApiResponse<ShipmentResponse[]>>(
      `/shipments/by-status/${status}`,
    );
    return data.data ?? [];
  },

  // 🚚 Tracking History (important for your system)
  trackingHistory: async (id: string) => {
    const { data } = await api.get<ApiResponse<any[]>>(
      `/shipments/${id}/tracking-history`,
    );
    return data.data ?? [];
  },
};