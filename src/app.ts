import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import { authRoute } from "./modules/auth/auth.route";
import globalErrorHandelar from "./middleware/error.middleware";
import { eventRouter } from "./modules/event/event.route";
import { bookingRoute } from "./modules/booking/booking.route";

export const app: Application = express();

app.use(express.json());

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRoute);

app.use(globalErrorHandelar);
