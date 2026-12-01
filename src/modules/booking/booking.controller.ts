import type { NextFunction, Request, Response } from "express";
import { bookingService } from "./booking.service";
import { sendResponsed } from "../../utils/sendResponsed";

const createBooking = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.createBookingIntoDB(req);
    sendResponsed(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: result.rows[0],
    });
  } catch (error) {
    throw error;
  }
};

const getUserBooking = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.getUserBookingInToDB(req);

    sendResponsed(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    throw error;
  }
};

const cancelBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    const result = await bookingService.cancelBookingIntoDB(
      id as string,
      userId,
    );
    sendResponsed(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error) {
    throw error;
  }
};

export const bookingController = {
  createBooking,
  getUserBooking,
  cancelBooking,
};
