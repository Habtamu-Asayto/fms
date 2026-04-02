import api from "../../rbac/api/api-client";
import type {
  ApiResponse,
  PaginatedResponse,
  PaginationQuery,
} from "@/domain/shared/entities";
import type {
  FarmerResponse,
  CreateFarmerRequest,
  UpdateFarmerRequest,
} from "@/domain/demand/entities";

export const farmersApi = {
  getAll: async (params?: PaginationQuery & { isActive?: boolean }) => {
    const { data } = await api.get<PaginatedResponse<FarmerResponse>>(
      "/farmers",
      { params },
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<ApiResponse<FarmerResponse>>(
      `/farmers/${id}`,
    );
    return data;
  },

  create: async (payload: CreateFarmerRequest) => {
    const { data } = await api.post<ApiResponse<FarmerResponse>>(
      "/farmers",
      payload,
    );
    return data;
  },

  update: async (id: string, payload: UpdateFarmerRequest) => {
    const { data } = await api.put<ApiResponse<FarmerResponse>>(
      `/farmers/${id}`,
      payload,
    );
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete<ApiResponse<null>>(`/farmers/${id}`);
    return data;
  },
};
