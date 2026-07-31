import { InjectModel } from "@nestjs/mongoose";
import { IProducts } from "../interfaces";
import { DbRepositery } from "./DB.repositery";
import { Products } from "src/model";
import { Model } from "mongoose";
import { Injectable } from "@nestjs/common";

@Injectable()

export class ProductsRepository extends DbRepositery<IProducts>{
    constructor(@InjectModel(Products.name)  model:Model<IProducts>){
        super(model)
    }
}