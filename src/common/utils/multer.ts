// import { BadRequestException } from '@nestjs/common';
// import { randomUUID } from 'crypto';
// import { diskStorage } from 'multer';
// import type { Request } from 'express';
// import { resolve } from 'path';
// import { existsSync, mkdirSync } from 'fs';
// import {IFile} from "../interfaces"

// export const fileFieldValidation = {
//     image:['image/jpeg', 'image/jpg', 'image/png'],
//     video:['video/mp4']
// } 


// export const localMulter = (
//     {
//         validation=[],
//         folder = "puplic",
//         fileSize= 2
//     }:{
//         validation?:string[],
//         folder?:string,
//         fileSize?:number
//     }
// ) => {
//   return {
//     storage: diskStorage({
//       destination(req: Request, file: IFile, callback: Function) {
//         const fullPath= resolve(`./uploads/${folder}`)
//         if(!existsSync(fullPath)){
//             mkdirSync(fullPath , {recursive:true})
//         }
//         return callback(null, fullPath);
//       },

//       filename(req: Request, file: IFile, callback: Function) {
//       const uniqueFileName = randomUUID() + '_' + file.originalname;
//       file.finalPath  = `uploads/${folder}`
//       return callback(null, uniqueFileName);
//       },
//     }),

//     fileFilter(req: Request, file: IFile, callback: Function) {
//       if (!['image/jpeg'].includes(file.mimetype)) {
//         return callback(new BadRequestException('invalid file format'), false);
//       }

//       callback(null, true);
//     },

//     limits: {
//       fileSize: 2 * 1024 * 1024,
//     },
//   };
// };


import { BadRequestException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { diskStorage } from 'multer';
import type { Request } from 'express';
import { resolve } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { IFile } from '../interfaces';

export const fileFieldValidation = {
  image: ['image/jpeg', 'image/png', 'image/webp'],
  video: ['video/mp4'],
};

export const localMulter = ({
  validation = [],
  folder = 'public',
  fileSize = 2,
}: {
  validation?: string[];
  folder?: string;
  fileSize?: number;
}) => {
  return {
    storage: diskStorage({
      destination(
        req: Request,
        file: IFile,
        callback: (error: Error | null, destination: string) => void,
      ) {
        const fullPath = resolve(`./uploads/${folder}`);

        if (!existsSync(fullPath)) {
          mkdirSync(fullPath, { recursive: true });
        }

        callback(null, fullPath);
      },

      filename(
        req: Request,
        file: IFile,
        callback: (error: Error | null, filename: string) => void,
      ) {
        const uniqueFileName = `${randomUUID()}_${file.originalname}`;

        file.finalPath = `uploads/${folder}`;

        callback(null, uniqueFileName);
      },
    }),

    fileFilter(
      req: Request,
      file: IFile,
      callback: (error: Error | null, acceptFile: boolean) => void,
    ) {
      if (!validation.includes(file.mimetype)) {
        return callback(
          new BadRequestException(
            `Invalid file format. Allowed formats: ${validation.join(', ')}`,
          ),
          false,
        );
      }

      callback(null, true);
    },

    limits: {
      fileSize: fileSize * 1024 * 1024,
    },
  };
};