import { Router } from "express";
import { authController } from "./auth.controller";
import validateRequest from "../../middleware/validateRequest";
import loginValidationSchema from "./auth.validation";

const router = Router();


router.post("/signup", authController.signupUser);
router.post(
	"/login",
	validateRequest(loginValidationSchema),
	authController.loginUser,
);

export const authRouter = router;