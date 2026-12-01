import type { Request, Response, NextFunction } from "express";
import { authService } from "./auth.service";
import sendResponse from "../../utils/sendResponse";

// Create User By Signup
const signupUser = async (req: Request, res: Response, next: NextFunction) => {
	try {
		const result = await authService.signupUserIntoDB(req.body);

		sendResponse(res, {
			statusCode: 201,
			success: true,
			message: "Account signup successfully!",
			data: result,
		});
	} catch (error) {
		next(error);
	}
};

// Login User & Create token
const loginUser = async (req: Request, res: Response, next: NextFunction) => {
	try {
		const result = await authService.loginUserIntoDB(req.body);

		sendResponse(res, {
			statusCode: 200,
			success: true,
			message: "User logged in successfully!",
			data: result,
		});
	} catch (error) {
		next(error);
	}
};

export const authController = {
	signupUser,
	loginUser,
};
