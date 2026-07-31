import mongoose, { HydratedDocument, Types } from 'mongoose';
import { GenderEnums, LanguageEnums, ProviderEnums, RoleEnums } from '../common/enum';
import {
  MongooseModule,
  Prop,
  Schema,
  SchemaFactory,
  Virtual,
} from '@nestjs/mongoose';
import { IBrand, ICategory, IUser } from '../common/interfaces';
import { generateSlug } from 'src/common/utils';
import { User } from './user.model';
import { Brand } from './brand.model';

export type HCategoryDcument = HydratedDocument<ICategory>;

@Schema({
  timestamps: true,
  toObject: {
    virtuals: true,
  },
  toJSON: { virtuals: true },
  strict: true,
  strictQuery: true,
})
export class Category implements ICategory {
  
  @Prop({ type: String, required: true , unique:true })
  name!: string;
  
  @Prop({ type: String,})
  slug!: string;
  
  @Prop({ type: String })
  image!: string;

  @Prop({ type: Date })
  deletedAt?: Date;
  
  @Prop({ type: Date })
  restordAt?: Date;

  @Prop({
  type: [{ type: Types.ObjectId, ref: Brand.name }],
  default: [],
  })
  brandIds?: Types.ObjectId[] | IBrand[] | undefined;

  @Prop({ type: Types.ObjectId , ref:User.name , required:true })
  createdBy!:Types.ObjectId | IUser ;
  @Prop({ type: Types.ObjectId , ref:User.name  })
  updatedBy?:Types.ObjectId | IUser ;
}

export const CategorySchame = SchemaFactory.createForClass(Category);
// export const CategoryDbModel = MongooseModule.forFeature([
//   { name: Category.name, schema: CategorySchame },
// ]);
export const CategoryDbModel = MongooseModule.forFeatureAsync([
  {
    name:Category.name,
    useFactory:()=>{

      CategorySchame.pre("save", async function (this: HydratedDocument<ICategory> & { wasNew: boolean }) {
        if (this.isModified("name")) {
            this.slug = generateSlug(this.name)
        }
    })
      return CategorySchame
    },   
  }
])