import type { Request, Response } from "express";
import sendResponse from "../utils/sendResponse";
import { authService } from "./auth.service";

// Create User By SingUp
const signupUser = async (req: Request, res: Response) => {
    try {
        const result = await authService.signupUserIntoDB(req.body);

        sendResponse(res, {
			statusCode: 201,
			success: true,
			message: "Account signup successfully!",
			data: result,
		});
    } catch (error: any) {
        sendResponse(res, {
            statusCode: 500,
            success: false,
            message: error?.message,
            error: error,
        })
    }
}

// Login User & Create token
const loginUser = async (req: Request, res: Response) => {
    try {
        const result = await authService.loginUserIntoDB(req.body);

        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "User logged in successfully!",
            data: result
        })
    } catch (error: any) {
        sendResponse(res, {
            statusCode: 500,
            success: false,
            message: error?.message,
            error: error
        })
    }
}


export const authController = {
	signupUser,
	loginUser,
};