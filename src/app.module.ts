import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { AdminModule } from './modules/admin/admin.module';
import { SymbolModule } from './modules/symbol/symbol.module';
import { ClientModule } from './modules/client/client.module';
import { GatewayModule } from './modules/gateway/gateway.module';
import { BinanceModule } from './modules/binance/binance.module';
import { SeedModule } from './seeds/seed.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.get<string>('MONGODB_URI'),
      }),
    }),
    UsersModule,
    AuthModule,
    AdminModule,
    SymbolModule,
    ClientModule,
    GatewayModule,
    BinanceModule,
    SeedModule,
  ],
})
export class AppModule {}
