import type { NextFunction, Request, Response } from "express";
import { bookingService } from "./booking.service";


const bookEventTickets = async (req: Request,res: Response,next: NextFunction) => {
  try {
    const result = await bookingService.bookEventTicketsToDB(req.body,req.user!.id);

    return res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result
    });

  } catch (err) {
    next(err);
  }
}; 



const getUserBookings = async ( req: Request,res: Response,next: NextFunction) => {
  try {
    const result = await bookingService.getUserBookingsFromDB(req.user!.id);

    return res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result
    });

  } catch (err) {
    next(err);
  }
};



const cancelBooking = async ( req: Request<{ id: string }>,res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const result = await bookingService.cancelBookingFromDB(id, req.user!.id );

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result
    });

  } catch (err) {
    next(err);
  }
};


export const bookingController = {
    bookEventTickets,
    getUserBookings,
    cancelBooking
}