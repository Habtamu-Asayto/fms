import { Provider } from '@nestjs/common';
import {
  MASTER_DATA_TOKENS,
  REPOSITORY_TOKENS,
} from '../../../shared/constants';

// Infrastructure repository implementations
import {
  PrismaFertilizerTypeRepository,
  PrismaCropCategoryRepository,
  PrismaCropTypeRepository,
  PrismaSeasonRepository,
  PrismaBudgetYearRepository,
  PrismaFmsUnionRepository,
  PrismaDestinationRepository,
  PrismaPrimaryCooperativeRepository,
} from '../../../infrastructure/master-data/database/repositories';
import { PrismaAuditRepository } from '../../../infrastructure/rbac/database/repositories/audit.repository.impl';

// Fertilizer Type use cases
import {
  GetFertilizerTypesUseCase,
  GetFertilizerTypeUseCase,
  CreateFertilizerTypeUseCase,
  UpdateFertilizerTypeUseCase,
  DeleteFertilizerTypeUseCase,
  LookupFertilizerTypesUseCase,
} from '../../../application/master-data/use-cases';

// Crop Category use cases
import {
  GetCropCategoriesUseCase,
  GetCropCategoryUseCase,
  CreateCropCategoryUseCase,
  UpdateCropCategoryUseCase,
  DeleteCropCategoryUseCase,
  LookupCropCategoriesUseCase,
} from '../../../application/master-data/use-cases';

// Crop Type use cases
import {
  GetCropTypesUseCase,
  GetCropTypeUseCase,
  GetCropTypesByCategoryUseCase,
  CreateCropTypeUseCase,
  UpdateCropTypeUseCase,
  DeleteCropTypeUseCase,
  LookupCropTypesUseCase,
} from '../../../application/master-data/use-cases';

// Season use cases
import {
  GetSeasonsUseCase,
  GetSeasonUseCase,
  CreateSeasonUseCase,
  UpdateSeasonUseCase,
  DeleteSeasonUseCase,
  LookupSeasonsUseCase,
} from '../../../application/master-data/use-cases';

// Budget Year use cases
import {
  GetBudgetYearsUseCase,
  GetBudgetYearUseCase,
  CreateBudgetYearUseCase,
  UpdateBudgetYearUseCase,
  DeleteBudgetYearUseCase,
  LookupBudgetYearsUseCase,
} from '../../../application/master-data/use-cases';

// Union use cases
import {
  GetUnionsUseCase,
  GetUnionUseCase,
  GetUnionsByWoredaUseCase,
  CreateUnionUseCase,
  UpdateUnionUseCase,
  DeleteUnionUseCase,
  LookupUnionsUseCase,
} from '../../../application/master-data/use-cases';

// Destination use cases
import {
  GetDestinationsUseCase,
  GetDestinationUseCase,
  GetDestinationsByWoredaUseCase,
  CreateDestinationUseCase,
  UpdateDestinationUseCase,
  DeleteDestinationUseCase,
  LookupDestinationsUseCase,
} from '../../../application/master-data/use-cases';

// Cooperative use cases
import {
  GetCooperativesUseCase,
  GetCooperativeUseCase,
  GetCooperativesByUnionUseCase,
  GetCooperativesByKebeleUseCase,
  CreateCooperativeUseCase,
  UpdateCooperativeUseCase,
  DeleteCooperativeUseCase,
  LookupCooperativesUseCase,
} from '../../../application/master-data/use-cases';

/**
 * Repository providers — binds domain interfaces to infrastructure implementations.
 */
export const repositoryProviders: Provider[] = [
  {
    provide: MASTER_DATA_TOKENS.FERTILIZER_TYPE_REPOSITORY,
    useClass: PrismaFertilizerTypeRepository,
  },
  {
    provide: MASTER_DATA_TOKENS.CROP_CATEGORY_REPOSITORY,
    useClass: PrismaCropCategoryRepository,
  },
  {
    provide: MASTER_DATA_TOKENS.CROP_TYPE_REPOSITORY,
    useClass: PrismaCropTypeRepository,
  },
  {
    provide: MASTER_DATA_TOKENS.SEASON_REPOSITORY,
    useClass: PrismaSeasonRepository,
  },
  {
    provide: MASTER_DATA_TOKENS.BUDGET_YEAR_REPOSITORY,
    useClass: PrismaBudgetYearRepository,
  },
  {
    provide: MASTER_DATA_TOKENS.UNION_REPOSITORY,
    useClass: PrismaFmsUnionRepository,
  },
  {
    provide: MASTER_DATA_TOKENS.DESTINATION_REPOSITORY,
    useClass: PrismaDestinationRepository,
  },
  {
    provide: MASTER_DATA_TOKENS.COOPERATIVE_REPOSITORY,
    useClass: PrismaPrimaryCooperativeRepository,
  },
  {
    provide: REPOSITORY_TOKENS.AUDIT_REPOSITORY,
    useClass: PrismaAuditRepository,
  },
];

/**
 * All use case providers for the Master Data module.
 */
export const useCaseProviders: Provider[] = [
  // Fertilizer Types
  GetFertilizerTypesUseCase,
  GetFertilizerTypeUseCase,
  CreateFertilizerTypeUseCase,
  UpdateFertilizerTypeUseCase,
  DeleteFertilizerTypeUseCase,
  LookupFertilizerTypesUseCase,
  // Crop Categories
  GetCropCategoriesUseCase,
  GetCropCategoryUseCase,
  CreateCropCategoryUseCase,
  UpdateCropCategoryUseCase,
  DeleteCropCategoryUseCase,
  LookupCropCategoriesUseCase,
  // Crop Types
  GetCropTypesUseCase,
  GetCropTypeUseCase,
  GetCropTypesByCategoryUseCase,
  CreateCropTypeUseCase,
  UpdateCropTypeUseCase,
  DeleteCropTypeUseCase,
  LookupCropTypesUseCase,
  // Seasons
  GetSeasonsUseCase,
  GetSeasonUseCase,
  CreateSeasonUseCase,
  UpdateSeasonUseCase,
  DeleteSeasonUseCase,
  LookupSeasonsUseCase,
  // Budget Years
  GetBudgetYearsUseCase,
  GetBudgetYearUseCase,
  CreateBudgetYearUseCase,
  UpdateBudgetYearUseCase,
  DeleteBudgetYearUseCase,
  LookupBudgetYearsUseCase,
  // Unions
  GetUnionsUseCase,
  GetUnionUseCase,
  GetUnionsByWoredaUseCase,
  CreateUnionUseCase,
  UpdateUnionUseCase,
  DeleteUnionUseCase,
  LookupUnionsUseCase,
  // Destinations
  GetDestinationsUseCase,
  GetDestinationUseCase,
  GetDestinationsByWoredaUseCase,
  CreateDestinationUseCase,
  UpdateDestinationUseCase,
  DeleteDestinationUseCase,
  LookupDestinationsUseCase,
  // Cooperatives
  GetCooperativesUseCase,
  GetCooperativeUseCase,
  GetCooperativesByUnionUseCase,
  GetCooperativesByKebeleUseCase,
  CreateCooperativeUseCase,
  UpdateCooperativeUseCase,
  DeleteCooperativeUseCase,
  LookupCooperativesUseCase,
];
