import { GenderEnums, LanguageEnums, ProviderEnums, RoleEnums } from "../enum";

export interface IUser {
    userName:string|undefined;
    fristName?:string;
    lastName?:string;
    email:string;
    phone?:string;
    confrimEmail?:boolean;
    password:string;
    gender?:GenderEnums;
    role?:RoleEnums;
    provider?:ProviderEnums;
    createdAt?:Date;
    updatedAt?:Date;
    profileImage?:string|undefined
    lang?:LanguageEnums;
    isDeleted?:Boolean
}