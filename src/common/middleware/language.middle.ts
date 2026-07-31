import { NestMiddleware } from "@nestjs/common";
import type { NextFunction, Request, Response } from "express";




export class LoggerMiddleware implements NestMiddleware {
 use(req: any, res: any, next: NextFunction) {
    console.log("class middleware ");
    
    next()
 }
}
export const defaultLanguage = (req:Request , res:Response , next:NextFunction)=>{

// console.log("middleware sucess");
    req.headers["accept-language"]??= "en"

    next()
}