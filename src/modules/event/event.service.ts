import jwt, { type JwtPayload } from "jsonwebtoken";
import env from "../../config/env";
import { AppError } from "../../utils/appError";
import { pool } from "../../config/db";
import type { Ievent } from "./event.interface";

const createEventIntoDB = async (payload: Ievent, token: string) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  if (!payload.title || !payload.description || payload.price === undefined) {
    throw new AppError(400, "Validation failed");
  }

  const user = jwt.verify(token, env.jwt_secret) as JwtPayload;

  const userId = user.id;

  if (user.role !== "organizer") {
    throw new AppError(403, "caller is not an organizer");
  }

  const event = await pool.query(
    `
    INSERT INTO events(title, description, category,date, location, total_seats,available_seats, price,organizer_id)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price,
      userId,
    ],
  );

  return event;
};

const getAllEventsFromDB = async (search?: string) => {
  if (search) {
    const result = await pool.query(
      `
      SELECT * FROM events
      WHERE TITLE ILIKE $1
      OR description ILIKE $1
      ORDER BY created_at DESC
      `,
      [`%${search}%`],
    );

    return result;
  }

  const result = await pool.query(`
    SELECT * FROM events
    ORDER BY created_at DESC 
    `);

  return result;
};

const getSingleEventByIdIntoDB = async (id: string) => {
  const eventId = Number(id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "invalid id");
  }

  const event = await pool.query(
    `
    SELECT * FROM events WHERE id = $1
    `,
    [eventId],
  );

  if (event.rowCount === 0) {
    throw new AppError(404, "event not found");
  }

  const organizerId = event.rows[0].organizer_id;

  const organizer = await pool.query(
    `
    SELECT id,name, email FROM users WHERE id= $1
    `,
    [organizerId],
  );

  const retult = {
    ...event.rows[0],
    organizer: organizer.rows[0],
  };

  return retult;
};

const updateEventByidIntoDB = async (id: string, user: any, payload: any) => {
  const eventId = Number(id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  const event = await pool.query(
    `
    SELECT * FROM events WHERE id = $1
    `,
    [eventId],
  );

  if (event.rowCount === 0) {
    throw new AppError(404, "event not found");
  }
  if (event.rows[0].organizer_id !== user.id) {
    throw new AppError(403, "not the owner");
  }

  const fields = Object.keys(payload || {});

  if (fields.length === 0) {
    throw new AppError(400, "empty body");
  }

  const allowedFields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ];

  const invalidFields = fields.filter(
    (field) => !allowedFields.includes(field),
  );
  if (invalidFields.length > 0) {
    throw new AppError(400, "validation failure");
  }

  const values: any[] = [];
  const setParts: string[] = [];

  fields.forEach((field) => {
    values.push(payload[field]);

    setParts.push(`${field} = $${values.length}`);
  });

  setParts.push("updated_at = NOW()");

  values.push(eventId);

  const result = await pool.query(
    `
    UPDATE events
    SET ${setParts.join(", ")}
    WHERE id = $${values.length}
    RETURNING *
    `,
    values,
  );

  return result;
};

const deleteEventByIdInToDB = async (id: string, user: any) => {
  const eventId = Number(id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  const event = await pool.query(
    `
    SELECT * FROM events WHERE id = $1
    `,
    [eventId],
  );

  if (event.rowCount === 0) {
    throw new AppError(404, "event not found");
  }
  if (event.rows[0].organizer_id !== user.id) {
    throw new AppError(403, "not the owner");
  }

  const result = await pool.query(
    `
    DELETE FROM events WHERE id = $1

    `,
    [id],
  );
  return result;
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventByIdIntoDB,
  updateEventByidIntoDB,
  deleteEventByIdInToDB,
};
