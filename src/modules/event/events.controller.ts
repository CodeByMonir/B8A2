import type { NextFunction, Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { EventsService } from "./events.service";


const createEvents = async (req: Request, res: Response, next: NextFunction) => {
    try {
		const result = await EventsService.createEventsIntoDB(
			req.body,
			req.user!.id,
		);

		sendResponse(res, {
			statusCode: 201,
			success: true,
			message: "Event created successfully!",
			data: result,
		});
	} catch (error) {
		next(error);
	}
}

export const EventsController = {
    createEvents,
}