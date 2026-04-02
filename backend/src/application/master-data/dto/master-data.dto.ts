import { z } from 'zod';
import { PaginationQuerySchema } from '../../../shared/dto';

// ── Master Data Common Query ─────────────────────────────────────────────────

export const MasterDataQuerySchema = PaginationQuerySchema.extend({
  isActive: z.coerce.boolean().optional(),
});

export type MasterDataQueryDto = z.infer<typeof MasterDataQuerySchema>;

// ── Fertilizer Type ──────────────────────────────────────────────────────────

export const CreateFertilizerTypeSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  code: z.string().min(1, 'Code is required').max(20),
  description: z.string().max(500).optional().nullable(),
  isActive: z.boolean().optional().default(true),
});

export const UpdateFertilizerTypeSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  code: z.string().min(1).max(20).optional(),
  description: z.string().max(500).optional().nullable(),
  isActive: z.boolean().optional(),
});

export type CreateFertilizerTypeDto = z.infer<
  typeof CreateFertilizerTypeSchema
>;
export type UpdateFertilizerTypeDto = z.infer<
  typeof UpdateFertilizerTypeSchema
>;

// ── Crop Category ────────────────────────────────────────────────────────────

export const CreateCropCategorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  code: z.string().min(1, 'Code is required').max(20),
  description: z.string().max(500).optional().nullable(),
  isActive: z.boolean().optional().default(true),
});

export const UpdateCropCategorySchema = z.object({
  name: z.string().min(1).max(200).optional(),
  code: z.string().min(1).max(20).optional(),
  description: z.string().max(500).optional().nullable(),
  isActive: z.boolean().optional(),
});

export type CreateCropCategoryDto = z.infer<typeof CreateCropCategorySchema>;
export type UpdateCropCategoryDto = z.infer<typeof UpdateCropCategorySchema>;

// ── Crop Type ────────────────────────────────────────────────────────────────

export const CreateCropTypeSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  code: z.string().min(1, 'Code is required').max(20),
  categoryId: z.string().uuid('Valid crop category ID is required'),
  description: z.string().max(500).optional().nullable(),
  isActive: z.boolean().optional().default(true),
});

export const UpdateCropTypeSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  code: z.string().min(1).max(20).optional(),
  categoryId: z.string().uuid().optional(),
  description: z.string().max(500).optional().nullable(),
  isActive: z.boolean().optional(),
});

export const CropTypeQuerySchema = MasterDataQuerySchema.extend({
  categoryId: z.string().uuid().optional(),
});

export type CreateCropTypeDto = z.infer<typeof CreateCropTypeSchema>;
export type UpdateCropTypeDto = z.infer<typeof UpdateCropTypeSchema>;
export type CropTypeQueryDto = z.infer<typeof CropTypeQuerySchema>;

// ── Season ───────────────────────────────────────────────────────────────────

export const CreateSeasonSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  code: z.string().min(1, 'Code is required').max(20),
  description: z.string().max(500).optional().nullable(),
  isActive: z.boolean().optional().default(true),
});

export const UpdateSeasonSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  code: z.string().min(1).max(20).optional(),
  description: z.string().max(500).optional().nullable(),
  isActive: z.boolean().optional(),
});

export type CreateSeasonDto = z.infer<typeof CreateSeasonSchema>;
export type UpdateSeasonDto = z.infer<typeof UpdateSeasonSchema>;

// ── Budget Year ──────────────────────────────────────────────────────────────

export const CreateBudgetYearSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  code: z.string().min(1, 'Code is required').max(20),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  isCurrent: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});

export const UpdateBudgetYearSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  code: z.string().min(1).max(20).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  isCurrent: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export type CreateBudgetYearDto = z.infer<typeof CreateBudgetYearSchema>;
export type UpdateBudgetYearDto = z.infer<typeof UpdateBudgetYearSchema>;

// ── Union ────────────────────────────────────────────────────────────────────

export const CreateUnionSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  code: z.string().min(1, 'Code is required').max(20),
  woredaId: z.string().uuid().optional().nullable(),
  description: z.string().max(500).optional().nullable(),
  isActive: z.boolean().optional().default(true),
});

export const UpdateUnionSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  code: z.string().min(1).max(20).optional(),
  woredaId: z.string().uuid().optional().nullable(),
  description: z.string().max(500).optional().nullable(),
  isActive: z.boolean().optional(),
});

export const UnionQuerySchema = MasterDataQuerySchema.extend({
  woredaId: z.string().uuid().optional(),
});

export type CreateUnionDto = z.infer<typeof CreateUnionSchema>;
export type UpdateUnionDto = z.infer<typeof UpdateUnionSchema>;
export type UnionQueryDto = z.infer<typeof UnionQuerySchema>;

// ── Destination ──────────────────────────────────────────────────────────────

export const CreateDestinationSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  code: z.string().min(1, 'Code is required').max(20),
  woredaId: z.string().uuid().optional().nullable(),
  description: z.string().max(500).optional().nullable(),
  isActive: z.boolean().optional().default(true),
});

export const UpdateDestinationSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  code: z.string().min(1).max(20).optional(),
  woredaId: z.string().uuid().optional().nullable(),
  description: z.string().max(500).optional().nullable(),
  isActive: z.boolean().optional(),
});

export const DestinationQuerySchema = MasterDataQuerySchema.extend({
  woredaId: z.string().uuid().optional(),
});

export type CreateDestinationDto = z.infer<typeof CreateDestinationSchema>;
export type UpdateDestinationDto = z.infer<typeof UpdateDestinationSchema>;
export type DestinationQueryDto = z.infer<typeof DestinationQuerySchema>;

// ── Primary Cooperative ──────────────────────────────────────────────────────

export const CreatePrimaryCooperativeSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  code: z.string().min(1, 'Code is required').max(20),
  unionId: z.string().uuid().optional().nullable(),
  kebeleId: z.string().uuid().optional().nullable(),
  description: z.string().max(500).optional().nullable(),
  isActive: z.boolean().optional().default(true),
});

export const UpdatePrimaryCooperativeSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  code: z.string().min(1).max(20).optional(),
  unionId: z.string().uuid().optional().nullable(),
  kebeleId: z.string().uuid().optional().nullable(),
  description: z.string().max(500).optional().nullable(),
  isActive: z.boolean().optional(),
});

export const PrimaryCooperativeQuerySchema = MasterDataQuerySchema.extend({
  unionId: z.string().uuid().optional(),
  kebeleId: z.string().uuid().optional(),
});

export type CreatePrimaryCooperativeDto = z.infer<
  typeof CreatePrimaryCooperativeSchema
>;
export type UpdatePrimaryCooperativeDto = z.infer<
  typeof UpdatePrimaryCooperativeSchema
>;
export type PrimaryCooperativeQueryDto = z.infer<
  typeof PrimaryCooperativeQuerySchema
>;
