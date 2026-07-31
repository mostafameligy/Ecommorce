import { BadRequestException, Injectable } from '@nestjs/common';
import { IUser } from 'src/common/interfaces';
import { UserRepository } from 'src/common/repositery';
import type { HUserDcument } from 'src/model';

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async getUserById(id: string): Promise<IUser> {
    if (!id) {
      throw new BadRequestException('id in params is requried');
    }
    const reslut = await this.userRepository.findById<IUser>(id);
    if (reslut.isDeleted) {
      throw new BadRequestException('user not exist');
    }
    if (!reslut) {
      throw new BadRequestException('error in get user');
    }
    return reslut;
  }

  async hardDeleteUser(user: HUserDcument): Promise<String> {
    if (!user) {
      throw new BadRequestException('user not exist');
    }

    const reslut = await this.userRepository.deleteById(user._id.toString());
    if (!reslut) {
      throw new BadRequestException('error in delete user');
    }
    return 'deleted sucessfully(hard)';
  }

  async softDeleteUser(user: HUserDcument): Promise<IUser> {
    if (!user) {
      throw new BadRequestException('user not exist');
    }

    const getUser = await this.userRepository.findById<IUser>(
      user._id.toString(),
    );
    if (getUser.isDeleted) {
      throw new BadRequestException('user not exist');
    }

    const reslut = await this.userRepository.updateById<IUser>({
      id: user._id,
      data: {
        isDeleted: true,
      },
    });

    return reslut;
  }



}
