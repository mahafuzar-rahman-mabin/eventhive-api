import type { Request } from "express";
import { AppError } from "../../utils/appError";
import { pool } from "../../config/db";
import { Result } from "pg";

const createBookingIntoDB = async (req: Request) => {
  const user = req.user;
  const userId = user?.id;
  const { event_id, tickets_booked } = req.body;
  if (!event_id || !tickets_booked) {
    throw new AppError(400, "event_id and tickets_booked are required");
  }
  if (!Number.isInteger(tickets_booked) || tickets_booked <= 0) {
    throw new AppError(400, "tickets_booked must be a positive integer");
  }

  //   const event = await pool.query(
  //     `
  //     SELECT * FROM events WHERE id = $1
  //     `,
  //     [event_id],
  //   );

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      `
        SELECT * FROM events WHERE id = $1
        FOR UPDATE
        `,
      [event_id],
    );

    if (eventResult.rowCount === 0) {
      throw new AppError(404, "event not found");
    }

    if (eventResult.rows[0].organizer_id === user?.id) {
      throw new AppError(403, "organizer booking own event");
    }

    if (new Date(eventResult.rows[0].date) < new Date()) {
      throw new AppError(400, "event already passed");
    }

    if (eventResult.rows[0].available_seats < tickets_booked) {
      throw new AppError(400, "Insufficient seats");
    }

    const total_price = Number(eventResult.rows[0].price) * tickets_booked;

    await client.query(
      `
        UPDATE events
        SET available_seats = available_seats - $1,
        updated_at = NOW()
        WHERE id = $2
        `,
      [tickets_booked, event_id],
    );

    const bookingResult = await client.query(
      `
        INSERT INTO bookings(
        event_id,
        attendee_id,
        tickets_booked,
        total_price,
        status)VALUES ($1, $2, $3, $4, $5)RETURNING *

        `,
      [event_id, userId, tickets_booked, total_price, "confirmed"],
    );

    await client.query("COMMIT");
    return bookingResult;

    // console.log(bookingResult.rows);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
};

const getUserBookingInToDB = async (req: Request) => {
  const userId = req.user?.id;

  if (!userId) {
    throw new AppError(401, "invalid token");
  }

  const result = await pool.query(
    `
    SELECT
      bookings.id,
      json_build_object(
        'id', events.id,
        'title', events.title,
        'date', events.date,
        'location', events.location
      ) AS event,
      bookings.tickets_booked,
      bookings.total_price,
      bookings.status,
      bookings.created_at

    FROM bookings

    JOIN events
    ON bookings.event_id = events.id

    WHERE bookings.attendee_id = $1

    ORDER BY bookings.created_at DESC
    `,
    [userId],
  );

  return result.rows;
};

const cancelBookingIntoDB = async (booking_id: string, userId: number) => {
  const bookingId = Number(booking_id);

  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    throw new AppError(400, "invalid id");
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const bookingEvent = await client.query(
      `
        SELECT * FROM bookings WHERE id = $1
        FOR UPDATE;
        `,
      [bookingId],
    );
    if (bookingEvent.rowCount === 0) {
      throw new AppError(404, "booking not found");
    }
    if (bookingEvent.rows[0].attendee_id !== userId) {
      throw new AppError(403, "booking belongs to another user");
    }

    if (bookingEvent.rows[0].status === "cancelled") {
      throw new AppError(409, "already cancelled");
    }
    const eventId = bookingEvent.rows[0].event_id;
    const eventResult = await client.query(
      `
        SELECT date FROM events WHERE id = $1 FOR UPDATE
        
        `,
      [eventId],
    );

    const eventDate = eventResult.rows[0].date;

    if (new Date(eventDate) <= new Date()) {
      throw new AppError(400, "event already passed");
    }

    const result = await client.query(
      `
        UPDATE bookings SET status = $1,
        updated_at = NOW()
        WHERE id = $2
        RETURNING *;
        `,
      ["cancelled", bookingId],
    );
    const bookingEventData = bookingEvent.rows[0];
    await client.query(
      `
        UPDATE events
        SET available_seats = available_seats + $1,
        updated_at = NOW()
        WHERE id = $2;
        `,
      [bookingEventData.tickets_booked, bookingEventData.event_id],
    );

    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
export const bookingService = {
  createBookingIntoDB,
  getUserBookingInToDB,
  cancelBookingIntoDB,
};
