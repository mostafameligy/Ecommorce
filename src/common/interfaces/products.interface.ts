import { Types } from 'mongoose';
import { IUser } from './user.interface';
import { IBrand } from './brand.interface';
import { ICategory } from './category.interface';
export interface IProducts {
  name: string;
  discription: string;
  slug: string;
  images: string[];
  productId: string;
  // gallery?: string[];
  createdBy: Types.ObjectId | IUser;
  stock: number;
  rating?: number;

  originalPrice: number;
  salePrice: number;
  discountPercent: number;
  finalPrice: number;

  deletedAt?: Date;
  restordAt?: Date;

  brandId?: Types.ObjectId | IBrand;
  categoryId?: Types.ObjectId | ICategory;

  notifyUsers?: Types.ObjectId[] | IUser[];

  updatedBy?: Types.ObjectId | IUser;
  createdAt?: Date;
  updatedAt?: Date;
}