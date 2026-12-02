import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../../config/db";
import config from "../../config/env";
import AppError from "../../utils/AppError";
import type { IUser, LUser } from "./auth.interface";

const signupUserIntoDB = async (payload: IUser) => {
	try {
		const { name, email, password, role } = payload;

		const hasPassword = await bcrypt.hash(password, 10);
		// console.log(hasPassword);

		const result = await pool.query(
			`
            INSERT INTO users (name, email, password, role) VALUES($1, $2, $3, COALESCE($4, 'attendee')) RETURNING *
        `,
			[name, email, hasPassword, role],
		);

		delete result.rows[0].password;
		return result.rows[0];
	} catch (error: any) {
		if (error.code === "23505") {
			throw new AppError(
				409,
				"An account with this email already exists",
			);
		}

		throw error;
	}
};

const loginUserIntoDB = async (payload: LUser) => {
	const { email, password } = payload;

	const user = await pool.query(
		`
			SELECT * FROM users WHERE email=$1
		`,
		[email],
	);

	if (user.rowCount === 0) {
		throw new AppError(401, "Invalid email or password");
	}

	const matchPassword = await bcrypt.compare(password, user.rows[0].password);

	if (!matchPassword) {
		throw new AppError(401, "Invalid email or password");
	}

	const { id, name, role } = user.rows[0];

	const jwtPayload = {
		id: id,
		name: name,
		email: email,
		role: role,
	};

	const accessToken = jwt.sign(jwtPayload, config.jwt_secret, {
		expiresIn: config.jwt_validation,
	});

	delete user.rows[0].password;
	return { accessToken, user: user.rows[0] };
};

export const authService = {
	signupUserIntoDB,
	loginUserIntoDB,
};
