import { Module } from '@nestjs/common';

// Controllers
import {
  FertilizerTypeController,
  CropCategoryController,
  CropTypeController,
  SeasonController,
  BudgetYearController,
  UnionController,
  DestinationController,
  CooperativeController,
} from './controllers';

// Providers
import {
  repositoryProviders,
  useCaseProviders,
} from './providers/master-data.providers';

@Module({
  controllers: [
    FertilizerTypeController,
    CropCategoryController,
    CropTypeController,
    SeasonController,
    BudgetYearController,
    UnionController,
    DestinationController,
    CooperativeController,
  ],
  providers: [...repositoryProviders, ...useCaseProviders],
  exports: [...repositoryProviders],
})
export class MasterDataModule {}
