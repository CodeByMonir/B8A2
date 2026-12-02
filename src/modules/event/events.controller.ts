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
		const result = await EventsService.getAllEventsFromDB();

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