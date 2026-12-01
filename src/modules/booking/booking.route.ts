import { Router } from "express";
import { bookingController } from "./booking.controller";
import auth from "../../middleware/auth.middleware";

const route = Router();
export const bookingRoute = route;

route.post("/", auth("attendee", "organizer"), bookingController.createBooking);
route.get("/", auth("attendee", "organizer"), bookingController.getUserBooking);
route.patch(
  "/:id/cancel",
  auth("attendee", "organizer"),
  bookingController.cancelBooking,
);
