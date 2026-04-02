export interface FarmerEntity {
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
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  createdBy: string | null;
  updatedBy: string | null;
}

export interface FarmerResponseModel {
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
  kebele?: { id: string; name: string; woreda?: { id: string; name: string } };
  createdAt: Date;
  updatedAt: Date;
}
