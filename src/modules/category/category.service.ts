import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto, UpdateCategoryParamsDto } from './dto/update-category.dto';
import { BrandRepository, CategoryRepository, UserRepository } from 'src/common/repositery';
import type{ HCategoryDcument, HUserDcument } from 'src/model';
import type{ ICategory, IFile, IUser } from 'src/common/interfaces';
import { createFilePath } from 'src/common/service';
import { generateSlug } from 'src/common/utils';
import mongoose from 'mongoose';
import { string } from 'zod';

@Injectable()
export class CategoryService {
  constructor(
        private readonly categoryRepositary:CategoryRepository,
            private readonly brandRepositary:BrandRepository,
            private readonly userRepositary:UserRepository
  ){

  }

    async create({name , brandIds = []}: CreateCategoryDto , user:HUserDcument , file:IFile):Promise<ICategory> {

      brandIds = brandIds.map((ele)=>{
        return new mongoose.Types.ObjectId(ele)
      })
      const checkDuplicted = await this.categoryRepositary.findOne({filter:{name }})
      if(checkDuplicted){
        throw new ConflictException("Category already exist")
      }

      if(brandIds.length != (await this.brandRepositary.find({filter:{_id:{$in :brandIds}}})).length){
        throw new NotFoundException("Missing some or all of mentioned brands")
      }


      const filePath = createFilePath(file.finalPath! , file.filename);
      const Category = await this.categoryRepositary.create({
        name , 
        image:filePath,
        brandIds,
        createdBy:user._id
      })
      if(!Category){
        throw new BadRequestException("error in create Category");
      }
  
      return Category.toJSON();
    }
    
    async update({categoryId }: UpdateCategoryParamsDto, {name , brandIds=[] , removeBrandIds=[]}: UpdateCategoryDto , user:HUserDcument , file?:IFile):Promise<ICategory> {
     if(!name){
       throw new BadRequestException("name is requried")
     }
      brandIds = brandIds.map((ele)=>{
        return new mongoose.Types.ObjectId(ele)
      })
      const checkDuplicted = await this.categoryRepositary.findOne({filter:{name , _id:{$ne:categoryId} }})
      if(checkDuplicted){
        throw new ConflictException("Category already exist")
      }
      
      if(brandIds.length != (await this.brandRepositary.find({filter:{_id:{$in :brandIds}}})).length){
        throw new NotFoundException("Missing some or all of mentioned brands")
      }
      let newImagePath:string|undefined ;
      if(file){
        newImagePath = createFilePath(file.finalPath! , file.filename);
      }

      console.log("categoryId", categoryId);

        const category = await this.categoryRepositary.findById(categoryId as string);

        console.log("category", category);

      const updatedCategory = await this.categoryRepositary.updateById<ICategory>({
        id: categoryId as string,
        data: [
          {
            $set: {
              updatedBy: user._id,

              ...(name
                ? {
                    name,
                    slug: generateSlug(name),
                  }
                : {}),

              ...(file
                ? {
                    image: newImagePath,
                  }
                : {}),

              brandIds: {
                $setUnion: [
                  {
                    $setDifference: [
                      "$brandIds",
                      removeBrandIds.map(
                        (ele) => new mongoose.Types.ObjectId(ele),
                      ),
                    ],
                  },
                  brandIds.map(
                    (ele) => new mongoose.Types.ObjectId(ele),
                  ),
                ],
              },
            },
          },
        ],
      });

      if(!updatedCategory){
        throw new BadRequestException("error in update")
      }

       return  updatedCategory;
     }

 async getAllCategorys(user:HUserDcument):Promise<ICategory[]>{
    const checkUser = await this.userRepositary.findById<IUser>(user._id.toString());
    if(!checkUser){
      throw new BadRequestException("user not exist")
    }
    const reslut = await this.categoryRepositary.findAll<ICategory>()
    if(reslut.length == 0){
      throw new ConflictException("categorys are empty")
    }
    return reslut
  }

  async getCategoryById(id: string):Promise<ICategory> {
    const category = await this.categoryRepositary.findById<ICategory>(id);
    if(!category){
      throw new BadRequestException("category not exist")
    }
    return category;
  }


 async hardDeleteCategory(categoryId:string , user:HUserDcument):Promise<{message:string}> {
   const checkUser = await this.userRepositary.findById<IUser>(user._id.toString());
    if(!checkUser){
      throw new BadRequestException("user not exist")
    }
    const category = await this.categoryRepositary.findById<HCategoryDcument>(categoryId);
    const compareCategoryId = user._id.toString() == (category?.createdBy?.toString() ?? " ")
    if(!category || !compareCategoryId){
      throw new BadRequestException("category not exist")
    }
    const reslut = await this.categoryRepositary.deleteById(category._id.toString());
    if(!reslut){
      throw new ConflictException("error in BD(delete category)")
    }
    return{
      message :"category deleted sucessfully"
    }
  }
}
