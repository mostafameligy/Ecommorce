import { CallHandler, ExecutionContext, NestInterceptor, RequestTimeoutException } from "@nestjs/common";
import { catchError, Observable, tap, throwError, timeout, TimeoutError } from "rxjs";


export class WatchInterSeptor implements NestInterceptor{
    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        // console.log("....Befor");
        const now = Date.now()
        return next.handle().pipe(
            timeout(10000),
            catchError( err =>{
                if(err instanceof TimeoutError){
                    return throwError(()=> new RequestTimeoutException())
                }
                return throwError(()=>err);
            }),
            tap(()=> console.log('...After'+ (Date.now() - now )+"ms"))
            )
        
    }
} 