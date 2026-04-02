export interface StopAdjustmentEntity {
  id: string;
  woredaId: string;
  kebeleId: string | null;
  isStopped: boolean;
  reason: string | null;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string | null;
  updatedBy: string | null;
}

export interface StopAdjustmentResponseModel {
  id: string;
  woredaId: string;
  kebeleId: string | null;
  isStopped: boolean;
  reason: string | null;
  woreda?: { id: string; name: string };
  kebele?: { id: string; name: string } | null;
  createdAt: Date;
  updatedAt: Date;
}
