import { Global, Module } from "@nestjs/common";
import { UserDbModel } from "src/model";
import { CacheService, TokenService } from "../service";
import { JwtService } from "@nestjs/jwt";
import { UserRepository } from "../repositery/user.repositery";
import { ConfigService } from "@nestjs/config";
import { createClient } from "redis";


@Global()
@Module({
  controllers: [],
  providers: [TokenService , JwtService ,CacheService   , UserRepository ,
    {
        provide:"Redis_client",
        useFactory :async(configService:ConfigService)=> {
            const client = createClient({
                url:configService.get<string>("REDIS_URL")
            })
            client.on("error" ,(err)=>{
                console.error("error in redis connection" , err);
            })
            await client.connect();
            console.log("redis connection sucessfully");
            return client
        },
        inject: [ConfigService]
    }
  ],
  exports: ["Redis_client" , TokenService , JwtService ,CacheService   , UserRepository ],
  imports: [UserDbModel],
})
export class ShardAuthModules{}