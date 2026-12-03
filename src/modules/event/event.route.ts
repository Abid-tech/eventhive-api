import { Router } from "express";
import { eventController } from "./event.controller";
import { auth } from "../../middleware/auth.middleware";

const route = Router()


route.post('/', auth(['organizer']) , eventController.createEvent)
route.get('/', eventController.getEvent)
route.get('/:id',eventController.getEventById)
route.patch("/:id",auth(["organizer"]),eventController.updateEvent)
route.delete("/:id",auth(["organizer"]),eventController.deleteEvent);



export const eventRoute = route