import { z } from 'zod';
import { PaginationQuerySchema } from '../../../shared/dto';

export const CreateFarmerSchema = z.object({
  fullName: z.string().min(1, 'Full name is required').max(200),
  sex: z.enum(['Male', 'Female'], { message: 'Sex is required' }),
  age: z.coerce.number().int().min(18, 'Age must be at least 18').max(120),
  mobileNumber: z.string().min(1, 'Mobile number is required').max(20),
  address: z.string().max(500).optional().nullable(),
  landSize: z.coerce
    .number()
    .min(0.01, 'Land size must be greater than 0')
    .max(999999),
  kebeleId: z.string().uuid('Valid kebele ID is required'),
  photoUrl: z.string().max(500).optional().nullable(),
  landCertificateUrl: z.string().max(500).optional().nullable(),
});

export const UpdateFarmerSchema = z.object({
  fullName: z.string().min(1).max(200).optional(),
  sex: z.enum(['Male', 'Female']).optional(),
  age: z.coerce.number().int().min(18).max(120).optional(),
  mobileNumber: z.string().min(1).max(20).optional(),
  address: z.string().max(500).optional().nullable(),
  landSize: z.coerce.number().min(0.01).max(999999).optional(),
  photoUrl: z.string().max(500).optional().nullable(),
  landCertificateUrl: z.string().max(500).optional().nullable(),
});

export const FarmerQuerySchema = PaginationQuerySchema.extend({
  kebeleId: z.string().uuid().optional(),
});

export type CreateFarmerDto = z.infer<typeof CreateFarmerSchema>;
export type UpdateFarmerDto = z.infer<typeof UpdateFarmerSchema>;
export type FarmerQueryDto = z.infer<typeof FarmerQuerySchema>;
