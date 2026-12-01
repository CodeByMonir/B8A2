import type { NextFunction, Request, Response } from "express";
import type { Role } from "../types/roles";
import sendResponse from "../utils/sendResponse";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/env";
import { pool } from "../config/db";

const authorize = (...roles: Role[]) => {
	return async (req: Request, res: Response, next: NextFunction) => {
		try {
			const authHeader = req.headers.authorization;

			// Check token
			if (!authHeader) {
				return sendResponse(res, {
					statusCode: 401,
					success: false,
					message: "Unauthorized: Token is required",
				});
			}

			// Accept Bearer token and direct token
			const token = authHeader.startsWith("Bearer ")
				? authHeader.slice(7)
				: authHeader;

			if (!token || token.includes(" ")) {
				return sendResponse(res, {
					statusCode: 401,
					success: false,
					message: "Unauthorized: Invalid token",
				});
			}

			// Verify JWT
			const decoded = jwt.verify(token, config.jwt_secret) as JwtPayload;

			if (!decoded.email) {
				return sendResponse(res, {
					statusCode: 401,
					success: false,
					message: "Unauthorized: Invalid token payload",
				});
			}

			// Get current user from database
			const result = await pool.query(
				"SELECT id, name, email, role FROM users WHERE email = $1",
				[decoded.email],
			);

			if (result.rows.length === 0) {
				return sendResponse(res, {
					statusCode: 401,
					success: false,
					message: "Unauthorized: User not found",
				});
			}

			const user = result.rows[0];

			// Check user role
			if (roles.length && !roles.includes(user.role)) {
				return sendResponse(res, {
					statusCode: 403,
					success: false,
					message: "Forbidden: caller is not an organizer",
				});
			}

			// Attach authenticated user
			req.user = user;

			next();
		} catch (error) {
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
};

export default authorize;
