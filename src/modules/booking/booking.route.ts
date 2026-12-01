import { Router } from "express";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth.middleware";
import { UserRole } from "../../types";

const route = Router();
export const bookingRoute = route;

route.post(
  "/",
  auth(UserRole.attendee, UserRole.organizer),
  bookingController.createBooking,
);
route.get(
  "/",
  auth(UserRole.attendee, UserRole.organizer),
  bookingController.getUserBooking,
);
route.patch(
  "/:id/cancel",
  auth(UserRole.attendee, UserRole.organizer),
  bookingController.cancelBooking,
);
