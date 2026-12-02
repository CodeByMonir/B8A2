import { Router } from "express";
import auth from "../../middleware/auth";
import authorize from "../../middleware/authorize";
import { UserRole } from "../../types/userRole";
import { bookingsController } from "./booking.controller";

const router = Router();

router.post(
	"/",
	auth,
	authorize(UserRole.attendee, UserRole.organizer),
	bookingsController.createBooking,
);
router.get(
	"/",
	auth,
	authorize(UserRole.attendee, UserRole.organizer),
	bookingsController.getAllBookings,
);
router.patch(
	"/:id/cancel",
	auth,
	authorize(UserRole.attendee, UserRole.organizer),
	bookingsController.cancelBookings,
);



export const bookingsRouter = router;
