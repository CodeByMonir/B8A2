import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { pool } from "../config/db";
import config from "../config/env";
import sendResponse from "../utils/sendResponse";

const auth = async (req: Request, res: Response, next: NextFunction) => {
	try {
		const authHeader = req.headers.authorization;

		// Check authorization header
		if (!authHeader) {
			return sendResponse(res, {
				statusCode: 401,
				success: false,
				message: "Unauthorized: Token is required",
			});
		}

		// Support both Bearer token and raw token
		const token = authHeader.startsWith("Bearer ")
			? authHeader.split(" ")[1]
			: authHeader;

		if (!token || token.split(" ").length !== 1) {
			return sendResponse(res, {
				statusCode: 401,
				success: false,
				message: "Unauthorized: Invalid token format",
			});
		}

		// Verify JWT
		const decoded = jwt.verify(token, config.jwt_secret) as JwtPayload;

		// Validate user ID from token
		if (!decoded.id) {
			return sendResponse(res, {
				statusCode: 401,
				success: false,
				message: "Unauthorized: Invalid token payload",
			});
		}

		// Get current user from database
		const result = await pool.query(
			`SELECT id, name, email, role FROM users WHERE id = $1`,
			[decoded.id],
		);

		if (result.rowCount === 0) {
			return sendResponse(res, {
				statusCode: 401,
				success: false,
				message: "Unauthorized: User not found",
			});
		}

		// Attach authenticated user to request
		req.user = result.rows[0];

		next();
	} catch (error) {
		// Invalid or expired JWT
		if (
			error instanceof jwt.JsonWebTokenError ||
			error instanceof jwt.TokenExpiredError
		) {
			return sendResponse(res, {
				statusCode: 401,
				success: false,
				message: "Unauthorized: Invalid or expired token",
			});
		}

		next(error);
	}
};

export default auth;
