import { MasterDataEntity, MasterDataResponseModel } from './base.entity';

export interface BudgetYearEntity extends MasterDataEntity {
  startDate: Date;
  endDate: Date;
  isCurrent: boolean;
}

export interface BudgetYearResponseModel extends MasterDataResponseModel {
  startDate: Date;
  endDate: Date;
  isCurrent: boolean;
}
