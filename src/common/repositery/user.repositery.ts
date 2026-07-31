import { InjectModel } from "@nestjs/mongoose";
import { IUser } from "../interfaces";
import { DbRepositery } from "./DB.repositery";
import { User } from "src/model";
import { Model } from "mongoose";
import { Injectable } from "@nestjs/common";

@Injectable()

export class UserRepository extends DbRepositery<IUser>{
    constructor(@InjectModel(User.name)  model:Model<IUser>){
        super(model)
    }
}