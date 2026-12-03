import type { NextFunction, Request, Response } from "express";
import { authService } from "./auth.service";


const createUser = async(req:Request, res:Response , next: NextFunction)=>{

    try{
        const result = await authService.createUserIntoDB(req.body)

        res.status(201).json({
            "success": true,
            "message": "User registered successfully",
            "data": result.rows[0]
        })

    }catch(err:any){

        next(err)
        

    }


}

const loginUser = async(req:Request, res: Response, next:NextFunction)=>{
    try{
        const {access_token , userObject} = await authService.loginIntoDb(req.body)

        return res.status(200).json({
            "success":true,
            "message": "Login successful",
            "data": {"token": access_token, "user": userObject}
        })

    }catch(err){
        next(err)
    }
}


export const authController = {
    createUser,
    loginUser
}