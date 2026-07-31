import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto, UpdateBrandParamsDto } from './dto/update-brand.dto';
import { BrandRepository, UserRepository } from 'src/common/repositery';
import { HUserDcument } from 'src/model';
import { IBrand, IFile, IUser } from 'src/common/interfaces';
import { createFilePath } from 'src/common/service';
import mongoose from 'mongoose';
import { generateSlug } from 'src/common/utils';


@Injectable()
export class BrandService {

  constructor(
    private readonly brandRepositary:BrandRepository,
    private readonly userRepo:UserRepository
  ){

  }

  async create({name}: CreateBrandDto , user:HUserDcument , file:IFile):Promise<IBrand> {
    const checkDuplicted = await this.brandRepositary.findOne({filter:{name }})
    if(checkDuplicted){
      throw new ConflictException("brand already exist")
    }
    const filePath = createFilePath(file.finalPath! , file.filename);
    const brand = await this.brandRepositary.create({
      name , 
      image:filePath,
      createdBy:user._id
    })
    if(!brand){
      throw new BadRequestException("error in create brand");
    }

    return brand.toJSON();
  }
  
  async update({brandId}: UpdateBrandParamsDto, {name}: UpdateBrandDto , user:HUserDcument , file?:IFile):Promise<IBrand> {
   if(!name){
     throw new BadRequestException("name is requried")
   }
   let filePath;
     const brand = await this.brandRepositary.findById<IBrand>(brandId as string) 
     if(!brand){
       throw new NotFoundException("not found matching brand");
     }    
     let newBrand = brand;
     const checkBrandNameIsFound = await this.brandRepositary.findOne({filter:{name}});
     if(checkBrandNameIsFound) {
       throw new BadRequestException("name is already exist choose another one");
     }else{
       newBrand.name = name;
       newBrand.slug =  generateSlug(brand.name);
     }
     if(file){
       filePath = createFilePath(file.finalPath! , file.filename)
       newBrand.image = filePath
     }
     newBrand.updatedBy = user._id
    const reslut =  await this.brandRepositary.updateById<IBrand>({
       id:brandId as string,
       data:newBrand
     })
     return reslut;
   }
  async getAllbrands(user :HUserDcument):Promise<IBrand[]> {
    const checkUser = await this.userRepo.findById<IUser>(user._id.toString());
    
    if(!checkUser){
      throw new BadRequestException("user not exist");
    }
    const brands = await this.brandRepositary.findAll<IBrand>();
    
    if(brands.length == 0){
      throw new ConflictException("brands are empty")
    }
    return brands
  }
  
     async hardDeleteBrand(brandId: string , user:HUserDcument):Promise<{message:string}> {
      const checkUser = await this.userRepo.findById<HUserDcument>(user._id.toString());
      if(!checkUser){
        throw new BadRequestException("user not exist");
      }
      const brand = await this.brandRepositary.findById<IBrand>(brandId)
      const comparebrandId =  (brand?.createdBy?.toString() ?? "  ") == checkUser._id.toString();
      
      if(!brand || !comparebrandId){
        throw new BadRequestException("brand not exist");
      }
      const deleteRedlut = await this.brandRepositary.deleteById(brandId)
      if(!deleteRedlut){
        throw new ConflictException("error in delete brand");
      }
      return {
        message:"brand deleted sucessfully"
      }
    }

  async getBrandById(id:string):Promise<IBrand> {
    const brand = await this.brandRepositary.findById<IBrand>(id);
    if(!brand){
        throw new BadRequestException("brand not exist");
    }
    return brand
  }

}
