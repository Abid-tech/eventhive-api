import type { NextFunction, Request, Response } from "express";
import { eventService } from "./event.service";


const createEvent = async(req:Request,res:Response,next:NextFunction)=>{
    try{

        const result = await eventService.createEventToDb(req.body, req.user!.id)

        res.status(201).json({
            "success": true,
            "message": "Event created successfully",
            "data": result.rows[0]
        })


    }catch(err){
        next(err)
    }
}



const getEvent = async(req:Request,res:Response,next:NextFunction)=>{
    try{
        const search = req.query.search as string | undefined

        const result = await eventService.getEventFromDb(search)

        return res.status(200).json({
            success: true,
            message: "Events retrieved successfully",
            data: result
        });


    }catch(err){
        next(err)
    }
}

const getEventById = async(req:Request<{id:string}>,res:Response,next:NextFunction)=>{
    try{
        const {id} = req.params

        const result = await eventService.getEventByIdFromDb(id)

        return res.status(200).json({
            success: true,
            message: "Events retrieved successfully",
            data: result
        });


    }catch(err){
        next(err)
    }
}


const updateEvent = async(req:Request<{ id: string }>, res:Response , next: NextFunction) =>{
    try {

        const { id } = req.params;

        const result = await eventService.updateEventToDB(id,req.body,req.user!.id);

        return res.status(200).json({
            success: true,
            message: "Event updated successfully",
            data: result
        });

    } catch (err) {
        next(err);
    }
}


const deleteEvent = async (
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    await eventService.deleteEventFromDB(id, req.user!.id);

    return res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null
    });

  } catch (err) {
    next(err);
  }
};


export const eventController = {
    createEvent,
    getEvent,
    getEventById,
    updateEvent,
    deleteEvent
}