import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";


const createEventToDb = async(payload:any , OrganizerId:number)=>{
    const {title,description,category,date,location,total_seats,price} = payload

    if (!title || !description || !category || !date || !location || !total_seats || price < 0 || !OrganizerId) {
        throw new AppError("Required fields are missing", 400, "VALIDATION_ERROR");
    }
    try{

       
        const result = await pool.query(
            `
                INSERT INTO events(title,description,category,date,location,total_seats,available_seats,price,organizer_id)
                VALUES ($1,$2,$3,$4,$5,$6,$6,$7,$8) RETURNING *
            
            `, [title,description,category,date,location,total_seats,price,OrganizerId]
        ) 

        return result
        
              
    }catch(err){
         throw err;
    }
}


const getEventFromDb = async(search?:string)=>{
    try{
        const result = await pool.query(
            `
            SELECT * FROM events
            WHERE
                $1:: text IS NULL
                OR title ILIKE $1
                OR description ILIKE $1
            ORDER BY created_at DESC

            `, [search ? `%${search}%` : null ]
        )
        return result.rows
    }catch(err){
        throw err
    }
}


const getEventByIdFromDb = async(id:string)=>{
    const eventId = Number(id)
    if (!Number.isInteger(eventId) || eventId <= 0) {
        throw new AppError("Invalid event ID", 400);
    }

    try{
        const result = await pool.query(
            `
            SELECT 
                events.*,
                users.id AS organizer_id,
                users.name AS organizer_name,
                users.email AS organizer_email 
            FROM events
            JOIN users
            ON events.organizer_id = users.id

            WHERE events.id = $1
            `,
            [eventId]
        );

        if (result.rows.length === 0) {
            throw new AppError("Event not found", 404);
        }

        const event = result.rows[0];


        const formattedEvent = {
            id: event.id,
            title: event.title,
            description: event.description,
            category: event.category,
            date: event.date,
            location: event.location,
            total_seats: event.total_seats,
            available_seats: event.available_seats,
            price: event.price,
            organizer_id: event.organizer_id,

            organizer: {
                id: event.organizer_id,
                name: event.organizer_name,
                email: event.organizer_email
            },

            created_at: event.created_at,
            updated_at: event.updated_at
        };

        return formattedEvent
        
    }catch(err){
        throw err
    }

   

}



export const eventService = {
    createEventToDb,
    getEventFromDb,
    getEventByIdFromDb
}