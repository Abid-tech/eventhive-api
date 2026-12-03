import type { NextFunction, Request, Response } from "express"
import { AppError } from "../utils/AppError"
import jwt, { type JwtPayload } from 'jsonwebtoken';
import config from "../config/env";
import { pool } from "../config/db";


export const auth = (role:string[]|number)=>{


    return async(req:Request, res:Response, next: NextFunction)=>{
        try{

            const authheader = req.headers.authorization

            if(!authheader){
                throw new AppError('Missing, malformed, expired or invalid token',401)
            }
            
            const token = authheader.startsWith("Bearer ") ? authheader.split(' ')[1] : authheader

            const decode = jwt.verify(token!,config.JWT_SECRET) as JwtPayload

            
            if(typeof role=== "object"){
                
                const user = await pool.query(
                    `
                    SELECT * FROM users 
                    WHERE id=$1
                    `,[decode.id]
                )
                

                if(user.rowCount===0){
                    throw new AppError("Missing, expired, or invalid JWT token",401)
                }

                if(role.length && !role.includes(decode.role)){
                    throw new AppError("caller is not an organizer!!",403)
                }

               
                req.user = decode

                next()

            }

            else{
                console.log("This is number part. We will handle later")
            }

            

        }catch(err:any){
            if (err instanceof jwt.JsonWebTokenError) {
                return next(new AppError('Expired or invalid token', 401))
            }
            throw err
        }
    }
}