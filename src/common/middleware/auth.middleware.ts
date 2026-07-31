import { Injectable, NestMiddleware } from "@nestjs/common";
import type { NextFunction, Request, Response } from "express";
import { TokenService } from "../service";
import { TokenTypeEnums } from "../enum";


export const preAuthMiddleware =  (req:Request , res:Response , next:NextFunction)=>{
        console.log("middleware sucess");

            next()
        }

@Injectable()
export class AuthMiddleware implements NestMiddleware {


    constructor(private  tokenService :TokenService){}
    async use(req: Request, res: Response, next: NextFunction) {
    
    const [token] = req.headers["authorization"]?.split(" ") as string []

    const decodedtoken = await this.tokenService.decodeToken(token);
    console.log(decodedtoken);
    
    next()
 }
}
