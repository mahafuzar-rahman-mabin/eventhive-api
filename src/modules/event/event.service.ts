import jwt, { type JwtPayload } from "jsonwebtoken";
import env from "../../config/env";
import { AppError } from "../../utils/appError";
import { pool } from "../../config/db";
import type { Ievent, UpdateEventInput } from "./event.interface";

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
  // console.log("Service Search:", search);
  let result;
  if (search) {
    result = await pool.query(
      `
      SELECT * FROM events
      WHERE title ILIKE $1
      OR description ILIKE $1
      ORDER BY created_at DESC
    `,
      [`%${search}%`],
    );
  } else {
    result = await pool.query(`
    SELECT * FROM events
    ORDER BY created_at DESC 
    `);
  }

  return result.rows;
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

const updateEventByidIntoDB = async (
  id: string,
  userId: number,
  body: UpdateEventInput,
) => {
  const eventId = Number(id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  if (!body || Object.keys(body).length === 0) {
    throw new AppError(400, "empty body");
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const eventResult = await pool.query(
      `
    SELECT * FROM events WHERE id = $1 
    FOR UPDATE
    `,
      [eventId],
    );

    if (eventResult.rowCount === 0) {
      throw new AppError(404, "event not found");
    }
    if (Number(eventResult.rows[0].organizer_id) !== Number(userId)) {
      throw new AppError(403, "not the owner");
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price",
    ] as const;
    const updates: string[] = [];
    const values: any[] = [];

    for (const field of allowedFields) {
      const value = body[field];

      if (value !== undefined) {
        values.push(value);
        updates.push(`${field} = $${values.length}`);
      }
    }

    if (body.total_seats !== undefined) {
      const soldResult = await client.query(
        `
          SELECT COALESCE(SUM(tickets_booked), 0) AS sold
          FROM bookings
          WHERE event_id = $1
          AND status = 'confirmed'
        `,
        [eventId],
      );

      const sold = Number(soldResult.rows[0].sold);

      const availableSeats = body.total_seats - sold;

      if (availableSeats < 0) {
        throw new AppError(
          400,
          "Total seats cannot be less than tickets already sold",
        );
      }

      values.push(availableSeats);
      updates.push(`available_seats = $${values.length}`);
    }
    updates.push("updated_at = NOW()");

    values.push(eventId);

    const updateQuery = `
      UPDATE events
      SET ${updates.join(", ")}
      WHERE id = $${values.length}
      RETURNING *
    `;

    const result = await client.query(updateQuery, values);

    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
};

const deleteEventByIdInToDB = async (id: string, userId: number) => {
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
  if (Number(event.rows[0].organizer_id) !== Number(userId)) {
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
