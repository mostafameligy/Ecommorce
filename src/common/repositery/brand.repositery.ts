import { InjectModel } from "@nestjs/mongoose";
import { IBrand } from "../interfaces";
import { DbRepositery } from "./DB.repositery";
import { Brand } from "src/model";
import { Model } from "mongoose";
import { Injectable } from "@nestjs/common";

@Injectable()

export class BrandRepository extends DbRepositery<IBrand>{
    constructor(@InjectModel(Brand.name)  model:Model<IBrand>){
        super(model)
    }
}