import { MasterDataEntity, MasterDataResponseModel } from './base.entity';

export interface DestinationEntity extends MasterDataEntity {
  woredaId: string | null;
}

export interface DestinationResponseModel extends MasterDataResponseModel {
  woreda?: { id: string; name: string };
}
