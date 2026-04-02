import { MasterDataEntity, MasterDataResponseModel } from './base.entity';

export type CropCategoryEntity = MasterDataEntity;

export interface CropCategoryResponseModel extends MasterDataResponseModel {
  _count?: { cropTypes: number };
}
