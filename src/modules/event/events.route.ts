import { Router } from "express";
import { EventsController } from "./events.controller";
import auth from "../../middleware/auth";
import authorize from "../../middleware/authorize";
import { UserRole } from "../../types/userRole";


const router = Router();

router.post("/", auth, authorize(UserRole.organizer), EventsController.createEvents);
router.get("/", EventsController.getAllEvents);
router.get("/:id", EventsController.getSingleEvent);
router.patch("/:id", auth, authorize(UserRole.organizer), EventsController.updateEvent);
router.delete("/:id", auth, authorize(UserRole.organizer), EventsController.deleteEvent);

export const eventsRouter = router;