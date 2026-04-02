import api from "../../rbac/api/api-client";
import type {
  ApiResponse,
  PaginatedResponse,
  PaginationQuery,
} from "@/domain/shared/entities";

import { WarehouseResponse, CreateWarehouseRequest, UpdateWarehouseRequest } from "@/domain/warehouse";

export const warehouseApi = {
  getAll: async (params?: PaginationQuery & { isActive?: boolean }) => {
    const { data } = await api.get<PaginatedResponse<WarehouseResponse>>(
      "/warehouses",
      { params },
    );
    return data;
  },
  getById: async (id: string) => {
    const { data } = await api.get<WarehouseResponse>(`/warehouses/${id}`);
    return data;
  },
  create: async (data: CreateWarehouseRequest) => {
    const { data: responseData } = await api.post<WarehouseResponse>(
      "/warehouses",
      { data },
    );
    return responseData;
  },
  update: async (id: string, data: UpdateWarehouseRequest) => {
    const { data: responseData } = await api.patch<WarehouseResponse>(
      `/warehouses/${id}`,
      { data },
    );
    return responseData;
  },
  delete: async (id: string) => {
    await api.delete(`/warehouses/${id}`);
  },
  lookup: (kebeleId?: string) =>
    api.get<ApiResponse<{ id: string; name: string; code: string }[]>>(
      "/warehouses/lookup",
      { params: kebeleId ? { kebeleId } : {} },
    ),
};