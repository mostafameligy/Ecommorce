import { CallHandler, ExecutionContext, NestInterceptor } from "@nestjs/common";
import { Request } from "express";
import { Observable} from "rxjs";


export class LanguageInterSeptor implements NestInterceptor{
    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {

        switch(context.getType()){
            case "http":
                const req = (context.switchToHttp().getRequest() as Request)
                req.headers["accept-language"] ??= req.user?.lang ?? 'en'
                break;
        }
        return next.handle().pipe()
        
    }
} 