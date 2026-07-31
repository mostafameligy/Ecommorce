import { Request } from "express";
import {JwtPayload} from "jsonwebtoken"
import { IUser } from "./user.interface";


export interface IAuthReq extends Request{
    credentials:{user:IUser , decoded :JwtPayload}
} 