import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { TrasformInterceptor, WatchInterSeptor } from './common/interseptor';
import { LanguageInterSeptor } from './common/interseptor/language.interseptor';
import * as express from "express"
import { resolve } from 'path';


async function bootstrap() {

const app = await NestFactory.create(AppModule);
app.use("/upload" , express.static(resolve("./uploads")))
app.useGlobalInterceptors(new WatchInterSeptor() , new LanguageInterSeptor() , new TrasformInterceptor())
const configService = app.get(ConfigService);
const port = configService.get<number>('PORT') ?? 4000

await app.listen(port , ()=>{
    console.log("server is running in port ", port);
    
});
}
bootstrap();
