export interface FarmerKebeleRef {
  id: string;
  name: string;
  woreda: { id: string; name: string } | null;
}

export interface FarmerResponse {
  id: string;
  uniqueId: string;
  fullName: string;
  sex: string;
  age: number;
  mobileNumber: string;
  address: string | null;
  landSize: number;
  kebeleId: string;
  photoUrl: string | null;
  landCertificateUrl: string | null;
  kebele: FarmerKebeleRef | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFarmerRequest {
  fullName: string;
  sex: "Male" | "Female";
  age: number;
  mobileNumber: string;
  address?: string | null;
  landSize: number;
  kebeleId: string;
  photoUrl?: string | null;
  landCertificateUrl?: string | null;
}

export interface UpdateFarmerRequest {
  fullName?: string;
  sex?: "Male" | "Female";
  age?: number;
  mobileNumber?: string;
  address?: string | null;
  landSize?: number;
  photoUrl?: string | null;
  landCertificateUrl?: string | null;
}
