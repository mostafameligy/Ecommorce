import { createParamDecorator , ExecutionContext } from "@nestjs/common";
import { IUser } from "../interfaces";
import type { Request } from "express";

export const User = createParamDecorator(
    (data:unknown , context:ExecutionContext)=>{
        let user!:IUser; 
        switch(context.getType()){
            case "http":
                user = (context.switchToHttp().getRequest() as Request).user;
                break;
            default:
                break
        }
        return user
    }

)