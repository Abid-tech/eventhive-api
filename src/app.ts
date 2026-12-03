import express, { type Application, type Request, type Response } from "express"
import { authRoute } from "./modules/auth/auth.route"
import { globalError } from "./middleware/error.middleware"
import { eventRoute } from "./modules/event/event.route"


export const app:Application = express()


//built-in middleware
app.use(express.json())




// Route
app.get('/', (req:Request, res:Response) => {
  res.send('Hello World!')
})

app.use('/api/v1/auth',authRoute)
app.use('/api/v1/events',eventRoute)


// Global Error middleware
app.use(globalError)