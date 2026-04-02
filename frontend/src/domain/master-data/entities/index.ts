// ── Master Data (Base) ────────────────────────────────────────────────────────
export interface MasterDataBase {
  id: string;
  name: string;
  code: string;
  description?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FertilizerTypeResponse extends MasterDataBase {}
export interface CropCategoryResponse extends MasterDataBase {
  cropTypes?: CropTypeResponse[];
  _count?: { cropTypes: number };
}
export interface CropTypeResponse extends MasterDataBase {
  categoryId: string;
  category?: { id: string; name: string; code?: string };
}
export interface SeasonResponse extends MasterDataBase {}
export interface BudgetYearResponse extends MasterDataBase {
  startDate: string;
  endDate: string;
  isCurrent: boolean;
}
export interface UnionResponse extends MasterDataBase {
  woredaId?: string | null;
  woreda?: { id: string; name: string } | null;
  cooperatives?: PrimaryCooperativeResponse[];
  _count?: { cooperatives: number };
}
export interface DestinationResponse extends MasterDataBase {
  woredaId?: string | null;
  woreda?: { id: string; name: string } | null;
}
export interface PrimaryCooperativeResponse extends MasterDataBase {
  unionId?: string | null;
  kebeleId?: string | null;
  union?: { id: string; name: string } | null;
  kebele?: { id: string; name: string } | null;
}

export interface CreateMasterDataRequest {
  name: string;
  code: string;
  description?: string;
  isActive?: boolean;
}
export interface UpdateMasterDataRequest {
  name?: string;
  code?: string;
  description?: string;
  isActive?: boolean;
}
export interface CreateCropTypeRequest extends CreateMasterDataRequest {
  categoryId: string;
}
export interface UpdateCropTypeRequest extends UpdateMasterDataRequest {
  categoryId?: string;
}
export interface CreateBudgetYearRequest {
  name: string;
  code: string;
  startDate: string;
  endDate: string;
  isCurrent?: boolean;
  isActive?: boolean;
}
export interface UpdateBudgetYearRequest {
  name?: string;
  code?: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
  isActive?: boolean;
}
export interface CreateUnionRequest extends CreateMasterDataRequest {
  woredaId?: string | null;
}
export interface UpdateUnionRequest extends UpdateMasterDataRequest {
  woredaId?: string | null;
}
export interface CreateDestinationRequest extends CreateMasterDataRequest {
  woredaId?: string | null;
}
export interface UpdateDestinationRequest extends UpdateMasterDataRequest {
  woredaId?: string | null;
}
export interface CreatePrimaryCooperativeRequest extends CreateMasterDataRequest {
  unionId?: string | null;
  kebeleId?: string | null;
}
export interface UpdatePrimaryCooperativeRequest extends UpdateMasterDataRequest {
  unionId?: string | null;
  kebeleId?: string | null;
}
