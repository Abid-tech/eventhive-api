import { Router } from "express";
import { authController } from "./auth.controller";
import { auth } from "../../middleware/auth.middleware";

const route = Router()


route.post('/signup', authController.createUser)
route.post('/login',authController.loginUser)



export const authRoute = route