import {
  Controller,
  Post,
  Put,
  Delete,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiCookieAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UserIdDto } from './dto/user-id.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Admin')
@ApiCookieAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Post('create')
  @ApiOperation({ summary: 'Create a client account (admin)' })
  createClient(@Body() dto: CreateClientDto) {
    return this.adminService.createClient(dto);
  }

  @Put('disable-socket')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Drop active socket connection of a client (admin)' })
  disableSocket(@Body() dto: UserIdDto) {
    return this.adminService.disableSocket(dto.userId);
  }

  @Delete('remove')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Remove a client account (admin)' })
  removeClient(@Body() dto: UserIdDto) {
    return this.adminService.removeClient(dto.userId);
  }

  @Post('clients')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'List all clients (admin)' })
  listClients() {
    return this.adminService.listClients();
  }
}
