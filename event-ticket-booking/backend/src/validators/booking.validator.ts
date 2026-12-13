import mongoose from 'mongoose';
import { z } from 'zod';

const validObjectId = (label: string) =>
  z
    .string({ message: `${label} is required` })
    .refine((val) => mongoose.isValidObjectId(val), `Invalid ${label} format`);

const ticketsField = z
  .number({ message: 'Tickets must be a valid number' })
  .int('Tickets must be a whole number')
  .min(1, 'Minimum ticket quantity is 1');

export const createBookingSchema = z.object({
  body: z.object({
    eventId: validObjectId('eventId'),
    tickets: ticketsField,
  }),
});

export const bookEventByIdSchema = z.object({
  params: z.object({
    id: validObjectId('eventId'),
  }),
  body: z.object({
    tickets: ticketsField,
  }),
});

export const bookingIdParamSchema = z.object({
  params: z.object({
    id: validObjectId('bookingId'),
  }),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>['body'];
