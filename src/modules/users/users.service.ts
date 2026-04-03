import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, Role } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ email: email.toLowerCase() }).exec();
  }

  async findById(id: string): Promise<User> {
    const user = await this.userModel.findById(id).exec();
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async create(email: string, password: string, role: Role = Role.CLIENT): Promise<User> {
    const exists = await this.findByEmail(email);
    if (exists) throw new ConflictException('User with this email already exists');

    const hashed = await bcrypt.hash(password, 10);
    return this.userModel.create({ email, password: hashed, role });
  }

  async remove(id: string): Promise<void> {
    const user = await this.findById(id);
    if (user.role === Role.ADMIN) throw new ConflictException('Cannot remove admin user');
    await this.userModel.findByIdAndDelete(id).exec();
  }

  async setDisabled(id: string, disabled: boolean): Promise<User> {
    const user = await this.userModel
      .findByIdAndUpdate(id, { isDisabled: disabled }, { new: true })
      .exec();
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findAllClients(): Promise<User[]> {
    return this.userModel.find({ role: Role.CLIENT }).exec();
  }
}
