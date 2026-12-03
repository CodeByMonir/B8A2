import type { NextFunction, Request, Response } from "express";
import sendResponse from "../../utils/sendResponse";
import { EventsService } from "./events.service";
import AppError from "../../utils/AppError";


const createEvents = async (req: Request, res: Response, next: NextFunction) => {
    try {
		const result = await EventsService.createEventsIntoDB(
			req.body,
			req.user!.id,
		);

		if (req.body?.price && req.body?.price < 0) {
			sendResponse(res, {
				success: false,
				statusCode: 400,
				message: "Price cannot be negative",
			});
			return;
		}

		if (req.body?.total_seats && req.body?.total_seats <= 0) {
			sendResponse(res, {
				success: false,
				statusCode: 400,
				message: "Total seats cannot be zero or negative",
			});
			return;
		}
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

const getAllEvents = async (req: Request, res: Response, next: NextFunction) => {
	try {
		const result = await EventsService.getAllEventsFromDB(req.query.search as string);

		sendResponse(res, {
			statusCode: 200,
			success: true,
			message: "Events retrieved successfully!",
			data: result,
		});
	} catch (error) {
		next(error);
	}
}

const getSingleEvent = async (req: Request, res: Response, next: NextFunction) => {
	try {

		const eventId = Number(req.params.id);

		if (!Number.isInteger(eventId) || eventId <= 0) {
			throw new AppError(400, "Invalid event ID");
		}

		const result = await EventsService.getSingleEventFromDB(eventId);

		sendResponse(res, {
			statusCode: 200,
			success: true,
			message: "Event retrieved successfully!",
			data: result,
		});
	} catch (error) {
		next(error);
	}
}

const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
	try {
		const eventId = Number(req.params.id);

		if (!Number.isInteger(eventId) || eventId <= 0) {
			throw new AppError(400, "Invalid event ID");
		}

		const result = await EventsService.updateEventFromDB(eventId, req.user!.id, req.body);

		sendResponse(res, {
			statusCode: 200,
			success: true,
			message: "Event updated successfully!",
			data: result,
		});
	} catch (error) {
		next(error);
	}
};

const deleteEvent = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const eventId = Number(req.params.id);

		if (!Number.isInteger(eventId) || eventId <= 0) {
			throw new AppError(400, "Invalid event ID");
		}

		const result = await EventsService.deleteEventFromDB(
			eventId,
			req.user!.id
		);

		sendResponse(res, {
			statusCode: 200,
			success: true,
			message: "Event deleted successfully!",
			data: result,
		});
	} catch (error) {
		next(error);
	}
};


export const EventsController = {
	createEvents,
	getAllEvents,
	getSingleEvent,
	updateEvent,
	deleteEvent,
};