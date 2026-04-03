import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { AppGateway } from '../gateway/app.gateway';
import { Role } from '../users/schemas/user.schema';
import { CreateClientDto } from './dto/create-client.dto';

@Injectable()
export class AdminService {
  constructor(
    private usersService: UsersService,
    private gateway: AppGateway,
  ) {}

  async createClient(dto: CreateClientDto) {
    return this.usersService.create(dto.email, dto.password, Role.CLIENT);
  }

  async disableSocket(userId: string) {
    const disconnected = this.gateway.disconnectUser(userId);
    return {
      userId,
      disconnected,
      message: disconnected
        ? 'Socket connection dropped'
        : 'User was not connected',
    };
  }

  async removeClient(userId: string) {
    await this.usersService.remove(userId);
    this.gateway.disconnectUser(userId);
    return { message: 'Client removed successfully' };
  }

  async listClients() {
    const clients = await this.usersService.findAllClients();
    return clients.map((c) => ({
      id: c.id,
      email: c.email,
      isDisabled: c.isDisabled,
      isConnected: this.gateway.isUserConnected(c.id),
    }));
  }
}
