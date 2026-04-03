import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiCookieAuth } from '@nestjs/swagger';
import { SymbolService } from './symbol.service';
import { CreateSymbolDto } from './dto/create-symbol.dto';
import { UpdateSymbolDto } from './dto/update-symbol.dto';
import { SymbolsQueryDto } from './dto/symbols-query.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { BinanceService } from '../binance/binance.service';

@ApiTags('Symbols')
@ApiCookieAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('symbols')
export class SymbolController {
  constructor(
    private symbolService: SymbolService,
    private binanceService: BinanceService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a symbol (admin)' })
  async create(@Body() dto: CreateSymbolDto) {
    const symbol = await this.symbolService.create(dto);
    this.binanceService.subscribe(symbol.providerSymbol, symbol.name);
    return symbol;
  }

  @Post('all')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get paginated symbols list (admin)' })
  findAll(@Body() query: SymbolsQueryDto) {
    return this.symbolService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get symbol by id (admin)' })
  findOne(@Param('id') id: string) {
    return this.symbolService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update symbol (admin)' })
  async update(@Param('id') id: string, @Body() dto: UpdateSymbolDto) {
    const old = await this.symbolService.findOne(id);
    const symbol = await this.symbolService.update(id, dto);

    if (dto.providerSymbol && dto.providerSymbol.toUpperCase() !== old.providerSymbol) {
      this.binanceService.unsubscribe(old.providerSymbol);
      this.binanceService.subscribe(symbol.providerSymbol, symbol.name);
    }

    return symbol;
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete symbol (admin)' })
  async remove(@Param('id') id: string) {
    const symbol = await this.symbolService.findOne(id);
    this.binanceService.unsubscribe(symbol.providerSymbol);
    await this.symbolService.remove(id);
  }
}
