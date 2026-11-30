import { Router } from "express";
import { authController } from "./auth.controller";

const route = Router();

export const authRoute = route;

route.post("/signup", authController.userSignup);
route.post("/login", authController.userLogin);
