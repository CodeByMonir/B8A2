import { Pool } from "pg";
import config from "./env";

export const pool = new Pool({
	connectionString: config.database_url,
});

export const connectDB = async (): Promise<void> => {
	try {
		await pool.query(`
                CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password TEXT NOT NULL,
                role VARCHAR(20) NOT NULL DEFAULT 'attendee' CHECK (role IN ('attendee', 'organizer')),
                created_at TIMESTAMP NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMP NOT NULL DEFAULT NOW()
                );
            `);

        await pool.query(`
                CREATE TABLE IF NOT EXISTS events(
                id SERIAL PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                description TEXT,
                category VARCHAR(100),
                date TIMESTAMP NOT NULL,
                location TEXT NOT NULL,
                total_seats INTEGER NOT NULL,
                available_seats INTEGER NOT NULL,
                price DECIMAL(10, 2) NOT NULL,
                organizer_id INT REFERENCES users(id) ON DELETE CASCADE,
                created_at TIMESTAMP NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMP NOT NULL DEFAULT NOW()
                );
            `);


            await pool.query(`
                CREATE TABLE IF NOT EXISTS bookings (
                    id SERIAL PRIMARY KEY,
                    attendee_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
                    tickets_booked INTEGER NOT NULL CHECK (tickets_booked > 0),
                    total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
                    status VARCHAR(20) NOT NULL DEFAULT 'pending'
                        CHECK (status IN ('pending', 'confirmed', 'cancelled')),
                    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
                    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
                );
            `);

            await pool.query(`
                ALTER TABLE bookings
                ADD COLUMN IF NOT EXISTS total_price NUMERIC(10, 2)
                NOT NULL DEFAULT 0
            `);


		console.log("Database Connected!!!");
	} catch (error) {
		console.error("Failed to connect to PostgreSQL:", error);
	}
};
