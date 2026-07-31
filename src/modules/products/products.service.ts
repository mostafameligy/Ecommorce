import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import {
  UpdateProductDto,
  UpdateProductParamsDto,
} from './dto/update-product.dto';
import {
  BrandRepository,
  CategoryRepository,
  ProductsRepository,
  UserRepository,
} from 'src/common/repositery';
import { Brand, Category, HProductsDcument, User, type HUserDcument } from 'src/model';
import { IFile, IProducts } from 'src/common/interfaces';
import mongoose from 'mongoose';
import { createFilePath } from 'src/common/service';
import { randomUUID } from 'crypto';
import { generateSlug } from 'src/common/utils';

@Injectable()
export class ProductsService {
  constructor(
    private readonly categoryRepositary: CategoryRepository,
    private readonly brandRepositary: BrandRepository,
    private readonly productsRepositary: ProductsRepository,
    private readonly userRepository: UserRepository,
  ) {}

  async create(
    {
      brandId,
      categoryId,
      discription,
      name,
      originalPrice,
      salePrice,
      stock,
      discountPercent = 0,
    }: CreateProductDto,
    user: HUserDcument,
    files: IFile[],
  ): Promise<IProducts> {
    brandId = new mongoose.Types.ObjectId(brandId as unknown as string);
    categoryId = new mongoose.Types.ObjectId(categoryId as unknown as string);

    const category = await this.categoryRepositary.findById(
      categoryId.toString(),
    );

    if (!category) {
      throw new ConflictException('Category not exist');
    }

    const brand = await this.brandRepositary.findById(brandId.toString());
    if (!brand) {
      throw new ConflictException('Brand not exist');
    }

    const productId: string = randomUUID().slice(0, 6);
    const finalPrice: number = Number(
      (salePrice - salePrice * (discountPercent / 100)).toFixed(2),
    );

    const imagesLinkes: string[] = files.map((file) => {
      return createFilePath(file.finalPath!, file.filename);
    });

    const product = await this.productsRepositary.create({
      brandId,
      categoryId,
      discription,
      name,
      originalPrice,
      salePrice,
      stock,
      discountPercent,
      images: imagesLinkes,
      productId,
      createdBy: user._id,
    });

    if (!product) {
      throw new BadRequestException('error in create product');
    }
    return product.toJSON();
  }

  async update(
    { productId }: UpdateProductParamsDto,
    {
      brandId,
      categoryId,
      discription,
      name,
      originalPrice,
      salePrice,
      stock,
      discountPercent = 0,
    }: UpdateProductDto,
    user: HUserDcument,
    files?: IFile[],
  ): Promise<IProducts> {
    console.log(user);
    
    brandId = new mongoose.Types.ObjectId(brandId as unknown as string);
    categoryId = new mongoose.Types.ObjectId(categoryId as unknown as string);

    const product = await this.productsRepositary.findById<IProducts>(productId.toString());
    if (!product) {
      throw new BadRequestException('product not found');
    }
    let category
    if (categoryId) {
      category = await this.categoryRepositary.findById(
        categoryId.toString(),
      );

      if (!category) {
        throw new ConflictException('Category not exist');
      }
    }
    let finalPrice: number = product.finalPrice;
    let brand;
    if (brandId) {
      brand = await this.brandRepositary.findById(brandId.toString());
      if (!brand) {
        throw new ConflictException('Brand not exist');
      }
    }
    if (originalPrice || discountPercent || salePrice) {
      originalPrice ??= product.originalPrice;
      discountPercent ??= product.discountPercent;
      salePrice ??= product.salePrice;
      if (salePrice < originalPrice) {
        throw new BadRequestException(
          'sale price cannot be lower than original price',
        );
      }
      finalPrice = Number(
        (salePrice - salePrice * (discountPercent / 100)).toFixed(2),
      );
    }
    let imagesLinkes: string[] = [];
    if (files) {
      if (files.length > 0) {
        imagesLinkes = files.map((file) => {
          return createFilePath(file.finalPath!, file.filename);
        });
      }
    }

const uProduct = await this.productsRepositary.updateById<IProducts>({
  id: productId,
  data: {
    $set: {
      ...(name ? { name, slug: generateSlug(name) } : {}),
      ...(discription ? { discription } : {}),
      ...(brandId ? { brandId } : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(stock ? { stock } : {}),

      ...(originalPrice !== undefined ? { originalPrice } : {}),
      ...(discountPercent !== undefined ? { discountPercent } : {}),
      ...(salePrice !== undefined ? { salePrice } : {}),
      ...(finalPrice !== undefined ? { finalPrice } : {}),
      ...(imagesLinkes.length ? { images: imagesLinkes } : {}),

      updatedBy: user._id,
    },
  },
});
    if (!uProduct) {
      throw new BadRequestException('error in create product');
    }
    return uProduct;
  }

  async getAllProducts(user:HUserDcument):Promise<IProducts[]> {

    const checkUser = await this.userRepository.findById<HUserDcument>(user._id.toString());
    if(!checkUser){
      throw new BadRequestException("user not exist");
    }
    
    const products = await this.productsRepositary.findAll<IProducts>([ "brandId","categoryId","createdBy","updatedBy","notifyUsers"]);
    if(products.length == 0 ){
      throw new ConflictException("categorys are empty")
    }
    return products
  
  }

  async findOneById(productId: string , user:HUserDcument):Promise<IProducts> {
    const checkUser = await this.userRepository.findById<HUserDcument>(user._id.toString());
    if(!checkUser){
      throw new BadRequestException("user not exist");
    }
    const product = await this.productsRepositary.findById<IProducts>(productId , [ "brandId","categoryId","createdBy","updatedBy","notifyUsers"]);
    if(!product){
      throw new BadRequestException("product not exist");
    }
    return product
  }

  async HardDeleteProduct(productId: string , user:HUserDcument):Promise<{message:string}> {
    console.log(user);
    
    const checkUser = await this.userRepository.findById<HUserDcument>(user._id.toString());
    if(!checkUser){
      throw new BadRequestException("user not exist");
    }

    const product = await this.productsRepositary.findById<HProductsDcument>(productId);
    const compareProductId = (product.createdBy.toString() ?? " ") == checkUser._id.toString();
    if(!product || !compareProductId){
      throw new BadRequestException("product not exist")
    }
    const deleteReslut = await this.productsRepositary.deleteById(productId)
    if(!deleteReslut){
      throw new ConflictException("error in delete product")
    }
    return {
      message :"produce deleted sucessfully"
    }

  }
}
