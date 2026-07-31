import mongoose, { HydratedDocument, Types } from 'mongoose';
import {
  MongooseModule,
  Prop,
  Schema,
  SchemaFactory,
} from '@nestjs/mongoose';

import {
  IBrand,
  ICategory,
  IProducts,
  IUser,
} from '../common/interfaces';

import { generateSlug } from 'src/common/utils';

import { User } from './user.model';
import { Brand } from './brand.model';
import { Category } from './category.model';

export type HProductsDcument = HydratedDocument<IProducts>;

@Schema({
  timestamps: true,
  toObject: {
    virtuals: true,
  },
  toJSON: {
    virtuals: true,
  },
  strict: true,
  strictQuery: true,
})
export class Products implements IProducts {
  @Prop({
    type: String,
    required: true,
    trim: true,
  })
  name!: string;

  @Prop({
    type: String,
    required: true,
  })
  discription!: string;

  @Prop({
    type: String,
    unique: true,
  })
  slug!: string;

  @Prop({
    type: String,
    required: true,
    unique: true,
  })
  productId!: string;

  @Prop({
    type: [String],
    default: [],
  })
  images!: string[];

  @Prop({
    type: [{ type: Types.ObjectId, ref: User.name }],
    default: [],
  })
  notifyUsers?: Types.ObjectId[] | IUser[];

  @Prop({
    type: Types.ObjectId,
    ref: Brand.name,
    required: true,
  })
  brandId!: Types.ObjectId | IBrand;

  @Prop({
    type: Types.ObjectId,
    ref: Category.name,
    required: true,
  })
  categoryId!: Types.ObjectId | ICategory;

  @Prop({
    type: Number,
    required: true,
    min: 0,
  })
  originalPrice!: number;

  @Prop({
    type: Number,
    required: true,
    min: 0,
  })
  salePrice!: number;

  @Prop({
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  })
  discountPercent!: number;

  @Prop({
    type: Number,
    min: 0,
  })
  finalPrice!: number;

  @Prop({
    type: Number,
    required: true,
    min: 0,
  })
  stock!: number;

  @Prop({
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  })
  rating?: number;

  @Prop({
    type: Date,
  })
  deletedAt?: Date;

  @Prop({
    type: Date,
  })
  restoredAt?: Date;

  @Prop({
    type: Types.ObjectId,
    ref: User.name,
    required: true,
  })
  createdBy!: Types.ObjectId | IUser;

  @Prop({
    type: Types.ObjectId,
    ref: User.name,
  })
  updatedBy?: Types.ObjectId | IUser;
}

export const ProductsSchame = SchemaFactory.createForClass(Products);

export const ProductsDbModel = MongooseModule.forFeatureAsync([
  {
    name: Products.name,
    useFactory: () => {
      ProductsSchame.pre(
        'save',
        async function (
          this: HydratedDocument<IProducts> & { wasNew: boolean },
        ) {
          if (this.isModified('name')) {
            this.slug = generateSlug(this.name);
          }

          this.finalPrice =
            this.salePrice -
            (this.salePrice * this.discountPercent) / 100;
        },
      );

      return ProductsSchame;
    },
  },
]);