import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiCookieAuth } from '@nestjs/swagger';
import { ClientService } from './client.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Client')
@ApiCookieAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('client')
@Controller('client')
export class ClientController {
  constructor(private clientService: ClientService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current client profile' })
  getMe(@CurrentUser('userId') userId: string) {
    return this.clientService.getMe(userId);
  }

  @Get('symbols')
  @ApiOperation({ summary: 'Get list of available (public) symbols' })
  getSymbols() {
    return this.clientService.getSymbols();
  }
}
