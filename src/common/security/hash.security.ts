import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import bcrypt from "bcrypt"
import { envService } from "src/configs";



@Injectable()
export class Hash {
    private salt:string
    constructor(private configService: ConfigService){
        this.salt = this.configService.get<string>("SALT") as string;
    }
    async generateHash({text }:{text:string }):Promise<string>{

       return await bcrypt.hash(text ,+this.salt);
    }
    async compareHash(text:string , hashedText:string):Promise<boolean>{
        return await bcrypt.compare(text , hashedText);
    }
}