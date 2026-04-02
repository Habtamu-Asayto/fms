export interface WarehouseResponse {
  id: string;
  name: string;
  location: string;
  capacity: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  region: { id: string; name: string };
  zone: { id: string; name: string };
  woreda: { id: string; name: string };
  kebele: { id: string; name: string };
}

export interface CreateWarehouseRequest {
  name: string;
  location: string;
  capacity: number;
  regionId?: string;
  zoneId?: string;
  woredaId?: string;
  kebeleId?: string;
}

export interface UpdateWarehouseRequest {
  name?: string;
  location?: string;
  capacity?: number;
  isActive?: boolean;
  regionId?: string;
  zoneId?: string;
  woredaId?: string;
  kebeleId?: string;
}
