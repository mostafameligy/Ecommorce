import { InjectModel } from "@nestjs/mongoose";
import { ICategory } from "../interfaces";
import { DbRepositery } from "./DB.repositery";
import {  Category } from "src/model";
import { Model } from "mongoose";
import { Injectable } from "@nestjs/common";

@Injectable()

export class CategoryRepository extends DbRepositery<ICategory>{
    constructor(@InjectModel(Category.name)  model:Model<ICategory>){
        super(model)
    }
}