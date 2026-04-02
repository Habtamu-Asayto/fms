import { MasterDataEntity, MasterDataResponseModel } from './base.entity';

export interface CropTypeEntity extends MasterDataEntity {
  categoryId: string;
}

export interface CropTypeResponseModel extends MasterDataResponseModel {
  categoryId: string;
  category?: { id: string; name: string };
}
