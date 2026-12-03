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





const updateEventToDB = async (id: string,payload: any, organizerId: number) => {

    const client = await pool.connect();

    try {


        const eventId = Number(id);

        if (!Number.isInteger(eventId) || eventId <= 0) {
            throw new AppError("Invalid event ID", 400);
        }

        await client.query("BEGIN");

        const eventResult = await client.query(
            `
            SELECT id, organizer_id
            FROM events
            WHERE id = $1
            FOR UPDATE
            `,
            [eventId]
        );

        if (eventResult.rowCount === 0) {
            throw new AppError("Event not found", 404);
        }


        if (eventResult.rows[0].organizer_id !== organizerId) {
            throw new AppError("You are not authorized to update this event",403);
        }


        if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
            throw new AppError("Invalid request body", 400);
        }

        const allowedFields = ["title", "description","category","date", "location", "total_seats","price"];

        const providedFields = Object.keys(payload);


        if (providedFields.length === 0) {
            throw new AppError("At least one field is required",400);
        }

  
        const invalidFields = providedFields.filter(
            field => !allowedFields.includes(field)
        );

        if (invalidFields.length > 0) {
            throw new AppError( "Invalid update fields", 400);
        }



        const stringFields = [
            "title",
            "description",
            "category",
            "location"
        ];

        for (const field of stringFields) {
            if (field in payload) {
                if (
                    typeof payload[field] !== "string" ||
                    !payload[field].trim()
                ) {
                    throw new AppError( `Invalid ${field}`,400);
                }
            }
        }

        if ("date" in payload) {
            if (typeof payload.date !== "string" ||!payload.date.trim() || Number.isNaN(Date.parse(payload.date))) {
                throw new AppError("Invalid event date", 400);
            }
        }

        if ("total_seats" in payload) {
            if (
                typeof payload.total_seats !== "number" ||
                !Number.isInteger(payload.total_seats) ||
                payload.total_seats <= 0
            ) {
                throw new AppError("Total seats must be a positive integer",400);
            }
        }

        if ("price" in payload) {
            if (
                typeof payload.price !== "number" ||
                !Number.isFinite(payload.price) ||
                payload.price < 0
            ) {
                throw new AppError( "Price must be a non-negative number",400);
            }
        }



        const values: unknown[] = [eventId];

        const setClauses: string[] = [];

        for (const field of providedFields) {

            if (field === "total_seats") {
                continue;
            }

            values.push(
                field === "title" ||
                field === "description" ||
                field === "category" ||
                field === "location"
                    ? payload[field].trim()
                    : payload[field]
            );

            setClauses.push(
                `${field} = $${values.length}`
            );
        }

   
        if ("total_seats" in payload) {


            const soldResult = await client.query(
                `
                SELECT COALESCE(SUM(tickets_booked), 0) AS sold
                FROM bookings
                WHERE event_id = $1
                AND status = 'confirmed'
                `,
                [eventId]
            );

            const sold = Number(soldResult.rows[0].sold);

            const newTotalSeats = payload.total_seats;

            const newAvailableSeats = newTotalSeats - sold;


            if (newAvailableSeats < 0) {
                throw new AppError("Total seats cannot be less than tickets already sold", 400);
            }

            values.push(newTotalSeats);

            setClauses.push(
                `total_seats = $${values.length}`
            );

            values.push(newAvailableSeats);

            setClauses.push(
                `available_seats = $${values.length}`
            );
        }


        setClauses.push("updated_at = NOW()");


        const updateResult = await client.query(
            `
            UPDATE events
            SET ${setClauses.join(", ")}
            WHERE id = $1
            RETURNING *
            `,
            values
        );

        await client.query("COMMIT");

        return updateResult.rows[0];

    } catch (err) {

        await client.query("ROLLBACK");

        throw err;

    } finally {

        client.release();

    }
};


const deleteEventFromDB = async (id: string, organizerId: number) => {
    const client = await pool.connect();

    try {
        const eventId = Number(id);


        if (!Number.isInteger(eventId) || eventId <= 0) {
            throw new AppError("Invalid event ID", 400);
        }

        await client.query("BEGIN");

        const eventResult = await client.query(
        `
        SELECT id, organizer_id
        FROM events
        WHERE id = $1
        FOR UPDATE
        `,
        [eventId]
        );

        if (eventResult.rowCount === 0) {
        throw new AppError("Event not found", 404);
        }

        if (Number(eventResult.rows[0].organizer_id) !== organizerId) {
        throw new AppError(
            "You are not authorized to delete this event",
            403
        );
        }

        const bookingResult = await client.query(
        `
        SELECT id
        FROM bookings
        WHERE event_id = $1 AND status = 'confirmed'
        LIMIT 1
        `,
        [eventId]
        );

        if (bookingResult.rowCount! > 0) {
        throw new AppError(
            "Cannot delete an event that has confirmed bookings",
            400
        );
        }

    
        await client.query(
        `
        DELETE FROM events
        WHERE id = $1
        `,
        [eventId]
        );

        await client.query("COMMIT");

        return null;

    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
};



export const eventService = {
    createEventToDb,
    getEventFromDb,
    getEventByIdFromDb,
    updateEventToDB,
    deleteEventFromDB
}