export interface FarmerDemandEntity {
  id: string;
  farmerId: string;
  budgetYearId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;
}

export interface DemandItemEntity {
  id: string;
  farmerDemandId: string;
  fertilizerTypeId: string;
  cropTypeId: string | null;
  amountQt: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface FarmerDemandResponseModel {
  id: string;
  farmerId: string;
  budgetYearId: string;
  farmer?: {
    id: string;
    uniqueId: string;
    fullName: string;
    mobileNumber: string;
  };
  budgetYear?: { id: string; name: string };
  seasons?: { id: string; name: string }[];
  items?: DemandItemResponseModel[];
  createdAt: Date;
  updatedAt: Date;
}

export interface DemandItemResponseModel {
  id: string;
  fertilizerTypeId: string;
  cropTypeId: string | null;
  amountQt: number;
  fertilizerType?: { id: string; name: string };
  cropType?: { id: string; name: string } | null;
}
