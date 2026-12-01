import { pool } from "../../config/db";
import AppError from "../../utils/AppError";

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

export const EventsService = {
	createEventsIntoDB,
};
