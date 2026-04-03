import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { SymbolService } from '../symbol/symbol.service';

@Injectable()
export class ClientService {
  constructor(
    private usersService: UsersService,
    private symbolService: SymbolService,
  ) {}

  async getMe(userId: string) {
    const user = await this.usersService.findById(userId);
    return {
      id: user.id,
      email: user.email,
      role: user.role,
    };
  }

  async getSymbols() {
    return this.symbolService.findAllPublic();
  }
}
