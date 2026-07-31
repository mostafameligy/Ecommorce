import mongoose, { HydratedDocument, Model } from "mongoose";
import { IFind, IfindOne } from "./repo.interfaces";
import { BadRequestException, Injectable } from "@nestjs/common";


@Injectable()
export class DbRepositery<TRowDocs> {
  constructor(protected readonly model: Model<TRowDocs>) {}

async findAll<T>(
  populate?: string | string[],
  select?: string,
): Promise<T[]> {
  try {
    let result = this.model.find();

    if (select) {
      result = result.select(select);
    }

    if (populate) {
      result = result.populate(populate);
    }

    return await result as T[];
  } catch (error) {
    console.error(error);
    throw error;
  }
}

async updateOne<T>({
  filter,
  data,
}: {
  filter: Partial<TRowDocs> | mongoose.QueryFilter<TRowDocs>;
  data: mongoose.UpdateQuery<TRowDocs> | mongoose.PipelineStage[];
}): Promise<T> {
  try {
    const result = await this.model.findOneAndUpdate(
      filter,
      data,
      {
        new: true,
      },
    );

    return result as T;
  } catch (error) {
    console.error(error);
    throw error;
  }
}


    async create(data: Partial<TRowDocs>, populate?:string|string[]): Promise<HydratedDocument<TRowDocs>> {
      try {
        let reslut = await this.model.create(data);
        return reslut;
      }catch (error) {
    console.error(error);
    throw error;
  }
        }
  findOne({ filter, select }: IfindOne<TRowDocs>) {
    try {
      let reslut = this.model.findOne(filter);
      if (select) {
        reslut = reslut.select(select);
      }
      return reslut;
    }catch (error) {
  console.error(error);
  throw error;
}
  }

async updateById<T>({
  id,
  data,
}: {
  id: string | mongoose.Types.ObjectId;
  data: mongoose.UpdateQuery<TRowDocs> | mongoose.PipelineStage[];
}): Promise<T> {
  try {
    const result = await this.model.findByIdAndUpdate(
      id,
      data,
      {
        new: true,
      },
    );

    return result as T;
  } catch (error) {
    console.error(error);
    throw error;
  }
}
  
  async findById<T>(id:string ,populate?:string|string[]):Promise<T>{
    try {
      let reslut;
      if(populate){
        reslut = await this.model.findById(id).populate(populate);
      }else{
        reslut = await this.model.findById(id);
      }
      return reslut ;
    }catch (error) {
  console.error(error);
  throw error;
}
  }

async find<T>({ filter = {}, select, populate }: IFind<TRowDocs>): Promise<T[]> {
  try {
    let result = this.model.find(filter);

    if (select) {
      result = result.select(select);
    }

    if (populate) {
      result = result.populate(populate);
    }

    return await result as T[];
  } catch (error) {
    console.error(error);
    throw error;
  }
}
  async deleteById(id: string):Promise<boolean>{
    try {
      const reslut = await this.model.findByIdAndDelete(id);
        if(reslut){
          return true;
        }
        return false;
    }catch (error) {
  console.error(error);
  throw error;
}
  }
    async deleteMany(filter:Partial<TRowDocs>|mongoose.QueryFilter<TRowDocs>):Promise<boolean>{
    try {
      const reslut = await this.model.deleteMany(filter);
        if(reslut.deletedCount > 0){
          return true;
        }
        return false;
    }catch (error) {
  console.error(error);
  throw error;
}
  }
  async updateMany(filter:Partial<TRowDocs>|mongoose.QueryFilter<TRowDocs> , updateData:Partial<TRowDocs>|mongoose.QueryFilter<TRowDocs>):Promise<boolean>{
    try {
      const reslut = await this.model.updateMany(filter , updateData);
        if(reslut.matchedCount > 0){
          return true;
        }
        return false;
    }catch (error) {
  console.error(error);
  throw error;
}
  }
}
