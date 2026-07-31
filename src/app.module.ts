import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModel } from './modules/auth/auth.module';
import { UserModel } from './modules/users/user.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { ShardAuthModules } from './common/modules';
import { BrandModule } from './modules/brand/brand.module';
import { CategoryModule } from './modules/category/category.module';
import { ProductsModule } from './modules/products/products.module';


console.log("from appmodel 1" , process.env.MONGO_URL);
@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: ['.env.dev'] , isGlobal:true }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGO_URL'),

        onConnectionCreate: (connection: Connection) => {
          connection.on('connected', () => console.log('DB IS CONNECTED'));
          connection.on('open', () => console.log('DB CONNECTION IS OPEN 👌'));
          connection.on('disconnected', () => console.log('disconnected'));
          connection.on('reconnected', () => console.log('reconnected'));
          connection.on('disconnecting', () => console.log('disconnecting'));

          return connection;
        },
      }),
    }),
    AuthModel,
    UserModel,
    ShardAuthModules,
    BrandModule,
    CategoryModule,
    ProductsModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
console.log("from appmodel 2" , process.env.MONGO_URL);

