import { MasterDataEntity, MasterDataResponseModel } from './base.entity';

export interface PrimaryCooperativeEntity extends MasterDataEntity {
  unionId: string | null;
  kebeleId: string | null;
}

export interface PrimaryCooperativeResponseModel extends MasterDataResponseModel {
  union?: { id: string; name: string };
  kebele?: { id: string; name: string };
}
