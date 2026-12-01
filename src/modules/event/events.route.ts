import { Router } from "express";
import { EventsController } from "./events.controller";
import auth from "../../middleware/auth";
import authorize from "../../middleware/authorize";
import { UserRole } from "../../types/userRole";


const router = Router();

router.post("/", auth, authorize(UserRole.organizer), EventsController.createEvents);

export const eventsRouter = router;