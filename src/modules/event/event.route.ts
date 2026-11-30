import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth.middleware";

const route = Router();

export const eventRouter = route;

route.post("/", auth("organizer", "attendee"), eventController.createEvent);
route.get("/", eventController.getAllEvents);
route.get("/:id", eventController.getSingleEventById);
route.patch("/:id", auth("organizer"), eventController.updateEventById);
route.delete("/:id", auth("organizer"), eventController.deleteEventByID);
