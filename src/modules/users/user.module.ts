import {  BadRequestException, MiddlewareConsumer, Module } from "@nestjs/common";
import { UserController } from "./user.controller";
import { UserService } from "./user.service";
import { MulterModule } from "@nestjs/platform-express";
import {diskStorage} from "multer"
import type {Request} from "express"
import { preAuthMiddleware } from "src/common/middleware/auth.middleware";
import { randomUUID } from "crypto";

@Module({
    controllers:[UserController],
    providers:[UserService],
    exports:[],
    imports: [
    // MulterModule.register({
    //     storage: diskStorage({
    //     destination(
    //         req: Request,
    //         file: Express.Multer.File,
    //         callback: Function,
    //     ) {
    //         callback(null, "./uploads");
    //     },

    //     filename(
    //         req: Request,
    //         file: Express.Multer.File,
    //         callback: Function,
    //     ) {
    //         const uniqueFileName = randomUUID() + "_" + file.originalname;
    //         callback(null, uniqueFileName);
    //     },
    //     }),

    //     fileFilter(
    //     req: Request,
    //     file: Express.Multer.File,
    //     callback: Function,
    //     ) {
    //     if (!["image/jpeg"].includes(file.mimetype)) {
    //         return callback(new BadRequestException("invalid file format"), false);
    //     }

    //     callback(null, true);
    //     },

    //     limits: {
    //     fileSize: 2 * 1024 * 1024,
    //     },
    // }),
    ]
})
export class UserModel{

        configure(consumer :MiddlewareConsumer){
            
            consumer.apply(preAuthMiddleware)
            .forRoutes(UserController);
        }
}