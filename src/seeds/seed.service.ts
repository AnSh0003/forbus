import { Injectable, OnApplicationBootstrap, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../modules/users/users.service';
import { Role } from '../modules/users/schemas/user.schema';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private logger = new Logger('SeedService');

  constructor(
    private usersService: UsersService,
    private config: ConfigService,
  ) {}

  async onApplicationBootstrap() {
    await this.seedAdmin();
  }

  private async seedAdmin() {
    const email = this.config.get<string>('ADMIN_EMAIL');
    const password = this.config.get<string>('ADMIN_PASSWORD');

    if (!email || !password) {
      this.logger.warn('ADMIN_EMAIL or ADMIN_PASSWORD not set, skipping seed');
      return;
    }

    const existing = await this.usersService.findByEmail(email);
    if (existing) {
      this.logger.log(`Admin already exists: ${email}`);
      return;
    }

    await this.usersService.create(email, password, Role.ADMIN);
    this.logger.log(`Default admin created: ${email}`);
  }
}
