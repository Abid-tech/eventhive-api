import express, { type Application, type Request, type Response } from "express"
import cors from "cors"
import { authRoute } from "./modules/auth/auth.route"
import { globalError } from "./middleware/error.middleware"
import { eventRoute } from "./modules/event/event.route"
import { bookingRoute } from "./modules/booking/booking.route"


const app:Application = express()


//built-in middleware
app.use(express.json())
app.use(cors())





// Route



app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Event Management API is running",
  });
});

app.use('/api/v1/auth',authRoute)
app.use('/api/v1/events',eventRoute)
app.use('/api/v1/bookings', bookingRoute)


// Global Error middleware
app.use(globalError)


export default app