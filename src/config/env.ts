import dotenv from "dotenv";
import path from "node:path";
import type { StringValue } from "ms";

dotenv.config({
	path: path.join(process.cwd(), ".env"),
});

const config = {
	port: process.env.PORT,
	database_url: process.env.DATABASE_URL as string,
	jwt_secret: process.env.JWT_SECRET as string,
	jwt_refresh_secret: process.env.JWT_REFRESH_SECRET as string,
	jwt_validation: process.env.JWT_VALIDATION as StringValue,
};

export default config;
