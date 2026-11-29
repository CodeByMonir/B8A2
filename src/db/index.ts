import { Pool } from "pg";
import config from "../config";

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


            
		console.log("Database Connected!!!");
	} catch (error) {
		console.error("Failed to connect to PostgreSQL:", error);
	}
};
