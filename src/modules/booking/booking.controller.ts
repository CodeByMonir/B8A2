import type { NextFunction, Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { bookingsService } from "./booking.service";


const createBooking = async (req: Request, res: Response, next: NextFunction) => {
    try {
		const result = await bookingsService.createBookingsIntoDB(
			req.user!.id,
			req.body,
		);

		sendResponse(res, {
			statusCode: 201,
			success: true,
			message: "Booking created successfully!",
			data: result,
		});
	} catch (error) {
		next(error);
	}
}

const getAllBookings = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const result = await bookingsService.showAllBookingsFromDB(
			req.user!.id
		);

		sendResponse(res, {
			statusCode: 200,
			success: true,
			message: "Bookings retrieved successfully!",
			data: result,
		});
	} catch (error) {
		next(error);
	}
};


const cancelBookings = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const result = await bookingsService.cancelBookingsFromDB(
			Number(req.params.id),
			Number(req.user!.id),
		);

		sendResponse(res, {
			statusCode: 200,
			success: true,
			message: "Booking cancelled successfully",
			data: result,
		});
	} catch (error) {
		next(error);
	}
};



export const bookingsController = {
	createBooking,
	getAllBookings,
	cancelBookings,
};