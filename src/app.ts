import express, { type Application, type Request, type Response } from "express";
import globalErrorHandler from "./middleware/globalErrorHandler.js";
import notFound from "./middleware/notFound";
import { authRouter } from "./modules/auth/auth.route";
import { eventsRouter } from "./modules/event/events.route";
import { bookingsRouter } from "./modules/booking/booking.route";

const app: Application = express();

app.use(express.json());
app.use(express.text());

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventsRouter);
app.use("/api/v1/bookings", bookingsRouter);

app.get("/", (req: Request, res: Response) => {
	res.status(200).json({
		success: true,
		message: "Welcome to server!",
		author: "CodeByMonir",
	});
});

app.use(notFound);

app.use(globalErrorHandler);

export default app;