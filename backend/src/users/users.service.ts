import { Inject, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User } from './schemas/user.schema.js';
import { Model } from 'mongoose';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<User>,
  ) {}
  async createUser(data: { name: string; email: string; password: string }) {
    return await this.userModel.create(data);
  }
  async findByEmail(email: string) {
    return await this.userModel.findOne({ email });
  }
}
