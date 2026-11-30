import type { NextFunction, Request, Response } from "express";
import { eventService } from "./event.service";
import { sendResponsed } from "../../utils/sendResponsed";

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await eventService.createEventIntoDB(
      req.body,
      req.headers.authorization as string,
    );
    sendResponsed(res, {
      statusCode: 201,
      success: true,
      message: "Event created successfully",
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

const getAllEvents = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const search = req.query.search as string;
    const result = await eventService.getAllEventsFromDB(search);
    sendResponsed(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

const getSingleEventById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const result = await eventService.getSingleEventByIdIntoDB(id as string);
    sendResponsed(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const updateEventById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;

    const user = req.user;

    const result = await eventService.updateEventByidIntoDB(
      id as string,
      user,
      req.body,
    );

    sendResponsed(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

const deleteEventByID = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = req.user;
    const { id } = req.params;
    const result = await eventService.deleteEventByIdInToDB(id as string, user);

    sendResponsed(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
      data: result.rows[0] || null,
    });
  } catch (error) {
    next(error);
  }
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEventById,
  updateEventById,
  deleteEventByID,
};
