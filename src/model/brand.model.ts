import mongoose, { HydratedDocument, Types } from 'mongoose';
import { GenderEnums, LanguageEnums, ProviderEnums, RoleEnums } from '../common/enum';
import {
  MongooseModule,
  Prop,
  Schema,
  SchemaFactory,
  Virtual,
} from '@nestjs/mongoose';
import { IBrand, IUser } from '../common/interfaces';
import { generateSlug } from 'src/common/utils';
import { User } from './user.model';

export type HBrandDcument = HydratedDocument<IBrand>;

@Schema({
  timestamps: true,
  toObject: {
    virtuals: true,
  },
  toJSON: { virtuals: true },
  strict: true,
  strictQuery: true,
})
export class Brand implements IBrand {
  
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

  @Prop({ type: Types.ObjectId , ref:User.name , required:true })
  createdBy!:Types.ObjectId | IUser ;
  @Prop({ type: Types.ObjectId , ref:User.name  })
  updatedBy?:Types.ObjectId | IUser ;
}

export const BrandSchame = SchemaFactory.createForClass(Brand);
// export const BrandDbModel = MongooseModule.forFeature([
//   { name: Brand.name, schema: BrandSchame },
// ]);
export const BrandDbModel = MongooseModule.forFeatureAsync([
  {
    name:Brand.name,
    useFactory:()=>{

      BrandSchame.pre("save", async function (this: HydratedDocument<IBrand> & { wasNew: boolean }) {
        if (this.isModified("name")) {
            this.slug = generateSlug(this.name)
        }
    })
      return BrandSchame
    },   
  }
])