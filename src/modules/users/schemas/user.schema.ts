import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export enum Role {
  ADMIN = 'admin',
  CLIENT = 'client',
}

@Schema({ timestamps: true })
export class User extends Document {
  @ApiProperty({ example: 'user@example.com' })
  @Prop({ required: true, unique: true, lowercase: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @ApiProperty({ enum: Role })
  @Prop({ type: String, enum: Role, default: Role.CLIENT })
  role: Role;

  @ApiProperty()
  @Prop({ default: false })
  isDisabled: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);
