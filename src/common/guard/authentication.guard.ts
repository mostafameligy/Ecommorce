import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import type { Request } from 'express';
import { Observable } from 'rxjs';
import { CacheService, TokenService } from '../service';
import { JwtPayload } from 'jsonwebtoken';
import { UserRepository } from '../repositery/user.repositery';
import { IUser } from '../interfaces';
import { Reflector } from '@nestjs/core';
import { TokenTypeEnums } from '../enum';
import { tokenTypeName } from '../decoartor';

declare global {
  namespace Express {
    interface Request {
      userId: string;
      token: string;
      decodedData: JwtPayload;
      user:IUser
    }
  }
}

@Injectable()
export class AuthenticationGuard implements CanActivate {
  constructor(
    private reflecotr:Reflector,
    private tokenService: TokenService,
    private redisService: CacheService,
    private userRepo:UserRepository
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {

    const tokenType = this.reflecotr.getAllAndOverride<TokenTypeEnums>(tokenTypeName , [context.getHandler() , context.getClass()])
    ?? TokenTypeEnums.Access;
    console.log(tokenType);
    let req: Request;
    let authorization!: string;
    switch (context.getType()) {
      case 'http':
        req = context.switchToHttp().getRequest();
        authorization = req.headers['authorization'] as string;
        break;

      default:
        throw new BadRequestException('Unsupported context');
    }

    if (!authorization) {
      throw new BadRequestException('Authorization header is required');
    }
    let [flag, token] = authorization.split(' ');
    if (!flag || !token) {
      throw new BadRequestException('un authorized');
    }
    switch (flag) {
      case 'Basic':
        const basicData = Buffer.from(token, 'base64').toString();
        let [email, password] = basicData.split(':');
        console.log(email, password);
        
        break;
      case 'Bearer':
        let decodedData
        if(tokenType == TokenTypeEnums.Access){
          decodedData = (await this.tokenService.decodeToken(
            token,
          )) as JwtPayload;
        }else{
          decodedData = (await this.tokenService.decodeRefreshToken(
            token,
          )) as JwtPayload;
        }

        const revokeTokenKey = this.redisService.creatRevokeKey({
          userId: decodedData.id,
          token: token,
        });
        const revokeToken = await this.redisService.get(revokeTokenKey);

        if (revokeToken) {
          throw new BadRequestException(
            'your are loged out login again please',
          );
        }
        const user = await this.userRepo.findById<IUser>(decodedData.id);
        req.user = user
        req.token = token;
        req.decodedData = decodedData;
        req.userId = decodedData.id;
        // console.log(req.token);
        // console.log(req.decodedData);
        // console.log(req.userId);
        // console.log(req.user);
        
        break;
      default:
        throw new BadRequestException('Invalid authorization type');
    }


    return true;
  }
}
