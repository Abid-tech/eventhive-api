import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";


export const globalError = (err:any, req:Request, res:Response, next:NextFunction) => {
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            "success": false,
            "message": err.message,
            "errors": err.code,
        });
    }
    
    console.error(err.stack); 
    
    return res.status(err.status||500).json({
        success: false,
        message: err.message || "Internal Server Error",
    });
};