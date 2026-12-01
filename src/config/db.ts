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
                title VARCHAR(255) UNIQUE NOT NULL,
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

		console.log("Database Connected!!!");
	} catch (error) {
		console.error("Failed to connect to PostgreSQL:", error);
	}
};
