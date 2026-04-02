import { z } from 'zod';
import { PaginationQuerySchema } from '../../../shared/dto';

const DemandItemSchema = z.object({
  fertilizerTypeId: z.string().uuid('Valid fertilizer type ID is required'),
  cropTypeId: z.string().uuid().optional().nullable(),
  amountQt: z.coerce
    .number()
    .min(0.01, 'Amount must be greater than 0')
    .max(999999),
});

export const CreateFarmerDemandSchema = z.object({
  farmerId: z.string().uuid('Valid farmer ID is required'),
  budgetYearId: z.string().uuid('Valid budget year ID is required'),
  seasonIds: z
    .array(z.string().uuid())
    .min(1, 'At least one season is required'),
  items: z
    .array(DemandItemSchema)
    .min(1, 'At least one demand item is required'),
});

export const UpdateFarmerDemandSchema = z.object({
  budgetYearId: z.string().uuid().optional(),
  seasonIds: z.array(z.string().uuid()).min(1).optional(),
  items: z.array(DemandItemSchema).min(1).optional(),
});

export const FarmerDemandQuerySchema = PaginationQuerySchema.extend({
  kebeleId: z.string().uuid().optional(),
  farmerId: z.string().uuid().optional(),
  budgetYearId: z.string().uuid().optional(),
  seasonId: z.string().uuid().optional(),
});

export const DemandSummaryQuerySchema = z.object({
  kebeleId: z.string().uuid('Valid kebele ID is required'),
  budgetYearId: z.string().uuid().optional(),
  seasonId: z.string().uuid().optional(),
});

export const DemandReportQuerySchema = PaginationQuerySchema.extend({
  kebeleId: z.string().uuid().optional(),
  budgetYearId: z.string().uuid().optional(),
  seasonId: z.string().uuid().optional(),
  fertilizerTypeId: z.string().uuid().optional(),
});

export type CreateFarmerDemandDto = z.infer<typeof CreateFarmerDemandSchema>;
export type UpdateFarmerDemandDto = z.infer<typeof UpdateFarmerDemandSchema>;
export type FarmerDemandQueryDto = z.infer<typeof FarmerDemandQuerySchema>;
export type DemandSummaryQueryDto = z.infer<typeof DemandSummaryQuerySchema>;
export type DemandReportQueryDto = z.infer<typeof DemandReportQuerySchema>;
