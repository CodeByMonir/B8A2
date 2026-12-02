import { pool } from "../../config/db";
import AppError from "../../utils/AppError";
import type { IBookingPayload } from "./booking.interface";


const createBookingsIntoDB = async (
	attendeeId: number,
	payload: IBookingPayload,
) => {
	const { event_id, tickets_booked } = payload;

	// 1. Validate request body
	if (
		!Number.isInteger(event_id) ||
		event_id <= 0 ||
		!Number.isInteger(tickets_booked) ||
		tickets_booked <= 0
	) {
		throw new AppError(400, "Invalid event ID or ticket quantity");
	}

	const client = await pool.connect();
	let transactionStarted = false;

	try {
		// 2. Start transaction
		await client.query("BEGIN");
		transactionStarted = true;

		// 3. Find event and lock the row
		const eventResult = await client.query(
			`
			SELECT *
			FROM events
			WHERE id = $1
			FOR UPDATE
			`,
			[event_id],
		);

		if (eventResult.rows.length === 0) {
			throw new AppError(404, "Event not found");
		}

		const event = eventResult.rows[0];

		// 4. Prevent organizer from booking own event
		if (Number(event.organizer_id) === Number(attendeeId)) {
			throw new AppError(403, "Organizers cannot book their own events");
		}

		// 5. Check whether event date has passed
		const eventDate = new Date(event.date);

		if (
			Number.isNaN(eventDate.getTime()) ||
			eventDate.getTime() <= Date.now()
		) {
			throw new AppError(400, "This event has already passed");
		}

		// 6. Check available seats
		if (Number(event.available_seats) < tickets_booked) {
			throw new AppError(400, "Sold out or insufficient available seats");
		}

		// 7. Calculate total price
		const total_price = Number(event.price) * tickets_booked;

		// 8. Decrement available seats
		await client.query(
			`
			UPDATE events
			SET available_seats = available_seats - $1,
				updated_at = NOW()
			WHERE id = $2
			`,
			[tickets_booked, event_id],
		);

		// 9. Insert confirmed booking
		const bookingResult = await client.query(
			`
			INSERT INTO bookings (
				attendee_id,
				event_id,
				tickets_booked,
				total_price,
				status
			)
			VALUES ($1, $2, $3, $4, 'confirmed')
			RETURNING
				id,
				event_id,
				attendee_id AS attendee_id,
				tickets_booked,
				total_price,
				status,
				created_at,
				updated_at
			`,
			[attendeeId, event_id, tickets_booked, total_price],
		);

		// 10. Commit transaction
		await client.query("COMMIT");
		transactionStarted = false;

		return bookingResult.rows[0];
	} catch (error) {
		// 11. Rollback transaction if started
		if (transactionStarted) {
			await client.query("ROLLBACK");
		}

		throw error;
	} finally {
		// 12. Release database connection
		client.release();
	}
};


const showAllBookingsFromDB = async (userId: number) => {
	const result = await pool.query(
		`
		SELECT
			b.id,
			JSON_BUILD_OBJECT(
				'id', e.id,
				'title', e.title,
				'date', e.date,
				'location', e.location
			) AS event,
			b.tickets_booked,
			b.total_price,
			b.status,
			b.created_at
		FROM bookings AS b
		INNER JOIN events AS e
			ON b.event_id = e.id
		WHERE b.attendee_id = $1
		ORDER BY b.created_at DESC
		`,
		[userId],
	);

	return result.rows;
};


const cancelBookingsFromDB = async (bookingId: number, attendeeId: number) => {
	// 1. Validate booking ID
	if (!Number.isInteger(bookingId) || bookingId <= 0) {
		throw new AppError(400, "Invalid booking ID");
	}

	const client = await pool.connect();
	let transactionStarted = false;

	try {
		// 2. Start transaction
		await client.query("BEGIN");
		transactionStarted = true;

		// 3. Find booking and lock the row
		const bookingResult = await client.query(
			`
			SELECT *
			FROM bookings
			WHERE id = $1
			FOR UPDATE
			`,
			[bookingId],
		);

		if (bookingResult.rows.length === 0) {
			throw new AppError(404, "Booking not found");
		}

		const booking = bookingResult.rows[0];

		// 4. Check booking ownership
		if (Number(booking.attendee_id) !== Number(attendeeId)) {
			throw new AppError(
				403,
				"You are not authorized to cancel this booking",
			);
		}

		// 5. Check whether booking is already cancelled
		if (booking.status === "cancelled") {
			throw new AppError(409, "Booking is already cancelled");
		}

		// 6. Find event and lock the row
		const eventResult = await client.query(
			`
			SELECT id, date
			FROM events
			WHERE id = $1
			FOR UPDATE
			`,
			[booking.event_id],
		);

		if (eventResult.rows.length === 0) {
			throw new AppError(404, "Event not found");
		}

		const event = eventResult.rows[0];

		// 7. Check whether event has already started
		const eventDate = new Date(event.date);

		if (
			Number.isNaN(eventDate.getTime()) ||
			eventDate.getTime() <= Date.now()
		) {
			throw new AppError(
				400,
				"Cannot cancel booking after the event has started",
			);
		}

		// 8. Update booking status
		const updateBookingResult = await client.query(
			`
			UPDATE bookings
			SET status = 'cancelled',
				updated_at = NOW()
			WHERE id = $1
			RETURNING
				id,
				event_id,
				attendee_id AS attendee_id,
				tickets_booked,
				total_price,
				status,
				created_at,
				updated_at
			`,
			[bookingId],
		);

		// 9. Restore available seats
		await client.query(
			`
			UPDATE events
			SET available_seats = available_seats + $1,
				updated_at = NOW()
			WHERE id = $2
			`,
			[booking.tickets_booked, booking.event_id],
		);

		// 10. Commit transaction
		await client.query("COMMIT");
		transactionStarted = false;

		return updateBookingResult.rows[0];
	} catch (error) {
		// 11. Rollback transaction
		if (transactionStarted) {
			try {
				await client.query("ROLLBACK");
			} catch {
				// Preserve the original error
			}
		}

		throw error;
	} finally {
		// 12. Release database connection
		client.release();
	}
};




export const bookingsService = {
	createBookingsIntoDB,
	showAllBookingsFromDB,
	cancelBookingsFromDB,
};
