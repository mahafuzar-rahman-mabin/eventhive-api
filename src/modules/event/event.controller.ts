import type { Request, Response } from "express";
import { eventService } from "./event.service";
import { sendResponsed } from "../../utils/sendResponsed";

const createEvent = async (req: Request, res: Response) => {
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
    throw error;
  }
};

const getAllEvents = async (req: Request, res: Response) => {
  try {
    const search = req.query.search as string | undefined;
    console.log("Original URL:", req.originalUrl);
    console.log("Query Object:", req.query);
    console.log("Search:", req.query.search);
    const result = await eventService.getAllEventsFromDB(search);
    sendResponsed(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error) {
    throw error;
  }
};

const getSingleEventById = async (req: Request, res: Response) => {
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
    throw error;
  }
};

const updateEventById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const userID = req.user?.id;

    const result = await eventService.updateEventByidIntoDB(
      id as string,
      userID,
      req.body,
    );

    console.log("Controller Result:", result);

    sendResponsed(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error) {
    throw error;
  }
};

const deleteEventByID = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { id } = req.params;
    const result = await eventService.deleteEventByIdInToDB(
      id as string,
      userId,
    );

    sendResponsed(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
      data: result.rows[0] || null,
    });
  } catch (error) {
    throw error;
  }
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEventById,
  updateEventById,
  deleteEventByID,
};
