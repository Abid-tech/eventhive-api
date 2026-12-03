import express from "express";
import { auth } from "../../middleware/auth.middleware";
import { bookingController } from "./booking.controller";

const route = express.Router();

route.post("/",auth(["attendee", "organizer"]), bookingController.bookEventTickets);
route.get("/",auth(["attendee", "organizer"]),bookingController.getUserBookings);
route.patch("/:id/cancel",auth(["attendee", "organizer"]),bookingController.cancelBooking);

export const bookingRoute = route
