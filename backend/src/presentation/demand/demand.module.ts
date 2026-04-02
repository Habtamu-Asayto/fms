import { Module } from '@nestjs/common';
import {
  FarmerController,
  FarmerDemandController,
  StopAdjustmentController,
} from './controllers';
import {
  repositoryProviders,
  useCaseProviders,
} from './providers/demand.providers';

@Module({
  controllers: [
    FarmerController,
    FarmerDemandController,
    StopAdjustmentController,
  ],
  providers: [...repositoryProviders, ...useCaseProviders],
  exports: [...repositoryProviders],
})
export class DemandModule {}
