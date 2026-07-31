import { Types } from 'mongoose';
import { IUser } from './user.interface';

export interface IBrand {
  name: string;
  slug: string;
  image: string;
  deletedAt?: Date;
  restordAt?: Date;
  createdBy: Types.ObjectId | IUser;
  updatedBy?: Types.ObjectId | IUser;
  cratedAt?: Date;
  updatedAt?: Date;
}
