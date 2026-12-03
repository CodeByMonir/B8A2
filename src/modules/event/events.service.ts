import { pool } from "../../config/db";
import AppError from "../../utils/AppError";
import type { IEvent, UpdateEventPayload } from "./events.interface";

const createEventsIntoDB = async (payload: any, organizer_id: number) => {
	try {
		const {
			title,
			description,
			category,
			date,
			location,
			total_seats,
			price,
		} = payload;

		const organizer = await pool.query(
			"SELECT * FROM users WHERE id = $1",
			[organizer_id],
		);

		if (organizer.rowCount === 0) {
			throw new AppError(401, "Organizer not found");
		}

		const available_seats = total_seats;

		const result = await pool.query(
			`
            INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *;
        `,
			[
				title,
				description,
				category,
				date,
				location,
				total_seats,
				available_seats,
				price,
				organizer_id,
			],
		);

		return result.rows[0];
	} catch (error: any) {
		if (error.code === "23505") {
			throw new AppError(409, "An event with this title already exists");
		}

		throw error;
	}
};

const getAllEventsFromDB = async (search?: string) => {
	let query = "SELECT * FROM events";
	const values: string[] = [];

	if (search) {
		query += ` WHERE title ILIKE $1 OR description ILIKE $1`;
		values.push(`%${search}%`);
	}

	query += " ORDER BY created_at DESC";

	const result = await pool.query(query, values);

	return result.rows;
};

const getSingleEventFromDB = async (id: number) => {
	const result = await pool.query(
		`
        SELECT
            e.*,
            json_build_object(
                'id', u.id,
                'name', u.name,
                'email', u.email
            ) AS organizer
        FROM events e
        JOIN users u ON e.organizer_id = u.id
        WHERE e.id = $1
        `,
		[id],
	);

	if (result.rows.length === 0) {
		throw new AppError(404, "Event not found");
	}

	return result.rows[0];
};


const updateEventFromDB = async (
	id: number,
	organizerId: number,
	payload: Partial<IEvent>,
) => {
	// 1. Validate event ID
	if (!Number.isInteger(id) || id <= 0) {
		throw new AppError(400, "Invalid event ID");
	}

	const client = await pool.connect();

	try {
		await client.query("BEGIN");

		// 2. Check event existence and ownership
		const eventResult = await client.query(
			`
			SELECT *
			FROM events
			WHERE id = $1
			AND organizer_id = $2
			FOR UPDATE
			`,
			[id, organizerId],
		);

		if (eventResult.rows.length === 0) {
			throw new AppError(404, "Event not found");
		}

		// 3. Allowed fields
		// available_seats is calculated by the backend
		const allowedFields: (keyof IEvent)[] = [
			"title",
			"description",
			"category",
			"date",
			"location",
			"total_seats",
			"price",
		];

		const fields = Object.keys(payload).filter((key): key is keyof IEvent =>
			allowedFields.includes(key as keyof IEvent),
		);

		if (fields.length === 0) {
			throw new AppError(400, "No fields provided for update");
		}

		// 4. Calculate available seats when total_seats changes
		let availableSeats: number | undefined;

		if (fields.includes("total_seats")) {
			const newTotalSeats = Number(payload.total_seats);

			if (!Number.isInteger(newTotalSeats) || newTotalSeats < 0) {
				throw new AppError(400, "Invalid total seats");
			}

			// Count confirmed tickets already sold
			const soldResult = await client.query(
				`
				SELECT COALESCE(SUM(tickets_booked), 0) AS sold
				FROM bookings
				WHERE event_id = $1
				AND status = 'confirmed'
				`,
				[id],
			);

			const sold = Number(soldResult.rows[0].sold);

			// Prevent total seats from going below sold tickets
			if (newTotalSeats < sold) {
				throw new AppError(
					400,
					"Total seats cannot be less than confirmed tickets sold",
				);
			}

			availableSeats = newTotalSeats - sold;
		}

		// 5. Prepare dynamic UPDATE query
		const values: any[] = [];

		const updateFields = [...fields];

		if (availableSeats !== undefined) {
			updateFields.push("available_seats");
		}

		const setQuery = updateFields
			.map((field, index) => {
				if (field === "available_seats") {
					values.push(availableSeats);
				} else {
					values.push(payload[field as keyof IEvent]);
				}

				return `${field} = $${index + 1}`;
			})
			.join(", ");

		// 6. Add updated_at
		values.push(new Date());

		const updatedAtIndex = values.length;
		const idIndex = values.length + 1;
		const organizerIdIndex = values.length + 2;

		// 7. Update event
		const result = await client.query(
			`
			UPDATE events
			SET ${setQuery}, updated_at = $${updatedAtIndex}
			WHERE id = $${idIndex}
			AND organizer_id = $${organizerIdIndex}
			RETURNING *
			`,
			[...values, id, organizerId],
		);

		if (result.rows.length === 0) {
			throw new AppError(404, "Event not found");
		}

		// 8. Fetch organizer information
		const organizerResult = await client.query(
			`
			SELECT id, name, email
			FROM users
			WHERE id = $1
			`,
			[result.rows[0].organizer_id],
		);

		// 9. Commit transaction
		await client.query("COMMIT");

		// 10. Return updated event with organizer
		return {
			...result.rows[0],
			organizer: organizerResult.rows[0] || null,
		};
	} catch (error) {
		await client.query("ROLLBACK");
		throw error;
	} finally {
		client.release();
	}
};

const deleteEventFromDB = async (id: number, organizerId: number) => {

	const client = await pool.connect();

	try {
		await client.query("BEGIN");

		// 2. Find event and lock the row
		const eventResult = await client.query(
			`
			SELECT id, organizer_id
			FROM events
			WHERE id = $1
			FOR UPDATE
			`,
			[id],
		);

		if (eventResult.rows.length === 0) {
			throw new AppError(404, "Event not found");
		}

		// 3. Check event ownership
		if (Number(eventResult.rows[0].organizer_id) !== Number(organizerId)) {
			throw new AppError(
				403,
				"You are not authorized to delete this event",
			);
		}

		// 4. Check for confirmed bookings
		const bookingResult = await client.query(
			`
			SELECT EXISTS (
				SELECT 1
				FROM bookings
				WHERE event_id = $1
				AND status = 'confirmed'
			) AS has_confirmed_bookings
			`,
			[id],
		);

		if (bookingResult.rows[0].has_confirmed_bookings) {
			throw new AppError(
				400,
				"Cannot delete event with confirmed bookings",
			);
		}

		// 5. Delete event
		// Cancelled bookings will be removed through ON DELETE CASCADE
		const deleteResult = await client.query(
			`
			DELETE FROM events
			WHERE id = $1
			AND organizer_id = $2
			RETURNING id
			`,
			[id, organizerId],
		);

		if (deleteResult.rows.length === 0) {
			throw new AppError(404, "Event not found");
		}

		// 6. Commit transaction
		await client.query("COMMIT");

		return null;
	} catch (error) {
		await client.query("ROLLBACK");
		throw error;
	} finally {
		client.release();
	}
};


export const EventsService = {
	createEventsIntoDB,
	getAllEventsFromDB,
	getSingleEventFromDB,
	updateEventFromDB,
	deleteEventFromDB,
};
