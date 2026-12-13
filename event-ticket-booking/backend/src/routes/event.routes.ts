import { Router } from 'express';
import { BookingController } from '../controllers/booking.controller';
import { EventController } from '../controllers/event.controller';
import { requireAdmin } from '../middleware/admin.middleware';
import { authenticate } from '../middleware/auth.middleware';
import { validateRequest } from '../middleware/validate.middleware';
import { bookEventByIdSchema } from '../validators/booking.validator';
import {
  addSeatsSchema,
  createEventSchema,
  eventIdParamSchema,
  listEventsQuerySchema,
  updateEventSchema,
} from '../validators/event.validator';

const router = Router();
const eventController = new EventController();
const bookingController = new BookingController();

router.get(
  '/',
  authenticate,
  validateRequest(listEventsQuerySchema),
  eventController.listUpcomingEvents,
);
router.get(
  '/search',
  authenticate,
  validateRequest(listEventsQuerySchema),
  eventController.listUpcomingEvents,
);
router.get(
  '/:id',
  authenticate,
  validateRequest(eventIdParamSchema),
  eventController.getEventById,
);
router.post(
  '/:id/book',
  authenticate,
  validateRequest(bookEventByIdSchema),
  bookingController.createBooking,
);
router.post(
  '/',
  authenticate,
  requireAdmin,
  validateRequest(createEventSchema),
  eventController.createEvent,
);
router.put(
  '/:id',
  authenticate,
  requireAdmin,
  validateRequest(updateEventSchema),
  eventController.updateEvent,
);
router.post(
  '/:id/add-seats',
  authenticate,
  requireAdmin,
  validateRequest(addSeatsSchema),
  eventController.addSeats,
);
router.delete(
  '/:id',
  authenticate,
  requireAdmin,
  validateRequest(eventIdParamSchema),
  eventController.deleteEvent,
);

export default router;
