import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Symbol, SymbolSchema } from './schemas/symbol.schema';
import { SymbolService } from './symbol.service';
import { SymbolController } from './symbol.controller';
import { BinanceModule } from '../binance/binance.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Symbol.name, schema: SymbolSchema }]),
    BinanceModule,
  ],
  controllers: [SymbolController],
  providers: [SymbolService],
  exports: [SymbolService],
})
export class SymbolModule {}
