import { MasterDataEntity, MasterDataResponseModel } from './base.entity';

export interface FmsUnionEntity extends MasterDataEntity {
  woredaId: string | null;
}

export interface FmsUnionResponseModel extends MasterDataResponseModel {
  woreda?: { id: string; name: string };
  _count?: { cooperatives: number };
}
