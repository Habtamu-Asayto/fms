import api from "../../rbac/api/api-client";
import type {
  ApiResponse,
  PaginatedResponse,
  PaginationQuery,
} from "@/domain/shared/entities";
import type {
  FertilizerTypeResponse,
  CropCategoryResponse,
  CropTypeResponse,
  SeasonResponse,
  BudgetYearResponse,
  UnionResponse,
  DestinationResponse,
  PrimaryCooperativeResponse,
  CreateMasterDataRequest,
  UpdateMasterDataRequest,
  CreateCropTypeRequest,
  UpdateCropTypeRequest,
  CreateBudgetYearRequest,
  UpdateBudgetYearRequest,
  CreateUnionRequest,
  UpdateUnionRequest,
  CreateDestinationRequest,
  UpdateDestinationRequest,
  CreatePrimaryCooperativeRequest,
  UpdatePrimaryCooperativeRequest,
} from "@/domain/master-data/entities";

// ── Fertilizer Types ─────────────────────────────────────────────────────────
export const fertilizerTypesApi = {
  getAll: async (params?: PaginationQuery & { isActive?: boolean }) => {
    const { data } = await api.get<PaginatedResponse<FertilizerTypeResponse>>(
      "/fertilizer-types",
      { params },
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<ApiResponse<FertilizerTypeResponse>>(
      `/fertilizer-types/${id}`,
    );
    return data;
  },

  create: async (payload: CreateMasterDataRequest) => {
    const { data } = await api.post<ApiResponse<FertilizerTypeResponse>>(
      "/fertilizer-types",
      payload,
    );
    return data;
  },

  update: async (id: string, payload: UpdateMasterDataRequest) => {
    const { data } = await api.put<ApiResponse<FertilizerTypeResponse>>(
      `/fertilizer-types/${id}`,
      payload,
    );
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete<ApiResponse<null>>(
      `/fertilizer-types/${id}`,
    );
    return data;
  },

  lookup: async () => {
    const { data } = await api.get<PaginatedResponse<FertilizerTypeResponse>>(
      "/fertilizer-types",
      { params: { limit: 200, isActive: true } },
    );
    return data.data ?? [];
  },
};

// ── Crop Categories ──────────────────────────────────────────────────────────
export const cropCategoriesApi = {
  getAll: async (params?: PaginationQuery & { isActive?: boolean }) => {
    const { data } = await api.get<PaginatedResponse<CropCategoryResponse>>(
      "/crop-categories",
      { params },
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<ApiResponse<CropCategoryResponse>>(
      `/crop-categories/${id}`,
    );
    return data;
  },

  create: async (payload: CreateMasterDataRequest) => {
    const { data } = await api.post<ApiResponse<CropCategoryResponse>>(
      "/crop-categories",
      payload,
    );
    return data;
  },

  update: async (id: string, payload: UpdateMasterDataRequest) => {
    const { data } = await api.put<ApiResponse<CropCategoryResponse>>(
      `/crop-categories/${id}`,
      payload,
    );
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete<ApiResponse<null>>(
      `/crop-categories/${id}`,
    );
    return data;
  },

  lookup: async () => {
    const { data } = await api.get<PaginatedResponse<CropCategoryResponse>>(
      "/crop-categories",
      { params: { limit: 200, isActive: true } },
    );
    return data.data ?? [];
  },
};

// ── Crop Types ───────────────────────────────────────────────────────────────
export const cropTypesApi = {
  getAll: async (
    params?: PaginationQuery & { isActive?: boolean; categoryId?: string },
  ) => {
    const { data } = await api.get<PaginatedResponse<CropTypeResponse>>(
      "/crop-types",
      { params },
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<ApiResponse<CropTypeResponse>>(
      `/crop-types/${id}`,
    );
    return data;
  },

  create: async (payload: CreateCropTypeRequest) => {
    const { data } = await api.post<ApiResponse<CropTypeResponse>>(
      "/crop-types",
      payload,
    );
    return data;
  },

  update: async (id: string, payload: UpdateCropTypeRequest) => {
    const { data } = await api.put<ApiResponse<CropTypeResponse>>(
      `/crop-types/${id}`,
      payload,
    );
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete<ApiResponse<null>>(`/crop-types/${id}`);
    return data;
  },

  byCategory: async (categoryId: string) => {
    const { data } = await api.get<ApiResponse<CropTypeResponse[]>>(
      `/crop-types/by-category/${categoryId}`,
    );
    return data.data ?? [];
  },
};

// ── Seasons ──────────────────────────────────────────────────────────────────
export const seasonsApi = {
  getAll: async (params?: PaginationQuery & { isActive?: boolean }) => {
    const { data } = await api.get<PaginatedResponse<SeasonResponse>>(
      "/seasons",
      { params },
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<ApiResponse<SeasonResponse>>(
      `/seasons/${id}`,
    );
    return data;
  },

  create: async (payload: CreateMasterDataRequest) => {
    const { data } = await api.post<ApiResponse<SeasonResponse>>(
      "/seasons",
      payload,
    );
    return data;
  },

  update: async (id: string, payload: UpdateMasterDataRequest) => {
    const { data } = await api.put<ApiResponse<SeasonResponse>>(
      `/seasons/${id}`,
      payload,
    );
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete<ApiResponse<null>>(`/seasons/${id}`);
    return data;
  },
};

// ── Budget Years ─────────────────────────────────────────────────────────────
export const budgetYearsApi = {
  getAll: async (params?: PaginationQuery & { isActive?: boolean }) => {
    const { data } = await api.get<PaginatedResponse<BudgetYearResponse>>(
      "/budget-years",
      { params },
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<ApiResponse<BudgetYearResponse>>(
      `/budget-years/${id}`,
    );
    return data;
  },

  create: async (payload: CreateBudgetYearRequest) => {
    const { data } = await api.post<ApiResponse<BudgetYearResponse>>(
      "/budget-years",
      payload,
    );
    return data;
  },

  update: async (id: string, payload: UpdateBudgetYearRequest) => {
    const { data } = await api.put<ApiResponse<BudgetYearResponse>>(
      `/budget-years/${id}`,
      payload,
    );
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete<ApiResponse<null>>(`/budget-years/${id}`);
    return data;
  },
};

// ── Unions ────────────────────────────────────────────────────────────────────
export const unionsApi = {
  getAll: async (
    params?: PaginationQuery & { isActive?: boolean; woredaId?: string },
  ) => {
    const { data } = await api.get<PaginatedResponse<UnionResponse>>(
      "/unions",
      { params },
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<ApiResponse<UnionResponse>>(`/unions/${id}`);
    return data;
  },

  create: async (payload: CreateUnionRequest) => {
    const { data } = await api.post<ApiResponse<UnionResponse>>(
      "/unions",
      payload,
    );
    return data;
  },

  update: async (id: string, payload: UpdateUnionRequest) => {
    const { data } = await api.put<ApiResponse<UnionResponse>>(
      `/unions/${id}`,
      payload,
    );
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete<ApiResponse<null>>(`/unions/${id}`);
    return data;
  },

  byWoreda: async (woredaId: string) => {
    const { data } = await api.get<ApiResponse<UnionResponse[]>>(
      `/unions/by-woreda/${woredaId}`,
    );
    return data.data ?? [];
  },
};

// ── Destinations ─────────────────────────────────────────────────────────────
export const destinationsApi = {
  getAll: async (
    params?: PaginationQuery & { isActive?: boolean; woredaId?: string },
  ) => {
    const { data } = await api.get<PaginatedResponse<DestinationResponse>>(
      "/destinations",
      { params },
    );
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<ApiResponse<DestinationResponse>>(
      `/destinations/${id}`,
    );
    return data;
  },

  create: async (payload: CreateDestinationRequest) => {
    const { data } = await api.post<ApiResponse<DestinationResponse>>(
      "/destinations",
      payload,
    );
    return data;
  },

  update: async (id: string, payload: UpdateDestinationRequest) => {
    const { data } = await api.put<ApiResponse<DestinationResponse>>(
      `/destinations/${id}`,
      payload,
    );
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete<ApiResponse<null>>(`/destinations/${id}`);
    return data;
  },

  byWoreda: async (woredaId: string) => {
    const { data } = await api.get<ApiResponse<DestinationResponse[]>>(
      `/destinations/by-woreda/${woredaId}`,
    );
    return data.data ?? [];
  },
};

// ── Primary Cooperatives ────────────────────────────────────────────────────
export const cooperativesApi = {
  getAll: async (
    params?: PaginationQuery & {
      isActive?: boolean;
      unionId?: string;
      kebeleId?: string;
    },
  ) => {
    const { data } = await api.get<
      PaginatedResponse<PrimaryCooperativeResponse>
    >("/cooperatives", { params });
    return data;
  },

  getById: async (id: string) => {
    const { data } = await api.get<ApiResponse<PrimaryCooperativeResponse>>(
      `/cooperatives/${id}`,
    );
    return data;
  },

  create: async (payload: CreatePrimaryCooperativeRequest) => {
    const { data } = await api.post<ApiResponse<PrimaryCooperativeResponse>>(
      "/cooperatives",
      payload,
    );
    return data;
  },

  update: async (id: string, payload: UpdatePrimaryCooperativeRequest) => {
    const { data } = await api.put<ApiResponse<PrimaryCooperativeResponse>>(
      `/cooperatives/${id}`,
      payload,
    );
    return data;
  },

  delete: async (id: string) => {
    const { data } = await api.delete<ApiResponse<null>>(`/cooperatives/${id}`);
    return data;
  },

  byUnion: async (unionId: string) => {
    const { data } = await api.get<ApiResponse<PrimaryCooperativeResponse[]>>(
      `/cooperatives/by-union/${unionId}`,
    );
    return data.data ?? [];
  },

  byKebele: async (kebeleId: string) => {
    const { data } = await api.get<ApiResponse<PrimaryCooperativeResponse[]>>(
      `/cooperatives/by-kebele/${kebeleId}`,
    );
    return data.data ?? [];
  },
};
