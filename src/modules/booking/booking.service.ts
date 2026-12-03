import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";




const bookEventTicketsToDB = async (payload: any,attendeeId: number) => {
  const client = await pool.connect();

  try {
    const { event_id, tickets_booked } = payload;

    if (!payload ||typeof payload !== "object" ||Array.isArray(payload) ) {
      throw new AppError("Invalid request body", 400);
    }

    if (
      Object.keys(payload).length !== 2 ||
      !Object.keys(payload).every((key) =>
        ["event_id", "tickets_booked"].includes(key)
      )
    ) {
      throw new AppError("Invalid request body", 400);
    }


    if (
      typeof event_id !== "number" ||
      !Number.isInteger(event_id) ||
      event_id <= 0
    ) {
      throw new AppError("Invalid event ID", 400);
    }


    if (
      typeof tickets_booked !== "number" ||
      !Number.isInteger(tickets_booked) ||
      tickets_booked <= 0
    ) {
      throw new AppError("Tickets booked must be a positive integer", 400);
    }

    await client.query("BEGIN");


    const eventResult = await client.query(
      `
      SELECT
        id,
        organizer_id,
        date,
        date <= NOW() AS has_passed,
        available_seats,
        price
      FROM events
      WHERE id = $1
      FOR UPDATE
      `,
      [event_id]
    );

    // Check whether event exists
    if (eventResult.rowCount === 0) {
      throw new AppError("Event not found", 404);
    }

    const event = eventResult.rows[0];


    if (Number(event.organizer_id) === attendeeId) {
      throw new AppError("Organizers cannot book their own events",403 );
    }


    if (event.has_passed) {
      throw new AppError("Cannot book tickets for an event that has already passed", 400);
    }


    if (event.available_seats < tickets_booked) {
      throw new AppError("Insufficient seats available",400);
    }


    await client.query(
      `
      UPDATE events
      SET
        available_seats = available_seats - $1,
        updated_at = NOW()
      WHERE id = $2
      `,
      [tickets_booked, event_id]
    );


    const bookingResult = await client.query(
            `
            WITH booking_input AS (
                SELECT
                $1::INT AS event_id,
                $2::INT AS attendee_id,
                $3::INT AS tickets_booked
            )
            INSERT INTO bookings (
                event_id,
                attendee_id,
                tickets_booked,
                total_price,
                status
            )
            SELECT
                events.id,
                booking_input.attendee_id,
                booking_input.tickets_booked,
                events.price * booking_input.tickets_booked,
                'confirmed'
            FROM events
            CROSS JOIN booking_input
            WHERE events.id = booking_input.event_id
            RETURNING *
            `,
            [event_id, attendeeId, tickets_booked]
            );

    await client.query("COMMIT");

    return bookingResult.rows[0];

  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};




const getUserBookingsFromDB = async (attendeeId: number) => {
  const result = await pool.query(
    `
    SELECT
      bookings.id,
      JSON_BUILD_OBJECT(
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
    INNER JOIN events
      ON bookings.event_id = events.id
    WHERE bookings.attendee_id = $1
    ORDER BY bookings.created_at DESC
    `,
    [attendeeId]
  );

  return result.rows;
};




const cancelBookingFromDB = async (id: string,attendeeId: number) => {

  const client = await pool.connect();

  try {
    const bookingId = Number(id);


    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      throw new AppError("Invalid booking ID", 400);
    }

    await client.query("BEGIN");


    const initialBookingResult = await client.query(
      `
      SELECT id, event_id
      FROM bookings
      WHERE id = $1
      `,
      [bookingId]
    );

    if (initialBookingResult.rowCount === 0) {
      throw new AppError("Booking not found", 404);
    }

    const eventId = initialBookingResult.rows[0].event_id;


    const eventResult = await client.query(
      `
      SELECT id, date
      FROM events
      WHERE id = $1
      FOR UPDATE
      `,
      [eventId]
    );

    if (eventResult.rowCount === 0) {
      throw new AppError("Event not found", 404);
    }


    const bookingResult = await client.query(
      `
      SELECT *
      FROM bookings
      WHERE id = $1
      FOR UPDATE
      `,
      [bookingId]
    );

    if (bookingResult.rowCount === 0) {
      throw new AppError("Booking not found", 404);
    }

    const booking = bookingResult.rows[0];
    const event = eventResult.rows[0];


    if (Number(booking.attendee_id) !== attendeeId) {
      throw new AppError(
        "You are not authorized to cancel this booking",
        403
      );
    }


    if (booking.status === "cancelled") {
      throw new AppError("Booking is already cancelled", 409);
    }

  
    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(
        "Cannot cancel a booking after the event has started",
        400
      );
    }

   
    const updatedBookingResult = await client.query(
      `
      UPDATE bookings
      SET
        status = 'cancelled',
        updated_at = NOW()
      WHERE id = $1
      RETURNING *
      `,
      [bookingId]
    );


    await client.query(
      `
      UPDATE events
      SET
        available_seats = available_seats + $1,
        updated_at = NOW()
      WHERE id = $2
      `,
      [booking.tickets_booked, eventId]
    );

    await client.query("COMMIT");

    return updatedBookingResult.rows[0];

  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};



export const bookingService = {
    bookEventTicketsToDB,
    getUserBookingsFromDB,
    cancelBookingFromDB
}