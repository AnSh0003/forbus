import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

@Schema({ timestamps: true })
export class Symbol extends Document {
  @ApiProperty({ example: 'Bitcoin' })
  @Prop({ required: true, unique: true })
  name: string;

  @ApiProperty({ example: true })
  @Prop({ default: false })
  public: boolean;

  @ApiProperty({ example: 45000.5 })
  @Prop({ default: 0 })
  price: number;

  @ApiProperty({ example: 'BTCUSDT' })
  @Prop({ required: true, unique: true, uppercase: true })
  providerSymbol: string;
}

export const SymbolSchema = SchemaFactory.createForClass(Symbol);
