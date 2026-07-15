import { z } from 'zod';

export const intakeFormSchema = z.object({
  ticketNumber: z.string().trim().min(1, 'Ticket number is required'),
  mobileNumber: z.string().trim().optional(),
  licensePlate: z.string().trim().optional(),
  make: z.string().trim().optional(),
  vehicleType: z.string().trim().optional(),
  color: z.string().trim().optional(),
  damageNoted: z.boolean(),
  damageNotes: z.string().trim().optional(),
  photoUrls: z.array(z.string()).default([]),
});

export type IntakeFormValues = z.infer<typeof intakeFormSchema>;

export const signInSchema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type SignInValues = z.infer<typeof signInSchema>;
