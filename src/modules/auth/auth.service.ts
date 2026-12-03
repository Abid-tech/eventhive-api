import { pool } from "../../config/db"
import config from "../../config/env"
import { AppError } from "../../utils/AppError"
import type { AuthUser } from "./auth.interface"
import bcrypt from 'bcryptjs'
import jwt from "jsonwebtoken"


const createUserIntoDB = async(payload:AuthUser)=>{

    const {name,email,password,role} = payload

    if (!name || !email || !password) {
         throw new AppError("Name, email and password are required", 400, "VALIDATION_ERROR");
    }

    const hashed_password = await bcrypt.hash(password, 10)

    try{
        const result = await pool.query(
            `
                INSERT INTO users(name,email,password,role)
                VALUES ($1,$2,$3,COALESCE($4,'attendee')) RETURNING *
            
            `, [name,email,hashed_password,role??null]
        ) 

        delete result.rows[0].password
        return result

    }catch(err:any){
        if (err.code === "23505") {
            throw new AppError("Email already registered", 409, "EMAIL_EXISTS");
        }
        throw err;
    }

    
}



const loginIntoDb = async(payload:any)=>{
    const {email,password} = payload

    if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            throw new AppError("Email and password are required", 400, "Validation failure");
        }

    try{
        const user = await pool.query(
        `
        SELECT * FROM users WHERE email = $1
        `,[email.trim()]
    )

        if(user.rowCount===0){
            throw new AppError('invalid email',401)
        }

        const passwordCheck = await bcrypt.compare(password,user.rows[0].password)

        if(!passwordCheck){
            throw new AppError('wrong password',401)
        }

        const userObject = {
            "id": user.rows[0].id,
            "name": user.rows[0].name,
            "email":user.rows[0].email,
            "role": user.rows[0].role
        }
        const user_payload = {
            "id": user.rows[0].id,
            "role": user.rows[0].role
        }

        const access_token = jwt.sign(
            user_payload,
            config.JWT_SECRET,
            {
                expiresIn: config.JWT_EXPIRES_IN!
            }
        )

        return {access_token,userObject}


        
    }
    catch(err:any){
        throw err
    }



}


export const authService = {
    createUserIntoDB,
    loginIntoDb
}