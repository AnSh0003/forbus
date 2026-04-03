import { Module } from '@nestjs/common';
import { ClientController } from './client.controller';
import { ClientService } from './client.service';
import { UsersModule } from '../users/users.module';
import { SymbolModule } from '../symbol/symbol.module';

@Module({
  imports: [UsersModule, SymbolModule],
  controllers: [ClientController],
  providers: [ClientService],
})
export class ClientModule {}
