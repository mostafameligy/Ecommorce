import { Types } from 'mongoose';
import { IUser } from './user.interface';
import { IBrand } from './brand.interface';

export interface ICategory {
  name: string;
  slug: string;
  image: string;
  deletedAt?: Date;
  restordAt?: Date;
  createdBy: Types.ObjectId | IUser;
  updatedBy?: Types.ObjectId | IUser;
  brandIds?: Types.ObjectId[] | IBrand[];
  cratedAt?: Date;
  updatedAt?: Date;
}
