import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth.middleware";
import { UserRole } from "../../types";

const route = Router();

export const eventRouter = route;

route.post(
  "/",
  auth(UserRole.attendee, UserRole.organizer),
  eventController.createEvent,
);
route.get("/", eventController.getAllEvents);
route.get("/:id", eventController.getSingleEventById);
route.patch("/:id", auth(UserRole.organizer), eventController.updateEventById);
route.delete("/:id", auth(UserRole.organizer), eventController.deleteEventByID);
