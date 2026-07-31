import mongoose, { HydratedDocument } from 'mongoose';
import {
  GenderEnums,
  LanguageEnums,
  ProviderEnums,
  RoleEnums,
} from '../common/enum';
import {
  MongooseModule,
  Prop,
  Schema,
  SchemaFactory,
  Virtual,
} from '@nestjs/mongoose';
import { IUser } from '../common/interfaces';

export type HUserDcument = HydratedDocument<IUser>;

@Schema({
  timestamps: true,
  toObject: {
    virtuals: true,
  },
  toJSON: { virtuals: true },
  strict: true,
  strictQuery: true,
  collection: 'Social_App_User',
})
export class User implements IUser {
  @Virtual({
    set: function (this: HUserDcument, value: string) {
      const [fristName, ...lastName] = value.trim().split(' ');

      this.fristName = fristName;
      this.lastName = lastName.join(' ');
    },
    get: function (this: HUserDcument) {
      return `${this.fristName} ${this.lastName}`;
    },
  })
  userName: string | undefined;

  @Prop({ type: String, required: true })
  fristName?: string;
  @Prop({ type: String, required: true })
  lastName?: string;

  @Prop({ type: String, required: true, unique: true })
  email!: string;
  @Prop({ type: String })
  phone?: string;

  @Prop({ type: Number, default: GenderEnums.Male })
  gender?: number;

  @Prop({ type: String, enum: LanguageEnums, default: LanguageEnums.EN })
  lang?: LanguageEnums;

  @Prop({ type: String, required: true })
  password!: string;

  @Prop({ type: Boolean, required: false })
  confrimEmail?: boolean;

  @Prop({ type: String, default: RoleEnums.User })
  role?: RoleEnums;

  @Prop({ type: Number, default: ProviderEnums.System })
  provider?: ProviderEnums;

  @Prop({ type: String, required: false })
  profileImage?: string;

  @Prop({ type: Boolean, required: false, default: false })
  isDeleted?: boolean;
}

export const userSchame = SchemaFactory.createForClass(User);
// export const UserDbModel = MongooseModule.forFeature([
//   { name: User.name, schema: userSchame },
// ]);
export const UserDbModel = MongooseModule.forFeatureAsync([
  {
    name: User.name,
    useFactory: () => {
      userSchame.pre('save', () => {
        console.log('hello from pre save');
      });
      return userSchame;
    },
  },
]);
