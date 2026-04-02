import { z } from 'zod';

export const UpsertStopAdjustmentSchema = z.object({
  woredaId: z.string().uuid('Valid woreda ID is required'),
  kebeleId: z.string().uuid().optional().nullable(),
  isStopped: z.boolean({ message: 'isStopped is required' }),
  reason: z.string().max(500).optional().nullable(),
});

export const CheckStopAdjustmentSchema = z.object({
  kebeleId: z.string().uuid('Valid kebele ID is required'),
});

export type UpsertStopAdjustmentDto = z.infer<
  typeof UpsertStopAdjustmentSchema
>;
export type CheckStopAdjustmentDto = z.infer<typeof CheckStopAdjustmentSchema>;
