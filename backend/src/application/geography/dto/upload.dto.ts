import { z } from 'zod';

export const UploadTypeSchema = z.enum(['regions', 'zones']);

export type UploadType = z.infer<typeof UploadTypeSchema>;
