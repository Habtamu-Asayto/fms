import { Provider } from '@nestjs/common';
import { DEMAND_TOKENS, REPOSITORY_TOKENS } from '../../../shared/constants';

// Repository implementations
import { PrismaFarmerRepository } from '../../../infrastructure/demand/database/repositories/farmer.repository.impl';
import { PrismaFarmerDemandRepository } from '../../../infrastructure/demand/database/repositories/farmer-demand.repository.impl';
import { PrismaStopAdjustmentRepository } from '../../../infrastructure/demand/database/repositories/stop-adjustment.repository.impl';
import { PrismaAuditRepository } from '../../../infrastructure/rbac/database/repositories/audit.repository.impl';

// Use cases — Farmer
import {
  GetFarmersUseCase,
  GetFarmerUseCase,
  CreateFarmerUseCase,
  UpdateFarmerUseCase,
  DeleteFarmerUseCase,
  GetFarmerCountUseCase,
} from '../../../application/demand/use-cases';

// Use cases — Farmer Demand
import {
  GetFarmerDemandsUseCase,
  GetFarmerDemandUseCase,
  GetDemandsByFarmerUseCase,
  CreateFarmerDemandUseCase,
  UpdateFarmerDemandUseCase,
  DeleteFarmerDemandUseCase,
  GetDemandSummaryUseCase,
  GetDemandReportUseCase,
} from '../../../application/demand/use-cases';

// Use cases — Stop Adjustment
import {
  GetStopAdjustmentsByWoredaUseCase,
  CheckStopAdjustmentUseCase,
  UpsertStopAdjustmentUseCase,
  RemoveStopAdjustmentUseCase,
} from '../../../application/demand/use-cases';

export const repositoryProviders: Provider[] = [
  {
    provide: DEMAND_TOKENS.FARMER_REPOSITORY,
    useClass: PrismaFarmerRepository,
  },
  {
    provide: DEMAND_TOKENS.FARMER_DEMAND_REPOSITORY,
    useClass: PrismaFarmerDemandRepository,
  },
  {
    provide: DEMAND_TOKENS.STOP_ADJUSTMENT_REPOSITORY,
    useClass: PrismaStopAdjustmentRepository,
  },
  {
    provide: REPOSITORY_TOKENS.AUDIT_REPOSITORY,
    useClass: PrismaAuditRepository,
  },
];

export const useCaseProviders: Provider[] = [
  // Farmer
  GetFarmersUseCase,
  GetFarmerUseCase,
  CreateFarmerUseCase,
  UpdateFarmerUseCase,
  DeleteFarmerUseCase,
  GetFarmerCountUseCase,
  // Farmer Demand
  GetFarmerDemandsUseCase,
  GetFarmerDemandUseCase,
  GetDemandsByFarmerUseCase,
  CreateFarmerDemandUseCase,
  UpdateFarmerDemandUseCase,
  DeleteFarmerDemandUseCase,
  GetDemandSummaryUseCase,
  GetDemandReportUseCase,
  // Stop Adjustment
  GetStopAdjustmentsByWoredaUseCase,
  CheckStopAdjustmentUseCase,
  UpsertStopAdjustmentUseCase,
  RemoveStopAdjustmentUseCase,
];
