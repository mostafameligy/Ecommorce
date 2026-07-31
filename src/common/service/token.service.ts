import jwt, { JwtPayload } from "jsonwebtoken"
import { ConfigService } from "@nestjs/config";
import { RoleEnums, TokenAudince } from "../enum";
import { BadRequestException, Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { CacheService } from "./cache.service";
import { UserRepository } from "../repositery/user.repositery";
import { IUser } from "../interfaces";
import { HydratedDocument } from "mongoose";

export type HUserDcument = HydratedDocument<IUser>;


@Injectable()
export class TokenService{
    constructor(
        private readonly configService:ConfigService ,
        private readonly  jwtService:JwtService,
        private readonly redisService:CacheService,
        private readonly userRepo:UserRepository
    ){}

    async createToken(user:HUserDcument):Promise<{token:string , refreshToken:string}>{

        let audience :string|undefined = undefined;
        let signture  :string|undefined  = undefined;
        let refreshSignture  :string|undefined  = undefined;

        switch(user.role){
            case "User":
                audience = TokenAudince.user;
                signture = this.configService.get<string>("USER_SIGNETURE") as string
                refreshSignture = this.configService.get<string>("USER_REFRESH_SIGNETURE") as string
                
                break;
            default:
                audience = TokenAudince.admin;
                signture = this.configService.get<string>("ADMIN_SIGNETURE") as string;
                refreshSignture =this.configService.get<string>("ADMIN_REFRESH_SIGNETURE") as string;

        }
        const token:string =  await this.jwtService.signAsync({id:user._id} , {audience , expiresIn : "1h" , secret:signture} );
        const refreshToken:string = await this.jwtService.signAsync({id:user._id}  , {audience , expiresIn:"1y", secret:refreshSignture});
        return {token , refreshToken}
    }

    async decodeToken(token:string):Promise<JwtPayload|string>{
        const decodedtoken = jwt.decode(token) as JwtPayload;
        
        if(!decodedtoken){
            throw new BadRequestException("invalid token ")
        }
        let signture:string|undefined = undefined;
        switch(decodedtoken.aud){
            case "User":
                signture = this.configService.get<string>("USER_SIGNETURE") as string
                break;
            default:
                signture = this.configService.get<string>("ADMIN_SIGNETURE") as string;
                break;
        }
        if(signture){
            const verifyedToken = this.jwtService.verifyAsync(token , {secret:signture});
            return verifyedToken;
        }
        
          throw new BadRequestException("invalid signture key ")


        
    }

    async decodeRefreshToken(token:string):Promise<JwtPayload|string>{
        const decodedtoken = jwt.decode(token) as JwtPayload;
        if(!decodedtoken){
            throw new BadRequestException("invalid token")
        }
        let signture:string|undefined = undefined;
        switch(decodedtoken.aud){
            case "User":
                signture = this.configService.get<string>("USER_REFRESH_SIGNETURE") as string
                break;
            case "Admin":
                signture = this.configService.get<string>("ADMIN_REFRESH_SIGNETURE") as string;
                break;
        }
        if(signture){
            const verifyedToken = this.jwtService.verifyAsync(token , {secret:signture});
            return verifyedToken;
        }else{
             throw new BadRequestException("invalid signture key ") 
            }
        
    }

}

// export const tokenService = new TokenService();